'use client';

import { Fragment, useCallback, useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react';
import type { EditorView } from '@codemirror/view';
import { Icon, type IconName } from '@/components/Icon';
import { useToast } from '@/components/Toast';
import { canAutoFocus, copyText, downloadText, readFile } from '@/lib/browser';
import { stringify, type DuplicateKey } from '@/lib/json';
import { canShare, decodeShare, encodeShare, MAX_SHARE_URL, shareFragment } from '@/lib/share';
import { analyse, duplicatesMessage, formatBytes, plural, SAMPLE, type Analysis } from './analyse';
import { createEditor, jumpTo, lineCol, replaceDoc, setErrorPos } from './editor';
import type { OpResult } from './jsonOps';
import { TreeNode } from './JsonTree';
import { useJsonRunner, WORKER_THRESHOLD } from './useJsonRunner';

type Indent = '2' | '4' | 'tab';
type View = 'code' | 'tree';
type Status =
  | { kind: 'empty' }
  | { kind: 'checking' }
  | { kind: 'valid'; summary: string; duplicates: DuplicateKey[]; dupNote?: string }
  | { kind: 'invalid'; pos: number | null; message: string; where?: string };

/** Which tool page the editor is on. Decides the primary button and the initial view. */
export type JsonToolMode = 'all' | 'validator' | 'formatter' | 'minifier' | 'viewer' | 'sorter';

const KEEP_KEY = 'jp.keep';
const DOC_KEY = 'jp.doc';
const MAX_SAVED = 2_000_000;

const statusFrom = (r: OpResult): Status =>
  r.ok ? { kind: 'valid', summary: r.summary, duplicates: r.duplicates }
    : r.empty ? { kind: 'empty' }
    : { kind: 'invalid', pos: r.pos, message: r.message };

/** Adds the editor-dependent display text (line/column) when the result is produced, not during render. */
function locate(s: Status, v: EditorView): Status {
  if (s.kind === 'invalid' && s.pos != null) return { ...s, where: `${lineCol(v, s.pos)}: ` };
  if (s.kind === 'valid' && s.duplicates.length) {
    const lineOf = (pos: number) => v.state.doc.lineAt(Math.min(pos, v.state.doc.length)).number;
    return { ...s, dupNote: duplicatesMessage(s.duplicates, lineOf) };
  }
  return s;
}

const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); return true; } catch { return false; } },
  del: (k: string) => { try { localStorage.removeItem(k); } catch {} },
};

