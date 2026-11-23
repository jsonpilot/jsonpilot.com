/* JSON ⇄ spreadsheet rows. The .xlsx reading/writing itself is done by read-excel-file / write-excel-file
 * in the browser; this module only maps between rows and JSON, so it is easy to test. */
import { isContainer, isObject, LosslessNumber, stringify, type JsonObject, type JsonValue } from '@/lib/json';
import { flattenJson } from './flatten';
import { inferScalar } from './infer';

export type Cell = string | number | boolean | null;

/** Excel stores numbers as 64-bit floats, so integers beyond 2^53 are written as text to stay exact. */
function toCell(v: JsonValue | undefined): Cell {
  if (v === undefined || v === null) return null;
  if (v instanceof LosslessNumber) {
    const n = Number(v.raw);
    return Number.isSafeInteger(n) || (!/^-?\d+$/.test(v.raw) && Number.isFinite(n)) ? n : v.raw;
  }
  if (isContainer(v)) return stringify(v);
  return v;
}

export function jsonToRows(value: JsonValue, opts: { flatten: boolean }): { header: string[]; rows: Cell[][] } {
  const records = Array.isArray(value) ? value : [value];
  if (!records.length) throw new Error('The array is empty, so there is nothing to export');
  if (records.every(Array.isArray)) {
    return { header: [], rows: (records as JsonValue[][]).map((r) => r.map(toCell)) };
  }
  if (!records.every(isObject)) throw new Error('Expected an array of objects (one object per row)');
  const objs = (records as JsonObject[]).map((r) => (opts.flatten ? flattenJson(r, { separator: '.', brackets: false }) : r));
  const header: string[] = [];
  const seen = new Set<string>();
  for (const r of objs) for (const k of Object.keys(r)) if (!seen.has(k)) { seen.add(k); header.push(k); }
  return { header, rows: objs.map((r) => header.map((h) => toCell(r[h]))) };
}

/** Cells as returned by read-excel-file: string | number | boolean | Date | null. */
export function rowsToJson(rows: unknown[][], opts: { header: boolean; inferTypes: boolean }): JsonValue {
  const cell = (c: unknown): JsonValue => {
    if (c === null || c === undefined) return null;
    if (c instanceof Date) return Number.isNaN(c.getTime()) ? null : c.toISOString();
    if (typeof c === 'number') return Number.isFinite(c) ? c : null;
    if (typeof c === 'boolean') return c;
    const s = String(c);
    return opts.inferTypes ? inferScalar(s) : s;
  };
  // Drop fully empty trailing rows.
  const data = rows.filter((r) => r.some((c) => c !== null && c !== undefined && c !== ''));
  if (!data.length) return [];
  if (!opts.header) return data.map((r) => r.map(cell));
  const [head, ...body] = data;
  const used = new Map<string, number>();
  const keys = head.map((h, i) => {
    const base = (h === null || h === undefined || String(h).trim() === '' ? `column${i + 1}` : String(h).trim());
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    return n ? `${base}_${n + 1}` : base;
  });
  return body.map((r) => {
    const o: JsonObject = {};
    keys.forEach((k, i) => {
      const v = cell(r[i]);
      if (k === '__proto__') Object.defineProperty(o, k, { value: v, writable: true, enumerable: true, configurable: true });
      else o[k] = v;
    });
    return o;
  });
}
