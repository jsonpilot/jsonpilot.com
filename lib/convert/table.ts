/* JSON → table model for the Table Viewer: finds the array to show, flattens rows into columns. */
import { isObject, LosslessNumber, stringify, type JsonObject, type JsonValue } from '@/lib/json';

export type CellKind = 'string' | 'number' | 'boolean' | 'null' | 'json' | 'missing';
export type TableCell = { text: string; kind: CellKind };
export type Table = { path: string; columns: string[]; rows: TableCell[][] };

const MISSING: TableCell = { text: '', kind: 'missing' };

const pathKey = (key: string) => (/^[A-Za-z_$][\w$]*$/.test(key) ? `.${key}` : `[${JSON.stringify(key)}]`);

/** The value itself if it is an array, otherwise the first array found breadth-first (objects only). */
export function findArray(value: JsonValue): { array: JsonValue[]; path: string } | null {
  const queue: [JsonValue, string][] = [[value, '$']];
  while (queue.length) {
    const [v, path] = queue.shift()!;
    if (Array.isArray(v)) return { array: v, path };
    if (isObject(v)) for (const [k, child] of Object.entries(v)) queue.push([child, path + pathKey(k)]);
  }
  return null;
}

function scalarCell(v: JsonValue): TableCell {
  if (v === null) return { text: 'null', kind: 'null' };
  if (v instanceof LosslessNumber) return { text: v.raw, kind: 'number' };
  if (typeof v === 'number') return { text: String(v), kind: 'number' };
  if (typeof v === 'boolean') return { text: String(v), kind: 'boolean' };
  if (typeof v === 'string') return { text: v, kind: 'string' };
  return { text: stringify(v), kind: 'json' };
}

/** Flatten nested objects into dot paths; arrays and empty objects stay as compact JSON cells. */
function flattenRow(obj: JsonObject, prefix: string, out: Map<string, TableCell>) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (isObject(v) && Object.keys(v).length) flattenRow(v, key, out);
    else out.set(key, scalarCell(v));
  }
}

export const VALUE_COLUMN = '(value)';

export function toTable(value: JsonValue): Table {
  if (isObject(value) || Array.isArray(value)) {
    const found = findArray(value);
    // A plain object with no array inside: show it as a single row.
    const { array, path } = found ?? { array: [value], path: '$' };
    const columns: string[] = [];
    const seen = new Set<string>();
    const add = (c: string) => { if (!seen.has(c)) { seen.add(c); columns.push(c); } };
    const maps = array.map((item) => {
      const m = new Map<string, TableCell>();
      if (isObject(item)) flattenRow(item, '', m);
      else if (Array.isArray(item)) item.forEach((v, i) => m.set(String(i), scalarCell(v)));
      else m.set(VALUE_COLUMN, scalarCell(item));
      for (const k of m.keys()) add(k);
      return m;
    });
    return { path, columns, rows: maps.map((m) => columns.map((c) => m.get(c) ?? MISSING)) };
  }
  return { path: '$', columns: [VALUE_COLUMN], rows: [[scalarCell(value)]] };
}

/** Sort comparator: numbers numerically, missing/null last, everything else by locale. */
export function compareCells(a: TableCell, b: TableCell): number {
  const rank = (c: TableCell) => (c.kind === 'missing' ? 2 : c.kind === 'null' ? 1 : 0);
  if (rank(a) || rank(b)) return rank(a) - rank(b);
  if (a.kind === 'number' && b.kind === 'number') {
    const d = Number(a.text) - Number(b.text);
    if (d) return d;
  }
  return a.text.localeCompare(b.text, undefined, { numeric: true, sensitivity: 'base' });
}

export function tableToCsv(columns: string[], rows: TableCell[][]): string {
  const esc = (s: string) => (/[",\r\n]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return [columns, ...rows.map((r) => r.map((c) => (c.kind === 'missing' ? '' : c.text)))]
    .map((r) => r.map(esc).join(','))
    .join('\r\n');
}
