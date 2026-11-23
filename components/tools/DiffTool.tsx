'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { plural, type Analysis, type JsonValue } from '@/components/json-tool/analyse';
import { diffJson, type DiffEntry, type DiffKind } from '@/lib/convert/diff';
import { stringify } from '@/lib/json';
import { CodeEditor, type CodeEditorHandle } from './CodeEditor';
import { checkJson, JsonFooter } from './JsonFooter';
import { InputActions, Pane } from './Pane';
import { StatusBar, type StatusState } from './Status';

const SAMPLE_A = JSON.stringify({
  name: 'jsonpilot', version: '1.4.0', private: true,
  scripts: { dev: 'next dev', build: 'next build' },
  dependencies: { next: '15.0.0', react: '19.0.0', lodash: '4.17.21' },
  keywords: ['json', 'formatter'],
}, null, 2);
const SAMPLE_B = JSON.stringify({
  name: 'jsonpilot', version: '2.0.0', private: true,
  scripts: { dev: 'next dev', build: 'next build', typecheck: 'tsc --noEmit' },
  dependencies: { next: '16.4.6', react: '19.0.0' },
  keywords: ['json', 'validator'],
}, null, 2);

const LABELS: Record<DiffKind, string> = { added: 'Added', removed: 'Removed', changed: 'Changed' };

function preview(v: JsonValue | undefined): string {
  const s = v === undefined ? '' : stringify(v);
  return s.length > 120 ? s.slice(0, 117) + '…' : s;
}

export function DiffTool() {
  const left = useRef<CodeEditorHandle>(null);
  const right = useRef<CodeEditorHandle>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreOrder, setIgnoreOrder] = useState(false);
  const [filter, setFilter] = useState<DiffKind | 'all'>('all');
  const [a, setA] = useState<Analysis>({ kind: 'empty' });
  const [b, setB] = useState<Analysis>({ kind: 'empty' });
  const [entries, setEntries] = useState<DiffEntry[] | null>(null);

  const run = useCallback(() => {
    const ra = checkJson(left);
    const rb = checkJson(right);
    setA(ra);
    setB(rb);
    setEntries(ra.kind === 'valid' && rb.kind === 'valid' ? diffJson(ra.value, rb.value, { ignoreCase, ignoreArrayOrder: ignoreOrder }) : null);
  }, [ignoreCase, ignoreOrder]);

  useEffect(() => { run(); }, [run]);
  const schedule = () => { clearTimeout(timer.current); timer.current = setTimeout(run, 250); };

  const counts = { added: 0, removed: 0, changed: 0 };
  entries?.forEach((e) => counts[e.kind]++);
  const shown = entries?.filter((e) => filter === 'all' || e.kind === filter) ?? [];

  let status: StatusState = { kind: 'idle', text: 'Paste JSON into both editors to compare them.' };
  if (a.kind === 'invalid' || b.kind === 'invalid') {
    const side = a.kind === 'invalid' && b.kind === 'invalid' ? 'both sides' : a.kind === 'invalid' ? 'the original' : 'the modified JSON';
    status = { kind: 'error', label: 'Invalid JSON', text: `Fix the error in ${side} to compare.` };
  } else if (entries) {
    status = entries.length
      ? { kind: 'info', label: plural(entries.length, 'difference'), text: `${counts.added} added · ${counts.removed} removed · ${counts.changed} changed` }
      : { kind: 'ok', label: 'Identical', text: 'Both documents contain the same data.' };
  }

  const swap = () => {
    const l = left.current?.get() ?? '';
    left.current?.set(right.current?.get() ?? '');
    right.current?.set(l);
    run();
  };

  return (
    <div className="workbench">
      <div className="toolbar">
        <div className="toolbar-group">
          <label className="check">
            <input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} />
            Ignore case in strings
          </label>
          <label className="check">
            <input type="checkbox" checked={ignoreOrder} onChange={(e) => setIgnoreOrder(e.target.checked)} />
            Ignore array order
          </label>
        </div>
        <div className="toolbar-group">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { left.current?.set(SAMPLE_A); right.current?.set(SAMPLE_B); run(); }}>
            <Icon name="sparkles" />Sample
          </button>
          <button type="button" className="btn btn-sm" onClick={swap} title="Swap left and right"><Icon name="swap" />Swap</button>
        </div>
      </div>

      <div className="panes panes-compact">
        <Pane
          title="Original"
          onFile={(t) => { left.current?.set(t); run(); }}
          actions={<InputActions onText={(t) => { left.current?.set(t); run(); }} onClear={() => { left.current?.set(''); run(); }} />}
          footer={<JsonFooter analysis={a} editor={left} />}
        >
          <CodeEditor ref={left} label="Original JSON" placeholder="Paste the original JSON…" onChange={schedule} />
        </Pane>
        <Pane
          title="Modified"
          onFile={(t) => { right.current?.set(t); run(); }}
          actions={<InputActions onText={(t) => { right.current?.set(t); run(); }} onClear={() => { right.current?.set(''); run(); }} />}
          footer={<JsonFooter analysis={b} editor={right} />}
        >
          <CodeEditor ref={right} label="Modified JSON" placeholder="Paste the modified JSON…" onChange={schedule} />
        </Pane>
      </div>

      {entries && entries.length > 0 && (
        <div className="results">
          <div className="results-head">
            <div className="pane-title">Differences</div>
            <div className="segmented" role="group" aria-label="Filter differences">
              {(['all', 'added', 'removed', 'changed'] as const).map((k) => (
                <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>
                  {k === 'all' ? `All ${entries.length}` : `${LABELS[k]} ${counts[k]}`}
                </button>
              ))}
            </div>
          </div>
          <ul className="results-list">
            {shown.map((e, i) => (
              <li key={i} className="result-row">
                <span className={`tag tag-${e.kind}`}>{LABELS[e.kind]}</span>
                <code className="result-path">{e.path}</code>
                <span className="result-detail">
                  {e.kind === 'added' && <code className="val val-new">{preview(e.right)}</code>}
                  {e.kind === 'removed' && <code className="val val-old">{preview(e.left)}</code>}
                  {e.kind === 'changed' && (
                    <>
                      <code className="val val-old">{preview(e.left)}</code>
                      <Icon name="arrow-right" size={14} />
                      <code className="val val-new">{preview(e.right)}</code>
                    </>
                  )}
                </span>
              </li>
            ))}
            {!shown.length && <li className="result-empty">No {filter} values.</li>}
          </ul>
        </div>
      )}

      <StatusBar status={status} />
    </div>
  );
}
