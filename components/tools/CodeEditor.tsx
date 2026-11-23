'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import type { EditorView } from '@codemirror/view';
import { canAutoFocus } from '@/lib/browser';
import { createEditor, jumpTo, replaceDoc, setErrorPos, type EditorLanguage } from '@/components/json-tool/editor';

export type CodeEditorHandle = {
  get(): string;
  /** Replace content (undoable). `focus` defaults to false. */
  set(text: string, focus?: boolean): void;
  focus(): void;
  /** Highlight the line containing `pos` (null clears). */
  markError(pos: number | null): void;
  jumpTo(pos: number): void;
  view(): EditorView | null;
};

type Props = {
  ref?: Ref<CodeEditorHandle>;
  language?: EditorLanguage;
  readOnly?: boolean;
  placeholder?: string;
  label: string;
  onChange?: () => void;
};

/** Uncontrolled CodeMirror editor; read and write it through the `ref` handle. */
export function CodeEditor({ ref, language = 'json', readOnly = false, placeholder, label, onChange }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => { onChangeRef.current = onChange; });

  useEffect(() => {
    const v = createEditor(hostRef.current!, {
      language,
      readOnly,
      placeholder,
      label,
      onChange: () => onChangeRef.current?.(),
    });
    viewRef.current = v;
    return () => { v.destroy(); viewRef.current = null; };
    // Editor configuration is fixed for the component's lifetime.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useImperativeHandle(ref, () => ({
    get: () => viewRef.current?.state.doc.toString() ?? '',
    set: (text, focus = false) => {
      const v = viewRef.current;
      if (!v) return;
      replaceDoc(v, text);
      if (focus && canAutoFocus()) v.focus();
    },
    focus: () => viewRef.current?.focus(),
    markError: (pos) => viewRef.current?.dispatch({ effects: setErrorPos.of(pos) }),
    jumpTo: (pos) => { if (viewRef.current) jumpTo(viewRef.current, pos); },
    view: () => viewRef.current,
  }), []);

  return <div className="code-editor" ref={hostRef} />;
}
