'use client';

import { useCallback, useEffect, useRef } from 'react';
import { runOp, type Op, type OpResult } from './jsonOps';

/** Documents at least this big are processed in a Web Worker. */
export const WORKER_THRESHOLD = 512 * 1024;

/**
 * Run a JSON operation: synchronously-fast on the main thread for normal documents,
 * in a lazily created Web Worker for large ones (falls back to the main thread if workers fail).
 */
export function useJsonRunner() {
  const worker = useRef<Worker | null>(null);
  const pending = useRef(new Map<number, (r: OpResult) => void>());
  const nextId = useRef(0);

  useEffect(() => () => { worker.current?.terminate(); worker.current = null; }, []);

  return useCallback((op: Op, text: string, indent: number | string): Promise<OpResult> => {
    if (text.length < WORKER_THRESHOLD || typeof Worker === 'undefined') return Promise.resolve(runOp(op, text, indent));
    try {
      if (!worker.current) {
        const w = new Worker(new URL('./json.worker.ts', import.meta.url));
        w.onmessage = (e: MessageEvent<{ id: number; result: OpResult }>) => {
          pending.current.get(e.data.id)?.(e.data.result);
          pending.current.delete(e.data.id);
        };
        worker.current = w;
      }
      const id = ++nextId.current;
      return new Promise((resolve) => {
        pending.current.set(id, resolve);
        worker.current!.postMessage({ id, op, text, indent });
      });
    } catch {
      return Promise.resolve(runOp(op, text, indent));
    }
  }, []);
}
