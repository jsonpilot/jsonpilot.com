'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { lineCol } from '@/components/json-tool/editor';
import { CodeEditor, type CodeEditorHandle } from './CodeEditor';
import { CONVERTERS, ToolError, type ConverterId, type OptionValues } from './converters';
import { defaultsOf, Options } from './Options';
import { InputActions, OutputActions, Pane } from './Pane';
import { StatusBar, type StatusState } from './Status';

/** Two-pane live converter (input → output). Engines may be async; stale results are dropped. */
export function ConverterTool({ kind }: { kind: ConverterId }) {
  const def = CONVERTERS[kind];
  const inRef = useRef<CodeEditorHandle>(null);
  const outRef = useRef<CodeEditorHandle>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [opts, setOpts] = useState<OptionValues>(() => defaultsOf(def.options));
  const [status, setStatus] = useState<StatusState>({ kind: 'idle' });
  const fileName = typeof def.output.fileName === 'function' ? def.output.fileName(opts) : def.output.fileName;
  const ext = fileName.slice(fileName.lastIndexOf('.'));
  const [baseName, setBaseName] = useState<string | null>(null);
  const seq = useRef(0);

  const convert = useCallback(async () => {
    const run = ++seq.current;
    const input = inRef.current?.get() ?? '';
    inRef.current?.markError(null);
    if (!input.trim()) {
      outRef.current?.set('');
      setStatus({ kind: 'idle' });
      return;
    }
    try {
      const r = await def.run(input, opts);
      if (run !== seq.current) return;
      outRef.current?.set(r.output);
      setStatus({ kind: 'ok', label: 'Converted', text: r.summary });
    } catch (e) {
      if (run !== seq.current) return;
      const err = e instanceof ToolError ? e : new ToolError((e as Error).message);
      const view = inRef.current?.view();
      const where = err.pos != null && view ? `${lineCol(view, err.pos)}: ` : '';
      if (err.pos != null) inRef.current?.markError(err.pos);
      outRef.current?.set('');
      setStatus({
        kind: 'error',
        label: `Invalid ${def.input.label}`,
        text: where + err.message,
        onGoTo: err.pos != null ? () => inRef.current?.jumpTo(err.pos!) : undefined,
      });
    }
  }, [def, opts]);

  // Re-run whenever options change.
  useEffect(() => { void convert(); }, [convert]);

  const schedule = () => {
    clearTimeout(timer.current);
    const size = inRef.current?.get().length ?? 0;
    timer.current = setTimeout(() => void convert(), size > 1_000_000 ? 800 : 250);
  };

  const load = (text: string, file?: File) => {
    if (file) setBaseName(file.name.replace(/\.[^.]+$/, ''));
    inRef.current?.set(text, true);
    void convert();
  };

  return (
    <div className="workbench">
      <div className="toolbar">
        <div className="toolbar-group">
          <Options defs={def.options} values={opts} onChange={(id, v) => setOpts((o) => ({ ...o, [id]: v }))} />
        </div>
        {def.reverse && (
          <div className="toolbar-group">
            <Link href={def.reverse.href} className="btn btn-ghost btn-sm" title={`Switch to ${def.reverse.label}`}>
              <Icon name="swap" />{def.reverse.label}
            </Link>
          </div>
        )}
      </div>

      <div className="panes">
        <Pane
          title={def.input.label}
          onFile={load}
          actions={
            <InputActions
              accept={def.input.accept}
              onSample={() => load(def.input.sample)}
              onText={load}
              onClear={() => { setBaseName(null); load(''); }}
            />
          }
        >
          <CodeEditor
            ref={inRef}
            language={def.input.language}
            placeholder={def.input.placeholder}
            label={`${def.input.label} input`}
            onChange={schedule}
          />
        </Pane>
        <Pane
          title={def.output.label}
          actions={<OutputActions getText={() => outRef.current?.get() ?? ''} fileName={baseName ? baseName + ext : fileName} mime={def.output.mime} />}
        >
          <CodeEditor
            ref={outRef}
            language={def.output.language}
            readOnly
            placeholder={`${def.output.label} output appears here`}
            label={`${def.output.label} output`}
          />
        </Pane>
      </div>

      <StatusBar status={status} />
    </div>
  );
}
