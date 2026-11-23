/* Runs JSON operations on large documents off the main thread, so typing and scrolling stay smooth. */
import { runOp, type Op } from './jsonOps';

type Request = { id: number; op: Op; text: string; indent: number | string };

self.onmessage = (e: MessageEvent<Request>) => {
  const { id, op, text, indent } = e.data;
  self.postMessage({ id, result: runOp(op, text, indent) });
};
