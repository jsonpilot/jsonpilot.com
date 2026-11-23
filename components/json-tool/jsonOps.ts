/* Editor operations shared by the main thread and the Web Worker (json.worker.ts).
 * Everything here is pure and returns structured-clone-safe results (strings, numbers, plain objects). */
import { JsonSyntaxError, parse, stringify, type DuplicateKey } from '@/lib/json';
import { describe, sortKeys } from './analyse';

export type Op = 'analyse' | 'format' | 'minify' | 'sort';

export type OpResult =
  | { ok: true; summary: string; duplicates: DuplicateKey[]; output?: string }
  | { ok: false; empty: true }
  | { ok: false; empty?: false; pos: number | null; message: string };

export function runOp(op: Op, text: string, indent: number | string): OpResult {
  if (!text.trim()) return { ok: false, empty: true };
  try {
    const { value, duplicates } = parse(text);
    const summary = describe(value);
    switch (op) {
      case 'analyse': return { ok: true, summary, duplicates };
      case 'format': return { ok: true, summary, duplicates, output: stringify(value, indent) };
      case 'minify': return { ok: true, summary, duplicates, output: stringify(value) };
      case 'sort': return { ok: true, summary, duplicates, output: stringify(sortKeys(value), indent) };
    }
  } catch (e) {
    if (e instanceof JsonSyntaxError) return { ok: false, pos: e.pos, message: e.message };
    return { ok: false, pos: null, message: e instanceof Error ? e.message : String(e) };
  }
}
