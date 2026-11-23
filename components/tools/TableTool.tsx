'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { plural, type Analysis } from '@/components/json-tool/analyse';
import { useToast } from '@/components/Toast';
import { copyText, downloadText } from '@/lib/browser';
import { compareCells, tableToCsv, toTable } from '@/lib/convert/table';
import { CodeEditor, type CodeEditorHandle } from './CodeEditor';
import { checkJson, JsonFooter } from './JsonFooter';
import { InputActions, Pane } from './Pane';
import { StatusBar, type StatusState } from './Status';

const SAMPLE = JSON.stringify({
  page: 1,
  results: [
    { id: 101, name: 'Ada Lovelace', email: 'ada@example.com', plan: 'pro', seats: 5, address: { city: 'London', country: 'UK' }, tags: ['math'] },
    { id: 102, name: 'Grace Hopper', email: 'grace@example.com', plan: 'team', seats: 25, address: { city: 'Arlington', country: 'US' } },
    { id: 103, name: 'Alan Turing', email: null, plan: 'free', seats: 1, address: { city: 'Wilmslow', country: 'UK' }, tags: [] },
    { id: 104, name: 'Katherine Johnson', email: 'kj@example.com', plan: 'pro', seats: 3, address: { city: 'Hampton', country: 'US' }, trial: true },
  ],
}, null, 2);

const PAGE = 200;

export function TableTool() {
  const editor = useRef<CodeEditorHandle>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = useToast();
  const [analysis, setAnalysis] = useState<Analysis>({ kind: 'empty' });
  // The sort remembers which column layout it belongs to, so it resets itself when the columns change.
  const [sortState, setSortState] = useState<{ col: number; dir: 1 | -1; layout: string } | null>(null);
  const [filter, setFilter] = useState('');
  const [limit, setLimit] = useState(PAGE);

  const run = useCallback(() => { setAnalysis(checkJson(editor)); setLimit(PAGE); }, []);
  const schedule = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(run, (editor.current?.get().length ?? 0) > 1_000_000 ? 800 : 250);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const table = useMemo(() => (analysis.kind === 'valid' ? toTable(analysis.value) : null), [analysis]);

  const layout = table?.columns.join('\u0000') ?? '';
  const sort = sortState?.layout === layout ? sortState : null;

  const rows = useMemo(() => {
    if (!table) return [];
    const q = filter.trim().toLowerCase();
    let r = q ? table.rows.filter((row) => row.some((c) => c.text.toLowerCase().includes(q))) : table.rows;
    if (sort) r = [...r].sort((a, b) => compareCells(a[sort.col], b[sort.col]) * sort.dir);
    return r;
  }, [table, filter, sort]);

  const load = (text: string) => { editor.current?.set(text, true); run(); };

  const toggleSort = (col: number) =>
    setSortState(sort?.col !== col ? { col, dir: 1, layout } : sort.dir === 1 ? { col, dir: -1, layout } : null);

  let status: StatusState = { kind: 'idle', text: 'Paste a JSON array of objects — or JSON that contains one.' };
  if (analysis.kind === 'invalid') status = { kind: 'error', label: 'Invalid JSON', text: 'Fix the error above to see the table.' };
  else if (table) {
    status = {
      kind: 'ok',
      label: `${plural(table.rows.length, 'row')} × ${plural(table.columns.length, 'column')}`,
      text: `Showing ${table.path === '$' ? 'the root array' : table.path}${filter ? ` · ${plural(rows.length, 'match')}` : ''}`,
    };
  }

  const csv = () => (table ? tableToCsv(table.columns, rows) : '');

  return (
    <div className="workbench">
      <div className="panes panes-stack">
        <Pane
          title="JSON"
          onFile={load}
          actions={<InputActions onSample={() => load(SAMPLE)} onText={load} onClear={() => load('')} />}
          footer={<JsonFooter analysis={analysis} editor={editor} />}
        >
          <CodeEditor ref={editor} label="JSON input" onChange={schedule} />
        </Pane>

        <section className="pane" aria-label="Table">
          <header className="pane-head">
            <div className="pane-title">Table</div>
            <div className="pane-actions">
              <input
                type="search"
                className="input input-sm"
                placeholder="Filter rows…"
                aria-label="Filter rows"
                value={filter}
                onChange={(e) => { setFilter(e.target.value); setLimit(PAGE); }}
              />
              <button
                type="button"
                className="btn btn-sm"
                disabled={!rows.length}
                onClick={() => copyText(csv()).then(() => toast('Copied as CSV'), () => toast('Copy failed'))}
              >
                <Icon name="copy" />Copy CSV
              </button>
              <button type="button" className="btn btn-sm" disabled={!rows.length} onClick={() => downloadText('table.csv', csv(), 'text/csv')}>
                <Icon name="download" />CSV
              </button>
            </div>
          </header>
          <div className="table-wrap">
            {table ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col" className="row-num">#</th>
                    {table.columns.map((c, i) => (
                      <th key={c} scope="col" aria-sort={sort?.col === i ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
                        <button type="button" onClick={() => toggleSort(i)} title={`Sort by ${c}`}>
                          {c}
                          <span className="sort-mark" aria-hidden="true">{sort?.col === i ? (sort.dir === 1 ? '▲' : '▼') : ''}</span>
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, limit).map((row, r) => (
                    <tr key={r}>
                      <td className="row-num">{r + 1}</td>
                      {row.map((c, i) => (
                        <td key={i} className={`cell-${c.kind}`} title={c.kind === 'missing' ? 'Key not present' : undefined}>
                          {c.kind === 'missing' ? '—' : c.text}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="table-empty">The table appears here when the JSON is valid.</p>
            )}
          </div>
          {rows.length > limit && (
            <footer className="pane-foot">
              <span className="pane-note">Showing {limit.toLocaleString()} of {rows.length.toLocaleString()} rows</span>
              <button type="button" className="btn btn-sm" onClick={() => setLimit((l) => l + PAGE * 5)}>Show more</button>
            </footer>
          )}
        </section>
      </div>
      <StatusBar status={status} />
    </div>
  );
}
