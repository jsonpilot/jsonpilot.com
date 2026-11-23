/* JSONPath queries (via jsonpath-plus, with its safe evaluator) and plain-text search. */
import { JSONPath } from 'jsonpath-plus';
import { fromPlain, isContainer, LosslessNumber, stringify, toPlain, type JsonValue } from '@/lib/json';

export type PathMatch = { path: string; value: JsonValue };

/** Run a JSONPath expression. `eval: 'safe'` uses jsonpath-plus's sandboxed filter evaluator (no JS eval). */
export function queryJsonPath(value: JsonValue, path: string): PathMatch[] {
  const expr = path.trim();
  if (!expr) return [];
  if (!expr.startsWith('$')) throw new Error('A JSONPath expression starts with $ — for example $.store.book[*].author');
  const results = JSONPath({
    path: expr,
    json: toPlain(value, { bigint: true }) as object,
    resultType: 'all',
    eval: 'safe',
    wrap: true,
  }) as { path: string; value: unknown }[];
  return results.map((r) => ({ path: r.path, value: fromPlain(r.value) }));
}

export type SearchOptions = { keys: boolean; values: boolean; caseSensitive: boolean; regex: boolean };
export type SearchHit = { path: string; key: string | number | null; value: JsonValue; on: 'key' | 'value' };

function join(path: string, key: string | number): string {
  if (typeof key === 'number') return `${path}[${key}]`;
  return /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`;
}

/** Find keys and/or scalar values containing the query. Returns at most `limit` hits. */
export function searchJson(value: JsonValue, query: string, opts: SearchOptions, limit = 1000): { hits: SearchHit[]; truncated: boolean } {
  if (!query) return { hits: [], truncated: false };
  let test: (s: string) => boolean;
  if (opts.regex) {
    let re: RegExp;
    try { re = new RegExp(query, opts.caseSensitive ? '' : 'i'); } catch (e) { throw new Error(`Invalid regular expression: ${(e as Error).message}`); }
    test = (s) => re.test(s);
  } else {
    const q = opts.caseSensitive ? query : query.toLowerCase();
    test = (s) => (opts.caseSensitive ? s : s.toLowerCase()).includes(q);
  }

  const hits: SearchHit[] = [];
  let truncated = false;
  const stack: [JsonValue, string, string | number | null][] = [[value, '$', null]];
  while (stack.length) {
    const [v, path, key] = stack.pop()!;
    if (hits.length >= limit) { truncated = true; break; }
    if (opts.keys && typeof key === 'string' && test(key)) hits.push({ path, key, value: v, on: 'key' });
    if (isContainer(v)) {
      const entries: [string | number, JsonValue][] = Array.isArray(v) ? v.map((x, i) => [i, x]) : Object.keys(v).map((k) => [k, v[k]]);
      for (let i = entries.length - 1; i >= 0; i--) stack.push([entries[i][1], join(path, entries[i][0]), entries[i][0]]);
    } else if (opts.values) {
      const text = v === null ? 'null' : v instanceof LosslessNumber ? v.raw : String(v);
      if (test(text)) hits.push({ path, key, value: v, on: 'value' });
    }
  }
  return { hits, truncated };
}

export function formatHits(hits: (PathMatch | SearchHit)[], showValues: boolean): string {
  return hits.map((h) => {
    if (!showValues) return h.path;
    const preview = stringify(h.value);
    return `${h.path}  →  ${preview.length > 200 ? preview.slice(0, 197) + '…' : preview}`;
  }).join('\n');
}
