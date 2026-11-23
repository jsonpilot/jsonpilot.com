/* Size & structure report for a JSON document. */
import { isContainer, isObject, stringify, typeOf, type JsonValue } from '@/lib/json';

const bytes = (s: string) => new TextEncoder().encode(s).length;

async function gzipSize(s: string): Promise<number | null> {
  if (typeof CompressionStream === 'undefined') return null;
  const stream = new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'));
  return (await new Response(stream).arrayBuffer()).byteLength;
}

export type SizeReport = {
  original: number;
  minified: number;
  gzip: number | null;
  depth: number;
  counts: Record<'object' | 'array' | 'string' | 'number' | 'boolean' | 'null', number>;
  keys: number;
  largest: { path: string; bytes: number; type: string }[];
  longestArrays: { path: string; length: number }[];
};

function join(path: string, key: string | number): string {
  if (typeof key === 'number') return `${path}[${key}]`;
  return /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`;
}

export async function analyzeSize(text: string, value: JsonValue): Promise<SizeReport> {
  const minifiedText = stringify(value);
  const counts = { object: 0, array: 0, string: 0, number: 0, boolean: 0, null: 0 };
  let keys = 0;
  let depth = 0;
  const containers: { path: string; bytes: number; type: string }[] = [];
  const arrays: { path: string; length: number }[] = [];

  // Returns the minified byte size of v, computing child sizes once (no repeated stringify).
  function walk(v: JsonValue, path: string, level: number): number {
    depth = Math.max(depth, level);
    const t = typeOf(v);
    counts[t]++;
    if (!isContainer(v)) return bytes(stringify(v));
    let size = 2; // brackets
    if (Array.isArray(v)) {
      arrays.push({ path, length: v.length });
      v.forEach((child, i) => { size += walk(child, join(path, i), level + 1) + (i ? 1 : 0); });
    } else if (isObject(v)) {
      const ks = Object.keys(v);
      keys += ks.length;
      ks.forEach((k, i) => { size += bytes(JSON.stringify(k)) + 1 + walk(v[k], join(path, k), level + 1) + (i ? 1 : 0); });
    }
    if (path !== '$') containers.push({ path, bytes: size, type: t });
    return size;
  }
  walk(value, '$', 0);

  return {
    original: bytes(text),
    minified: bytes(minifiedText),
    gzip: await gzipSize(minifiedText),
    depth,
    counts,
    keys,
    largest: containers.sort((a, b) => b.bytes - a.bytes).slice(0, 10),
    longestArrays: arrays.sort((a, b) => b.length - a.length).slice(0, 5).filter((a) => a.length > 0),
  };
}

const kb = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`);
const pct = (part: number, whole: number) => (whole ? `${((part / whole) * 100).toFixed(1)}%` : 'n/a');

export function formatSizeReport(r: SizeReport): string {
  const lines = [
    'SIZE',
    `  As pasted ............ ${kb(r.original)}`,
    `  Minified ............. ${kb(r.minified)}  (${pct(r.original - r.minified, r.original)} smaller)`,
    r.gzip !== null ? `  Minified + gzip ...... ${kb(r.gzip)}  (${pct(r.original - r.gzip, r.original)} smaller, roughly what goes over the network)` : '  Minified + gzip ...... not supported in this browser',
    '',
    'STRUCTURE',
    `  Max nesting depth .... ${r.depth}`,
    `  Object keys .......... ${r.keys.toLocaleString()}`,
    ...Object.entries(r.counts).map(([k, v]) => `  ${(k[0].toUpperCase() + k.slice(1) + 's ').padEnd(21, '.')} ${v.toLocaleString()}`),
  ];
  if (r.largest.length) {
    lines.push('', 'LARGEST PARTS (minified size, share of total)');
    for (const c of r.largest) lines.push(`  ${kb(c.bytes).padStart(9)}  ${pct(c.bytes, r.minified).padStart(6)}  ${c.path} (${c.type})`);
  }
  if (r.longestArrays.length) {
    lines.push('', 'LONGEST ARRAYS');
    for (const a of r.longestArrays) lines.push(`  ${a.length.toLocaleString().padStart(9)} items  ${a.path}`);
  }
  return lines.join('\n');
}
