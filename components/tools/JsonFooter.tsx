'use client';

import type { RefObject } from 'react';
import { analyse, describe, duplicatesMessage, type Analysis } from '@/components/json-tool/analyse';
import { lineCol } from '@/components/json-tool/editor';
import type { CodeEditorHandle } from './CodeEditor';

/** Parse a JSON editor's content and highlight the error line, if any. */
export function checkJson(ref: RefObject<CodeEditorHandle | null>): Analysis {
  const r = analyse(ref.current?.get() ?? '');
  ref.current?.markError(r.kind === 'invalid' ? r.pos : null);
  return r;
}

/** Pane footer showing whether a JSON input is valid. */
export function JsonFooter({ analysis, editor }: { analysis: Analysis; editor: RefObject<CodeEditorHandle | null> }) {
  if (analysis.kind === 'empty') return <span className="pane-note">Empty</span>;
  const view = editor.current?.view();
  if (analysis.kind === 'valid') {
    if (analysis.duplicates.length && view) {
      const dup = analysis.duplicates[0];
      return (
        <span className="pane-note is-warning">
          ⚠ {duplicatesMessage(analysis.duplicates, (p) => view.state.doc.lineAt(Math.min(p, view.state.doc.length)).number)}
          <button type="button" onClick={() => editor.current?.jumpTo(dup.pos)}>Show</button>
        </span>
      );
    }
    return <span className="pane-note is-valid">✓ Valid JSON · {describe(analysis.value)}</span>;
  }
  const where = analysis.pos != null && view ? `${lineCol(view, analysis.pos)}: ` : '';
  return (
    <span className="pane-note is-error">
      {where}{analysis.message}
      {analysis.pos != null && (
        <button type="button" onClick={() => editor.current?.jumpTo(analysis.pos!)}>Go to</button>
      )}
    </span>
  );
}
