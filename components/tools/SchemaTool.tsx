'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { plural, type Analysis } from '@/components/json-tool/analyse';
import { validateSchema, type SchemaResult } from '@/lib/convert/schema';
import { CodeEditor, type CodeEditorHandle } from './CodeEditor';
import { checkJson, JsonFooter } from './JsonFooter';
import { InputActions, Pane } from './Pane';
import { StatusBar, type StatusState } from './Status';

const SAMPLE_SCHEMA = JSON.stringify({
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'User',
  type: 'object',
  required: ['id', 'name', 'email'],
  properties: {
    id: { type: 'integer', minimum: 1 },
    name: { type: 'string', minLength: 1 },
    email: { type: 'string', format: 'email' },
    role: { enum: ['admin', 'editor', 'viewer'] },
    tags: { type: 'array', items: { type: 'string' }, uniqueItems: true },
    createdAt: { type: 'string', format: 'date-time' },
  },
  additionalProperties: false,
}, null, 2);

const SAMPLE_DATA = JSON.stringify({
  id: 0,
  email: 'not-an-email',
  role: 'owner',
  tags: ['a', 'a'],
  createdAt: '2026-11-21T10:00:00Z',
  nickname: 'ada',
}, null, 2);

type Outcome = { result: SchemaResult } | { schemaError: string } | null;

export function SchemaTool() {
  const data = useRef<CodeEditorHandle>(null);
  const schema = useRef<CodeEditorHandle>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [a, setA] = useState<Analysis>({ kind: 'empty' });
  const [s, setS] = useState<Analysis>({ kind: 'empty' });
  const [outcome, setOutcome] = useState<Outcome>(null);

  const run = useCallback(() => {
    const ra = checkJson(data);
    const rs = checkJson(schema);
    setA(ra);
    setS(rs);
    if (ra.kind !== 'valid' || rs.kind !== 'valid') { setOutcome(null); return; }
    try {
      setOutcome({ result: validateSchema(ra.value, rs.value) });
    } catch (e) {
      setOutcome({ schemaError: (e as Error).message });
    }
  }, []);

  useEffect(() => { run(); }, [run]);
  const schedule = () => { clearTimeout(timer.current); timer.current = setTimeout(run, 300); };

  let status: StatusState = { kind: 'idle', text: 'Paste JSON data and a JSON Schema to validate.' };
  if (a.kind === 'invalid' || s.kind === 'invalid') {
    status = { kind: 'error', label: 'Invalid JSON', text: `Fix the JSON syntax error in the ${a.kind === 'invalid' ? 'data' : 'schema'} first.` };
  } else if (outcome && 'schemaError' in outcome) {
    status = { kind: 'error', label: 'Invalid schema', text: outcome.schemaError };
  } else if (outcome) {
    const r = outcome.result;
    const warn = r.warnings.length ? ` ${plural(r.warnings.length, 'schema warning')} below.` : '';
    status = r.ok
      ? r.warnings.length
        ? { kind: 'warning', label: 'Valid', text: `The data matches the schema (${r.draft}), but the schema has issues.${warn}` }
        : { kind: 'ok', label: 'Valid', text: `The data matches the schema (${r.draft}).` }
      : { kind: 'error', label: plural(r.issues.length, 'error'), text: `The data does not match the schema (${r.draft}).${warn}` };
  }
  const result = outcome && 'result' in outcome ? outcome.result : null;
  const issues = result && !result.ok ? result.issues : [];
  const warnings = result?.warnings ?? [];

  const load = (editor: typeof data, text: string) => { editor.current?.set(text); run(); };

  return (
    <div className="workbench">
      <div className="toolbar">
        <div className="toolbar-group">
          <span className="toolbar-hint">Supports draft-04, -06, -07, 2019-09 and 2020-12 · validated with Ajv</span>
        </div>
        <div className="toolbar-group">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { data.current?.set(SAMPLE_DATA); schema.current?.set(SAMPLE_SCHEMA); run(); }}>
            <Icon name="sparkles" />Sample
          </button>
        </div>
      </div>

      <div className="panes panes-compact">
        <Pane
          title="JSON data"
          onFile={(t) => load(data, t)}
          actions={<InputActions onText={(t) => load(data, t)} onClear={() => load(data, '')} />} footer={<JsonFooter analysis={a} editor={data} />}>
          <CodeEditor ref={data} label="JSON data" placeholder="Paste the JSON data to validate…" onChange={schedule} />
        </Pane>
        <Pane
          title="JSON Schema"
          onFile={(t) => load(schema, t)}
          actions={<InputActions onText={(t) => load(schema, t)} onClear={() => load(schema, '')} />} footer={<JsonFooter analysis={s} editor={schema} />}>
          <CodeEditor ref={schema} label="JSON Schema" placeholder="Paste your JSON Schema…" onChange={schedule} />
        </Pane>
      </div>

      {warnings.length > 0 && (
        <div className="results">
          <div className="results-head"><div className="pane-title">Schema warnings</div></div>
          <ul className="results-list">
            {warnings.map((w) => (
              <li key={w} className="result-row">
                <span className="tag tag-changed">warning</span>
                <code className="result-path">schema</code>
                <span className="result-detail">{w}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {issues.length > 0 && (
        <div className="results">
          <div className="results-head"><div className="pane-title">Validation errors</div></div>
          <ul className="results-list">
            {issues.map((issue, i) => (
              <li key={i} className="result-row">
                <span className="tag tag-removed">{issue.keyword}</span>
                <code className="result-path">{issue.path}</code>
                <span className="result-detail">{issue.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <StatusBar status={status} />
    </div>
  );
}
