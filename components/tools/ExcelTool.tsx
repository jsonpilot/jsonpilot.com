'use client';

import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import { Icon } from '@/components/Icon';
import { formatBytes, plural, type Analysis } from '@/components/json-tool/analyse';
import { useToast } from '@/components/Toast';
import type { Cell } from '@/lib/convert/excel';
import { stringify } from '@/lib/json';
import { CodeEditor, type CodeEditorHandle } from './CodeEditor';
import { checkJson, JsonFooter } from './JsonFooter';
import { InputActions, OutputActions, Pane } from './Pane';
import { StatusBar, type StatusState } from './Status';

const SAMPLE_JSON = `[
  { "id": 1, "product": "Notebook", "category": "Stationery", "price": 4.5, "inStock": true, "details": { "color": "blue", "pages": 120 } },
  { "id": 2, "product": "Fountain pen", "category": "Stationery", "price": 24, "inStock": false, "details": { "color": "black" } },
  { "id": 3, "product": "Desk lamp", "category": "Office", "price": 39.99, "inStock": true, "details": { "color": "white", "watts": 8 } },
  { "id": 4, "product": "Long ID stays exact", "category": "Edge cases", "price": 0, "inStock": true, "details": { "orderId": 12345678901234567890 } }
]`;

const XLSX_ACCEPT = '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const PREVIEW_ROWS = 50;

