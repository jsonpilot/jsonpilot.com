'use client';

import { useRef, useState, type DragEvent, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { useToast } from '@/components/Toast';
import { copyText, downloadText, readFile } from '@/lib/browser';
import { formatBytes } from '@/components/json-tool/analyse';

/** A titled editor panel with a header action bar and optional footer (status line). */
export function Pane({ title, actions, footer, children, onFile, className = '' }: {
  title: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  /** When set, files can be dropped onto the pane. */
  onFile?: (text: string, file: File) => void;
  className?: string;
}) {
  const toast = useToast();
  const [over, setOver] = useState(false);
  const depth = useRef(0);
  const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes('Files');

  const dnd = onFile ? {
    onDragEnter: (e: DragEvent) => { if (!hasFiles(e)) return; e.preventDefault(); depth.current++; setOver(true); },
    onDragOver: (e: DragEvent) => { if (hasFiles(e)) e.preventDefault(); },
    onDragLeave: () => { if (--depth.current <= 0) { depth.current = 0; setOver(false); } },
    // Capture so CodeMirror doesn't also insert the file at the drop point.
    onDropCapture: (e: DragEvent) => {
      const file = e.dataTransfer?.files[0];
      if (!file) return;
      e.preventDefault();
      e.stopPropagation();
      depth.current = 0;
      setOver(false);
      readFile(file).then(
        (text) => { onFile(text, file); toast(`Loaded ${file.name} (${formatBytes(file.size)})`); },
        () => toast('Could not read that file'),
      );
    },
  } : {};

  return (
    <section className={`pane${over ? ' is-dragover' : ''} ${className}`.trim()} {...dnd}>
      <header className="pane-head">
        <div className="pane-title">{title}</div>
        {actions && <div className="pane-actions">{actions}</div>}
      </header>
      <div className="pane-body">
        {children}
        {onFile && <div className="dropzone-hint">Drop a file to load it</div>}
      </div>
      {footer !== undefined && <footer className="pane-foot">{footer}</footer>}
    </section>
  );
}

/** Sample / Upload / Clear buttons for an input pane. */
export function InputActions({ onSample, onText, onClear, accept = '.json,application/json,text/plain' }: {
  onSample?: () => void;
  onText: (text: string, file: File) => void;
  onClear: () => void;
  accept?: string;
}) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      {onSample && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={onSample} title="Load sample data">
          <Icon name="sparkles" />Sample
        </button>
      )}
      <button type="button" className="btn-icon btn-icon-sm" onClick={() => input.current?.click()} title="Upload a file" aria-label="Upload a file">
        <Icon name="upload" />
      </button>
      <button type="button" className="btn-icon btn-icon-sm" onClick={onClear} title="Clear" aria-label="Clear">
        <Icon name="trash" />
      </button>
      <input
        ref={input}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          readFile(file).then(
            (text) => { onText(text, file); toast(`Loaded ${file.name} (${formatBytes(file.size)})`); },
            () => toast('Could not read that file'),
          );
        }}
      />
    </>
  );
}

/** Copy / Download buttons for an output pane. */
export function OutputActions({ getText, fileName, mime }: { getText: () => string; fileName: string; mime: string }) {
  const toast = useToast();
  const withText = (fn: (t: string) => void) => () => {
    const t = getText();
    if (!t) toast('Nothing to export yet');
    else fn(t);
  };
  return (
    <>
      <button
        type="button"
        className="btn btn-sm"
        onClick={withText((t) => copyText(t).then(() => toast('Copied to clipboard'), () => toast('Copy failed')))}
      >
        <Icon name="copy" />Copy
      </button>
      <button type="button" className="btn btn-sm" onClick={withText((t) => downloadText(fileName, t, mime))}>
        <Icon name="download" />Download
      </button>
    </>
  );
}
