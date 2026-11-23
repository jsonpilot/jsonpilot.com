/* Editor-level JSON helpers built on the lossless core in lib/json.ts. No DOM, no React. */
import {
  isObject, JsonSyntaxError, parse, typeOf,
  type DuplicateKey, type JsonObject, type JsonValue,
} from '@/lib/json';

export type { JsonValue } from '@/lib/json';

export type Analysis =
  | { kind: 'empty' }
  | { kind: 'valid'; value: JsonValue; duplicates: DuplicateKey[] }
  | { kind: 'invalid'; pos: number | null; message: string };

export function analyse(text: string): Analysis {
  if (!text.trim()) return { kind: 'empty' };
  try {
    const { value, duplicates } = parse(text);
    return { kind: 'valid', value, duplicates };
  } catch (err) {
    if (err instanceof JsonSyntaxError) return { kind: 'invalid', pos: err.pos, message: err.message };
    return { kind: 'invalid', pos: null, message: err instanceof Error ? err.message : String(err) };
  }
}

export function sortKeys(value: JsonValue): JsonValue {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (isObject(value)) {
    const out: JsonObject = {};
    for (const k of Object.keys(value).sort()) {
      const v = sortKeys(value[k]);
      if (k === '__proto__') Object.defineProperty(out, k, { value: v, writable: true, enumerable: true, configurable: true });
      else out[k] = v;
    }
    return out;
  }
  return value;
}

export const plural = (n: number, word: string) =>
  `${n.toLocaleString()} ${word}${n === 1 ? '' : /(s|x|z|ch|sh)$/.test(word) ? 'es' : 's'}`;

export function describe(value: JsonValue): string {
  const t = typeOf(value);
  if (t === 'array') return `Array · ${plural((value as JsonValue[]).length, 'item')}`;
  if (t === 'object') return `Object · ${plural(Object.keys(value as JsonObject).length, 'key')}`;
  return t;
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

/** "Duplicate key “user” (line 3) — only the last value is kept". `lineOf` maps a position to a line number. */
export function duplicatesMessage(dups: DuplicateKey[], lineOf: (pos: number) => number): string {
  if (!dups.length) return '';
  const first = dups[0];
  const more = dups.length > 1 ? ` and ${plural(dups.length - 1, 'more')}` : '';
  return `Duplicate key “${first.key}” on line ${lineOf(first.pos)}${more} — only the last value is kept`;
}

export const SAMPLE: JsonValue = {
  pilot: { name: 'Amelia', callsign: 'Skylark', active: true, flightHours: 1243.5 },
  aircraft: [
    { id: 'JP-101', model: 'Cessna 172', seats: 4, lastService: '2026-09-14' },
    { id: 'JP-202', model: 'Piper PA-28', seats: 4, lastService: null },
  ],
  route: { from: 'SFO', to: 'LAX', waypoints: ['SJC', 'PRB', 'SBA'] },
  tags: ['training', 'vfr'],
};