/** JSON → .xlsx download, with a preview of the rows that will be written. */
function JsonToExcel() {
  const editor = useRef<CodeEditorHandle>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = useToast();
  const [flatten, setFlatten] = useState(true);
  const [analysis, setAnalysis] = useState<Analysis>({ kind: 'empty' });
  const [sheet, setSheet] = useState<{ header: string[]; rows: Cell[][] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [baseName, setBaseName] = useState('data');
  const [busy, setBusy] = useState(false);

  const run = useCallback(async () => {
    const a = checkJson(editor);
    setAnalysis(a);
    if (a.kind !== 'valid') { setSheet(null); setError(null); return; }
    const { jsonToRows } = await import('@/lib/convert/excel');
    try { setSheet(jsonToRows(a.value, { flatten })); setError(null); } catch (e) { setSheet(null); setError((e as Error).message); }
  }, [flatten]);
  useEffect(() => { void run(); }, [run]);
  const schedule = () => { clearTimeout(timer.current); timer.current = setTimeout(() => void run(), 250); };

  const load = (text: string, file?: File) => {
    if (file) setBaseName(file.name.replace(/\.[^.]+$/, '') || 'data');
    editor.current?.set(text, true);
    void run();
  };

  const download = async () => {
    if (!sheet) return;
    setBusy(true);
    try {
      const { default: writeXlsxFile } = await import('write-excel-file/browser');
      const head = sheet.header.map((h) => ({ value: h, fontWeight: 'bold' as const }));
      const data = [...(head.length ? [head] : []), ...sheet.rows.map((r) => r.map((c) => (c === null ? null : c)))];
      await writeXlsxFile(data, { sheet: 'Data', stickyRowsCount: head.length ? 1 : 0 }).toFile(`${baseName}.xlsx`);
      toast(`Downloaded ${baseName}.xlsx`);
    } catch (e) {
      toast(`Could not create the file: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  let status: StatusState = { kind: 'idle', text: 'Paste a JSON array of objects — one object per row.' };
  if (analysis.kind === 'invalid') status = { kind: 'error', label: 'Invalid JSON', text: 'Fix the error to continue.' };
  else if (error) status = { kind: 'error', label: 'Can’t make a sheet', text: error };
  else if (sheet) status = { kind: 'ok', label: 'Ready', text: `${plural(sheet.rows.length, 'row')} × ${plural(sheet.header.length || sheet.rows[0]?.length || 0, 'column')}` };

  return (
    <div className="workbench">
      <div className="toolbar">
        <div className="toolbar-group">
          <label className="check" htmlFor="opt-flatten">
            <input id="opt-flatten" type="checkbox" checked={flatten} onChange={(e) => setFlatten(e.target.checked)} />
            Flatten nested
          </label>
        </div>
        <div className="toolbar-group">
          <button type="button" className="btn btn-primary btn-sm" disabled={!sheet || busy} onClick={download}>
            <Icon name="download" />{busy ? 'Creating…' : 'Download .xlsx'}
          </button>
        </div>
      </div>
      <div className="panes">
        <Pane
          title="JSON"
          onFile={load}
          actions={<InputActions onSample={() => load(SAMPLE_JSON)} onText={load} onClear={() => load('')} />}
          footer={<JsonFooter analysis={analysis} editor={editor} />}
        >
          <CodeEditor ref={editor} label="JSON input" placeholder="Paste a JSON array of objects…" onChange={schedule} />
        </Pane>
        <section className="pane" aria-label="Spreadsheet preview">
          <header className="pane-head"><div className="pane-title">Preview</div></header>
          <div className="table-wrap table-wrap-fixed">
            {sheet ? <SheetPreview header={sheet.header} rows={sheet.rows} /> : <p className="table-empty">A preview of the sheet appears here.</p>}
          </div>
          {sheet && sheet.rows.length > PREVIEW_ROWS && (
            <footer className="pane-foot"><span className="pane-note">Previewing {PREVIEW_ROWS} of {sheet.rows.length.toLocaleString()} rows — the file contains all of them.</span></footer>
          )}
        </section>
      </div>
      <StatusBar status={status} />
    </div>
  );
}

function SheetPreview({ header, rows }: { header: string[]; rows: Cell[][] }) {
  const width = Math.max(header.length, ...rows.slice(0, PREVIEW_ROWS).map((r) => r.length));
  const cols = header.length ? header : Array.from({ length: width }, (_, i) => String.fromCharCode(65 + (i % 26)));
  return (
    <table className="data-table">
      <thead><tr><th scope="col" className="row-num">#</th>{cols.map((c, i) => <th key={i} scope="col"><span>{c}</span></th>)}</tr></thead>
      <tbody>
        {rows.slice(0, PREVIEW_ROWS).map((r, i) => (
          <tr key={i}>
            <td className="row-num">{i + 1}</td>
            {cols.map((_, j) => {
              const c = r[j] ?? null;
              const kind = c === null ? 'missing' : typeof c === 'number' ? 'number' : typeof c === 'boolean' ? 'boolean' : 'string';
              return <td key={j} className={`cell-${kind}`}>{c === null ? '' : String(c)}</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** .xlsx upload → JSON. The workbook is parsed in the browser and never uploaded. */
function ExcelToJson() {
  const out = useRef<CodeEditorHandle>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [book, setBook] = useState<{ name: string; size: number; sheets: { sheet: string; data: unknown[][] }[] } | null>(null);
  const [sheetIdx, setSheetIdx] = useState(0);
  const [header, setHeader] = useState(true);
  const [inferTypes, setInferTypes] = useState(true);
  const [status, setStatus] = useState<StatusState>({ kind: 'idle', text: 'Choose an .xlsx file or drop it here.' });
  const [over, setOver] = useState(false);

  const open = async (file: Blob, name: string) => {
    setStatus({ kind: 'info', label: 'Reading…', text: name });
    try {
      const { default: readXlsxFile } = await import('read-excel-file/browser');
      const sheets = await readXlsxFile(file);
      setBook({ name, size: file.size, sheets: sheets as { sheet: string; data: unknown[][] }[] });
      setSheetIdx(0);
    } catch (e) {
      setBook(null);
      out.current?.set('');
      setStatus({ kind: 'error', label: 'Can’t read this file', text: /zip|xlsx|spreadsheet/i.test((e as Error).message) ? 'Only .xlsx workbooks are supported — save .xls or .ods files as .xlsx first.' : (e as Error).message });
    }
  };

  useEffect(() => {
    if (!book) return;
    let cancelled = false;
    (async () => {
      const { rowsToJson } = await import('@/lib/convert/excel');
      if (cancelled) return;
      const sheet = book.sheets[sheetIdx];
      const value = rowsToJson(sheet.data, { header, inferTypes });
      out.current?.set(stringify(value, 2));
      const n = Array.isArray(value) ? value.length : 0;
      setStatus({ kind: 'ok', label: 'Converted', text: `${book.name} · sheet “${sheet.sheet}” · ${plural(n, header ? 'record' : 'row')}` });
    })();
    return () => { cancelled = true; };
  }, [book, sheetIdx, header, inferTypes]);

  const sample = async () => {
    const { default: writeXlsxFile } = await import('write-excel-file/browser');
    const rows = [
      ['id', 'product', 'price', 'inStock', 'added', 'zip'].map((value) => ({ value, fontWeight: 'bold' as const })),
      [1, 'Notebook', 4.5, true, new Date(Date.UTC(2026, 0, 15)), '02134'],
      [2, 'Fountain pen', 24, false, new Date(Date.UTC(2026, 2, 3)), '10001'],
      [3, 'Desk lamp', 39.99, true, null, '94105'],
    ];
    const blob = await writeXlsxFile(rows, { sheet: 'Products', dateFormat: 'yyyy-mm-dd' }).toBlob();
    await open(blob, 'sample.xlsx');
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const file = e.dataTransfer.files[0];
    if (file) void open(file, file.name);
  };

  return (
    <div className="workbench">
      <div className="toolbar">
        <div className="toolbar-group">
          {book && book.sheets.length > 1 && (
            <label className="field-inline" htmlFor="opt-sheet">
              <span>Sheet</span>
              <select id="opt-sheet" className="select" value={sheetIdx} onChange={(e) => setSheetIdx(Number(e.target.value))}>
                {book.sheets.map((s, i) => <option key={i} value={i}>{s.sheet}</option>)}
              </select>
            </label>
          )}
          <label className="check" htmlFor="opt-header">
            <input id="opt-header" type="checkbox" checked={header} onChange={(e) => setHeader(e.target.checked)} />
            First row is header
          </label>
          <label className="check" htmlFor="opt-infer">
            <input id="opt-infer" type="checkbox" checked={inferTypes} onChange={(e) => setInferTypes(e.target.checked)} />
            Detect numbers in text cells
          </label>
        </div>
      </div>
      <div className="panes">
        <section className={`pane${over ? ' is-dragover' : ''}`} aria-label="Excel file">
          <header className="pane-head">
            <div className="pane-title">Excel file</div>
            <div className="pane-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => void sample()}><Icon name="sparkles" />Sample</button>
              {book && (
                <button type="button" className="btn-icon btn-icon-sm" title="Clear" aria-label="Clear" onClick={() => {
                  setBook(null); out.current?.set(''); setStatus({ kind: 'idle', text: 'Choose an .xlsx file or drop it here.' });
                }}>
                  <Icon name="trash" />
                </button>
              )}
            </div>
          </header>
          <div
            className="file-drop"
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={onDrop}
          >
            <Icon name="table" size={36} />
            {book ? (
              <p><strong>{book.name}</strong><br />{formatBytes(book.size)} · {plural(book.sheets.length, 'sheet')}</p>
            ) : (
              <p>Drop an <strong>.xlsx</strong> file here</p>
            )}
            <button type="button" className="btn btn-primary btn-sm" onClick={() => fileInput.current?.click()}>
              <Icon name="upload" />{book ? 'Choose another file' : 'Choose file'}
            </button>
            <p className="file-drop-note"><Icon name="shield" size={14} /> Read in your browser — never uploaded.</p>
            <input
              ref={fileInput}
              type="file"
              accept={XLSX_ACCEPT}
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) void open(f, f.name);
              }}
            />
          </div>
        </section>
        <Pane
          title="JSON"
          actions={<OutputActions getText={() => out.current?.get() ?? ''} fileName={`${book?.name.replace(/\.[^.]+$/, '') ?? 'data'}.json`} mime="application/json" />}
        >
          <CodeEditor ref={out} readOnly label="JSON output" placeholder="JSON output appears here" />
        </Pane>
      </div>
      <StatusBar status={status} />
    </div>
  );
}

export function ExcelTool({ direction }: { direction: 'to' | 'from' }) {
  return direction === 'to' ? <JsonToExcel /> : <ExcelToJson />;
}
