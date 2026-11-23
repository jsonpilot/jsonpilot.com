'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { plural, type Analysis } from '@/components/json-tool/analyse';
import { mergeJson, type ArrayStrategy, type Winner } from '@/lib/convert/merge';
import { stringify } from '@/lib/json';
import { CodeEditor, type CodeEditorHandle } from './CodeEditor';
import { indentOf, INDENT_OPTION, type OptionDef, type OptionValues } from './converters';
import { checkJson, JsonFooter } from './JsonFooter';
import { defaultsOf, Options } from './Options';
import { InputActions, OutputActions, Pane } from './Pane';
import { StatusBar, type StatusState } from './Status';

const OPTIONS: OptionDef[] = [
  {
    id: 'arrays', label: 'Arrays', type: 'select', default: 'replace',
    choices: [['replace', 'Replace'], ['concat', 'Concatenate'], ['union', 'Union (no duplicates)'], ['index', 'Merge by index']],
  },
  { id: 'winner', label: 'On conflict', type: 'select', default: 'right', choices: [['right', 'Right side wins'], ['left', 'Left side wins']] },
  INDENT_OPTION,
];

const SAMPLE_BASE = JSON.stringify({
  server: { host: 'localhost', port: 8080, tls: false },
  logging: { level: 'info', targets: ['console'] },
  features: { search: true, export: false },
}, null, 2);
const SAMPLE_OVERRIDE = JSON.stringify({
  server: { host: 'api.example.com', tls: true },
  logging: { targets: ['file'] },
  features: { export: true, beta: ['dark-mode'] },
}, null, 2);

export function MergeTool() {
  const left = useRef<CodeEditorHandle>(null);
  const right = useRef<CodeEditorHandle>(null);
  const out = useRef<CodeEditorHandle>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [opts, setOpts] = useState<OptionValues>(() => defaultsOf(OPTIONS));
  const [a, setA] = useState<Analysis>({ kind: 'empty' });
  const [b, setB] = useState<Analysis>({ kind: 'empty' });
  const [status, setStatus] = useState<StatusState>({ kind: 'idle' });

  const run = useCallback(() => {
    const ra = checkJson(left);
    const rb = checkJson(right);
    setA(ra);
    setB(rb);
    if (ra.kind === 'valid' && rb.kind === 'valid') {
      const r = mergeJson(ra.value, rb.value, { arrays: opts.arrays as ArrayStrategy, winner: opts.winner as Winner });
      out.current?.set(stringify(r.value, indentOf(opts.indent)));
      setStatus({
        kind: 'ok',
        label: 'Merged',
        text: r.conflicts
          ? `${plural(r.conflicts, 'conflict')} resolved (${opts.winner === 'right' ? 'right' : 'left'} side kept)`
          : 'No conflicting values',
      });
    } else {
      out.current?.set('');
      setStatus(ra.kind === 'invalid' || rb.kind === 'invalid'
        ? { kind: 'error', label: 'Invalid JSON', text: 'Fix the highlighted error to merge.' }
        : { kind: 'idle', text: 'Paste JSON into both inputs to merge them.' });
    }
  }, [opts]);

  useEffect(() => { run(); }, [run]);
  const schedule = () => { clearTimeout(timer.current); timer.current = setTimeout(run, 250); };

  const load = (editor: typeof left, text: string) => { editor.current?.set(text); run(); };

  return (
    <div className="workbench">
      <div className="toolbar">
        <div className="toolbar-group">
          <Options defs={OPTIONS} values={opts} onChange={(id, v) => setOpts((o) => ({ ...o, [id]: v }))} />
        </div>
        <div className="toolbar-group">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { left.current?.set(SAMPLE_BASE); right.current?.set(SAMPLE_OVERRIDE); run(); }}>
            <Icon name="sparkles" />Sample
          </button>
        </div>
      </div>

      <div className="panes panes-3">
        <Pane
          title="Base (left)"
          onFile={(t) => load(left, t)}
          actions={<InputActions onText={(t) => load(left, t)} onClear={() => load(left, '')} />} footer={<JsonFooter analysis={a} editor={left} />}>
          <CodeEditor ref={left} label="Base JSON" placeholder="Paste the base JSON…" onChange={schedule} />
        </Pane>
        <Pane
          title="Merge in (right)"
          onFile={(t) => load(right, t)}
          actions={<InputActions onText={(t) => load(right, t)} onClear={() => load(right, '')} />} footer={<JsonFooter analysis={b} editor={right} />}>
          <CodeEditor ref={right} label="JSON to merge in" placeholder="Paste the JSON to merge in…" onChange={schedule} />
        </Pane>
        <Pane
          title="Result"
          className="pane-result"
          actions={<OutputActions getText={() => out.current?.get() ?? ''} fileName="merged.json" mime="application/json" />}
        >
          <CodeEditor ref={out} readOnly label="Merged JSON" placeholder="Merged JSON appears here" />
        </Pane>
      </div>

      <StatusBar status={status} />
    </div>
  );
}