export function JsonTool({ mode = 'all' }: { mode?: JsonToolMode }) {
  const toast = useToast();
  const run = useJsonRunner();
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileName = useRef('data.json');
  const dragDepth = useRef(0);
  const seq = useRef(0);
  const keepRef = useRef(false);

  const [status, setStatus] = useState<Status>({ kind: 'empty' });
  const [stats, setStats] = useState({ lines: 1, bytes: 0 });
  const [view, setView] = useState<View>(mode === 'viewer' ? 'tree' : 'code');
  const [indent, setIndent] = useState<Indent>('2');
  const [keep, setKeep] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [tree, setTree] = useState<{ version: number; analysis: Analysis } | null>(null);
  const [version, setVersion] = useState(0);

  const indentValue = (i: Indent = indent) => (i === 'tab' ? '\t' : Number(i));
  const getText = () => viewRef.current?.state.doc.toString() ?? '';

  const markError = (s: Status) =>
    viewRef.current?.dispatch({ effects: setErrorPos.of(s.kind === 'invalid' ? s.pos : null) });

  /* ---------- Validation (async: large documents are checked in a worker) ---------- */
  const validate = useCallback(async (): Promise<Status> => {
    const v = viewRef.current;
    if (!v) return { kind: 'empty' };
    const id = ++seq.current;
    const text = v.state.doc.toString();
    setStats({ lines: v.state.doc.lines, bytes: new Blob([text]).size });
    if (text.length >= WORKER_THRESHOLD) setStatus({ kind: 'checking' });
    const s = locate(statusFrom(await run('analyse', text, 0)), v);
    if (id !== seq.current) return s; // a newer edit superseded this result
    setStatus(s);
    setVersion((n) => n + 1);
    markError(s);
    if (keepRef.current) {
      if (text.length > MAX_SAVED) store.del(DOC_KEY);
      else store.set(DOC_KEY, text);
    }
    return s;
  }, [run]);

  // Mount CodeMirror once.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const v = createEditor(hostRef.current!, {
      // The empty-state panel below takes the place of a placeholder.
      placeholder: '',
      onChange: () => {
        clearTimeout(timer);
        timer = setTimeout(validate, v.state.doc.length > WORKER_THRESHOLD ? 600 : 250);
      },
    });
    viewRef.current = v;
    return () => {
      clearTimeout(timer);
      v.destroy();
      viewRef.current = null;
    };
  }, [validate]);

  const setContent = useCallback((text: string, focus = true) => {
    const v = viewRef.current;
    if (!v) return;
    replaceDoc(v, text);
    void validate();
    // Return focus to the editor so Ctrl+Z undoes toolbar actions. Skipped on touch screens,
    // where focusing would pop up the on-screen keyboard.
    if (focus && canAutoFocus()) v.focus();
  }, [validate]);

  // Restore preferences, then load a shared link (#json=…) or the remembered document.
  // localStorage and the URL fragment only exist in the browser, so this has to run after hydration.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const savedIndent = store.get('jp.indent');
    if (savedIndent === '2' || savedIndent === '4' || savedIndent === 'tab') setIndent(savedIndent);
    const keepOn = store.get(KEEP_KEY) === '1';
    keepRef.current = keepOn;
    setKeep(keepOn);

    const fragment = shareFragment();
    if (fragment && canShare()) {
      decodeShare(fragment).then(
        (text) => {
          setContent(text, false);
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
          toast('Loaded JSON from the share link');
        },
        () => toast('This share link is damaged or incomplete'),
      );
    } else if (keepOn) {
      const doc = store.get(DOC_KEY);
      if (doc) setContent(doc, false);
    }
  }, [setContent, toast]);

  // Tree data is parsed on the main thread only while the Tree view is open.
  useEffect(() => {
    if (view !== 'tree' || tree?.version === version) return;
    // The document lives in CodeMirror (outside React), so it is read here rather than during render.
    setTree({ version, analysis: analyse(getText()) });
  }, [view, version, tree?.version]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const goTo = (pos: number | null | undefined) => {
    if (pos == null || !viewRef.current) return;
    setView('code');
    // Wait a frame so the editor is visible before scrolling to the position.
    requestAnimationFrame(() => viewRef.current && jumpTo(viewRef.current, pos));
  };

  /* ---------- Actions ---------- */
  const transform = async (op: 'format' | 'minify' | 'sort', done: string, indentOverride?: Indent) => {
    const r = await run(op, getText(), indentValue(indentOverride));
    if (!r.ok) {
      if (r.empty) return toast('Nothing to process yet');
      const s = viewRef.current ? locate(statusFrom(r), viewRef.current) : statusFrom(r);
      setStatus(s);
      markError(s);
      goTo(r.pos);
      return toast('Fix the JSON error first');
    }
    setContent(r.output!);
    toast(r.duplicates.length ? `${done} — duplicate keys were merged (last value kept). Ctrl+Z to undo.` : done);
  };

  const actions = {
    format: () => transform('format', 'Formatted'),
    minify: () => transform('minify', 'Minified'),
    sort: () => transform('sort', 'Keys sorted A→Z'),
    validate: async () => {
      const s = await validate();
      if (s.kind === 'empty') toast('Paste some JSON first');
      else if (s.kind === 'valid') toast(s.duplicates.length ? 'Valid JSON, but it has duplicate keys' : 'Valid JSON ✓');
      else if (s.kind === 'invalid') goTo(s.pos);
    },
    sample: () => { fileName.current = 'sample.json'; setContent(stringify(SAMPLE, indentValue())); },
    upload: () => fileInputRef.current?.click(),
    paste: async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (!text.trim()) return toast('The clipboard is empty');
        fileName.current = 'data.json';
        setContent(text);
      } catch {
        // Some browsers block clipboard reads; the keyboard shortcut always works.
        viewRef.current?.focus();
        toast('Press Ctrl + V (⌘ + V on Mac) to paste');
      }
    },
    copy: () => {
      const text = getText();
      if (!text) return toast('Nothing to copy');
      copyText(text).then(() => toast('Copied to clipboard'), () => toast('Copy failed — select and copy manually'));
    },
    download: () => {
      const text = getText();
      if (!text) return toast('Nothing to download');
      downloadText(fileName.current, text);
    },
    share: async () => {
      const text = getText();
      if (!text.trim()) return toast('Nothing to share yet');
      if (!canShare()) return toast('Share links need a newer browser');
      const url = `${window.location.origin}${window.location.pathname}#json=${await encodeShare(text)}`;
      if (url.length > MAX_SHARE_URL) return toast(`Too large for a link (${formatBytes(url.length)} compressed; limit ${formatBytes(MAX_SHARE_URL)}) — use Download instead`);
      copyText(url).then(
        () => toast('Share link copied — the JSON is inside the link; nothing is uploaded'),
        () => toast('Could not copy the link'),
      );
    },
    clear: () => {
      fileName.current = 'data.json';
      setContent('');
    },
    fullscreen: () => setFullscreen((f) => !f),
  };
  type Action = keyof typeof actions;

  // Keep the latest actions reachable from the (mounted-once) keyboard listener.
  const actionsRef = useRef(actions);
  useEffect(() => { actionsRef.current = actions; });

  /* ---------- Keyboard shortcuts (capture phase so they also work inside the editor) ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      let act: Action | null = null;
      if (mod && key === 'enter') act = 'validate';
      else if (mod && e.shiftKey && key === 'f') act = 'format';
      else if (mod && e.shiftKey && key === 'm') act = 'minify';
      else if (key === 'escape' && document.querySelector('.tool.is-fullscreen')) act = 'fullscreen';
      if (act) { e.preventDefault(); void actionsRef.current[act](); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, []);

  // Full screen: lock page scroll and refocus the editor.
  useEffect(() => {
    document.body.style.overflow = fullscreen ? 'hidden' : '';
    if (view === 'code') viewRef.current?.focus();
    return () => { document.body.style.overflow = ''; };
  }, [fullscreen]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeIndent = (next: Indent) => {
    setIndent(next);
    store.set('jp.indent', next);
    if (status.kind === 'valid') void transform('format', 'Re-indented', next);
  };

  const toggleKeep = (on: boolean) => {
    keepRef.current = on;
    setKeep(on);
    store.set(KEEP_KEY, on ? '1' : '0');
    if (!on) { store.del(DOC_KEY); return toast('This browser will no longer keep your JSON'); }
    const text = getText();
    if (text.length > MAX_SAVED) return toast('On — but this document is too large (over 2 MB) to keep');
    store.set(DOC_KEY, text);
    toast('Your JSON will be kept in this browser only');
  };

  const loadFile = (file?: File) => {
    if (!file) return;
    readFile(file).then(
      (text) => {
        fileName.current = file.name.replace(/\.[^.]+$/, '') + '.json';
        setContent(text);
        toast(`Loaded ${file.name} (${formatBytes(file.size)})`);
      },
      () => toast('Could not read that file'),
    );
  };

  /* ---------- Drag & drop ---------- */
  const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes('Files');
  const dnd = {
    onDragEnter: (e: DragEvent) => { if (!hasFiles(e)) return; e.preventDefault(); dragDepth.current++; setDragOver(true); },
    onDragOver: (e: DragEvent) => { if (hasFiles(e)) e.preventDefault(); },
    onDragLeave: () => { if (--dragDepth.current <= 0) { dragDepth.current = 0; setDragOver(false); } },
    // Capture phase so CodeMirror doesn't also insert the file contents at the drop point.
    onDropCapture: (e: DragEvent) => {
      if (!e.dataTransfer?.files.length) return;
      e.preventDefault();
      e.stopPropagation();
      dragDepth.current = 0;
      setDragOver(false);
      loadFile(e.dataTransfer.files[0]);
    },
  };

  /* ---------- Render ---------- */
  const toolClass = ['tool', fullscreen && 'is-fullscreen', dragOver && 'is-dragover'].filter(Boolean).join(' ');

  const btn = (action: Action, label: string, icon: IconName, title: string, primary = false) => (
    <button key={action} type="button" className={primary ? 'btn btn-primary' : 'btn'} onClick={actions[action]} title={title}>
      <Icon name={icon} />{label}
    </button>
  );
  const iconBtn = (action: Action, icon: IconName, label: string, extra?: object) => (
    <button type="button" className="btn-icon" onClick={actions[action]} title={label} aria-label={label} {...extra}>
      <Icon name={icon} />
    </button>
  );

  // The page's main action goes first and is highlighted; the rest keep their usual order.
  const primary: 'format' | 'minify' | 'validate' | 'sort' =
    mode === 'validator' ? 'validate' : mode === 'minifier' ? 'minify' : mode === 'sorter' ? 'sort' : 'format';
  const groups: Record<'format' | 'minify' | 'sort' | 'validate', ReactNode> = {
    format: (
      <Fragment key="format">
        {btn('format', 'Format', 'braces', 'Format (Ctrl + Shift + F)', primary === 'format')}
        <select className="select" aria-label="Indentation" title="Indentation" value={indent} onChange={(e) => changeIndent(e.target.value as Indent)}>
          <option value="2">2 spaces</option>
          <option value="4">4 spaces</option>
          <option value="tab">Tabs</option>
        </select>
      </Fragment>
    ),
    minify: btn('minify', 'Minify', 'minimize', 'Minify (Ctrl + Shift + M)', primary === 'minify'),
    sort: btn('sort', 'Sort keys', 'sort', 'Sort object keys A→Z', primary === 'sort'),
    validate: btn('validate', 'Validate', 'check-circle', 'Validate (Ctrl + Enter)', primary === 'validate'),
  };
  const order = [primary, ...(['format', 'minify', 'sort', 'validate'] as const).filter((k) => k !== primary)];

  const pill =
    status.kind === 'valid' ? (status.duplicates.length ? 'status-pill is-warning' : 'status-pill is-valid')
      : status.kind === 'invalid' ? 'status-pill is-invalid'
      : 'status-pill';
  const pillText =
    status.kind === 'valid' ? 'Valid JSON' : status.kind === 'invalid' ? 'Invalid JSON' : status.kind === 'checking' ? 'Checking…' : 'Waiting for input';
  const treeAnalysis = tree?.analysis;

  return (
    <div className={toolClass} {...dnd}>
      <div className="toolbar">
        <div className="toolbar-group">
          <div className="segmented" role="group" aria-label="View">
            {(['code', 'tree'] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
                {v === 'code' ? 'Code' : 'Tree'}
              </button>
            ))}
          </div>
          <span className="divider" aria-hidden="true" />
          {order.map((k) => groups[k])}
        </div>
        <div className="toolbar-group">
          {iconBtn('sample', 'sparkles', 'Load sample JSON')}
          {iconBtn('upload', 'upload', 'Upload a .json file')}
          <span className="divider" aria-hidden="true" />
          <button type="button" className="btn btn-accent" onClick={actions.copy} title="Copy to clipboard">
            <Icon name="copy" />Copy
          </button>
          <button type="button" className="btn" onClick={actions.download} title="Download as .json">
            <Icon name="download" />Download
          </button>
          {iconBtn('share', 'link', 'Copy a share link (data stays in the link)')}
          {iconBtn('clear', 'trash', 'Clear editor')}
          {iconBtn('fullscreen', 'expand', fullscreen ? 'Exit full screen (Esc)' : 'Full screen', { 'aria-pressed': fullscreen })}
          <input ref={fileInputRef} type="file" accept=".json,application/json,text/plain" hidden onChange={(e) => { loadFile(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
      </div>

      <div className="tool-body">
        <div id="code-view" ref={hostRef} hidden={view !== 'code'} />
        {view === 'code' && status.kind === 'empty' && (
          // Clicks outside the card fall through to the editor, so you can still just start typing.
          <div className="editor-empty">
            <div className="editor-empty-card">
              <span className="editor-empty-icon"><Icon name="braces" size={26} /></span>
              <p className="editor-empty-title">Paste, drop or type your JSON</p>
              <p className="editor-empty-text">It’s checked as you type — nothing is uploaded.</p>
              <div className="editor-empty-actions">
                <button type="button" className="btn btn-primary" onClick={actions.paste}><Icon name="copy" />Paste from clipboard</button>
                <button type="button" className="btn" onClick={actions.upload}><Icon name="upload" />Upload file</button>
                <button type="button" className="btn btn-ghost" onClick={actions.sample}><Icon name="sparkles" />Try a sample</button>
              </div>
              <p className="editor-empty-hint"><kbd>Ctrl</kbd> + <kbd>V</kbd> to paste · drop a <code>.json</code> file anywhere here</p>
            </div>
          </div>
        )}
        {view === 'tree' && (
          <div className="tree">
            {(!treeAnalysis || treeAnalysis.kind === 'empty') && (
              <div className="tree-empty">
                <p>Paste or upload JSON to explore it as a tree.</p>
                <div className="tree-empty-actions">
                  <button type="button" className="btn btn-primary btn-sm" onClick={actions.sample}><Icon name="sparkles" />Load sample</button>
                  <button type="button" className="btn btn-sm" onClick={() => setView('code')}><Icon name="code" />Open code editor</button>
                  <button type="button" className="btn btn-sm" onClick={actions.upload}><Icon name="upload" />Upload file</button>
                </div>
              </div>
            )}
            {treeAnalysis?.kind === 'invalid' && (
              <div className="tree-empty">
                <p>The JSON has an error, so it can’t be shown as a tree.</p>
                <div className="tree-empty-actions">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => goTo(treeAnalysis.pos)}>Go to error</button>
                </div>
              </div>
            )}
            {treeAnalysis?.kind === 'valid' && <TreeNode key={tree!.version} name={null} value={treeAnalysis.value} defaultOpen />}
          </div>
        )}
        <div className="dropzone-hint">Drop your JSON file to load it</div>
      </div>

      <div className="statusbar">
        {/* Only the pill is announced, so screen readers hear "Valid/Invalid JSON" when it changes — not every keystroke. */}
        <span className={pill} role="status" aria-live="polite">{pillText}</span>
        <span className={`status-msg${status.kind === 'invalid' ? ' is-error' : ''}${status.kind === 'valid' && status.duplicates.length ? ' is-warning' : ''}`}>
          {status.kind === 'invalid' && (
            <>
              {status.where}{status.message}
              {status.pos != null && <button type="button" onClick={() => goTo(status.pos)}>Go to error</button>}
            </>
          )}
          {status.kind === 'valid' && status.duplicates.length > 0 && (
            <>
              {status.dupNote}
              <button type="button" onClick={() => goTo(status.duplicates[0].pos)}>Show</button>
            </>
          )}
        </span>
        <span className="stats">
          {status.kind === 'valid' && <span>{status.summary}</span>}
          <span>{plural(stats.lines, 'line')}</span>
          <span>{formatBytes(stats.bytes)}</span>
          <label className="check check-sm" title="Keep your JSON in this browser (localStorage) so it survives a reload. Nothing is uploaded.">
            <input type="checkbox" checked={keep} onChange={(e) => toggleKeep(e.target.checked)} />
            Keep after reload
          </label>
        </span>
      </div>
    </div>
  );
}
