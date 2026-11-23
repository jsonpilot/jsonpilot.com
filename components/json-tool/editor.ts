/* CodeMirror 6 setup shared by every tool editor. */
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab, isolateHistory } from '@codemirror/commands';
import { json } from '@codemirror/lang-json';
import {
  bracketMatching, foldGutter, foldKeymap, HighlightStyle, indentOnInput, indentUnit, StreamLanguage, syntaxHighlighting,
} from '@codemirror/language';
import { Compartment, EditorState, StateEffect, StateField, type Extension } from '@codemirror/state';
import {
  Decoration, drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap,
  lineNumbers, placeholder as placeholderExt, type DecorationSet,
} from '@codemirror/view';
import { tags as t } from '@lezer/highlight';

export type EditorLanguage =
  | 'json' | 'xml' | 'yaml' | 'text' | 'sql' | 'markdown'
  | 'typescript' | 'python' | 'java' | 'csharp' | 'go' | 'kotlin' | 'swift' | 'rust' | 'php';

/** Language support is loaded on demand so each page only downloads the grammar it shows. */
async function loadLanguage(lang: EditorLanguage): Promise<Extension> {
  const legacy = async (load: () => Promise<Parameters<typeof StreamLanguage.define>[0]>) => StreamLanguage.define(await load());
  switch (lang) {
    case 'json': return json();
    case 'xml': return (await import('@codemirror/lang-xml')).xml();
    case 'yaml': return (await import('@codemirror/lang-yaml')).yaml();
    case 'typescript': return (await import('@codemirror/lang-javascript')).javascript({ typescript: true });
    case 'python': return legacy(async () => (await import('@codemirror/legacy-modes/mode/python')).python);
    case 'go': return legacy(async () => (await import('@codemirror/legacy-modes/mode/go')).go);
    case 'rust': return legacy(async () => (await import('@codemirror/legacy-modes/mode/rust')).rust);
    case 'swift': return legacy(async () => (await import('@codemirror/legacy-modes/mode/swift')).swift);
    case 'java': return legacy(async () => (await import('@codemirror/legacy-modes/mode/clike')).java);
    case 'csharp': return legacy(async () => (await import('@codemirror/legacy-modes/mode/clike')).csharp);
    case 'kotlin': return legacy(async () => (await import('@codemirror/legacy-modes/mode/clike')).kotlin);
    case 'php': return legacy(async () => (await import('@codemirror/legacy-modes/mode/clike')).clike({ name: 'php', keywords: {}, blockKeywords: {} }));
    case 'sql': return legacy(async () => (await import('@codemirror/legacy-modes/mode/sql')).standardSQL);
    default: return [];
  }
}

/** Token colours read CSS variables, so they follow the light/dark theme automatically. */
const highlight = HighlightStyle.define([
  { tag: t.propertyName, color: 'var(--tok-key)' },
  { tag: t.string, color: 'var(--tok-string)' },
  { tag: t.number, color: 'var(--tok-number)' },
  { tag: [t.bool, t.null], color: 'var(--tok-atom)' },
  { tag: t.separator, color: 'var(--tok-punct)' },
  // XML
  { tag: t.tagName, color: 'var(--tok-key)' },
  { tag: t.attributeName, color: 'var(--tok-atom)' },
  { tag: t.attributeValue, color: 'var(--tok-string)' },
  { tag: [t.angleBracket, t.processingInstruction, t.documentMeta], color: 'var(--tok-punct)' },
  { tag: t.comment, color: 'var(--text-3)', fontStyle: 'italic' },
  // Code generators / SQL / YAML
  { tag: [t.keyword, t.modifier, t.operatorKeyword, t.controlKeyword, t.definitionKeyword], color: 'var(--tok-atom)' },
  { tag: [t.typeName, t.className, t.namespace], color: 'var(--tok-key)' },
  { tag: [t.meta, t.annotation], color: 'var(--tok-number)' },
]);

/**
 * Editor chrome. Defined through EditorView.theme (not globals.css) so it is scoped with the same
 * specificity as CodeMirror's injected base theme and reliably overrides it. Colours are CSS
 * variables, so light/dark switching needs no reconfiguration.
 */
const theme = EditorView.theme({
  '&': { backgroundColor: 'var(--surface)', color: 'var(--text)', fontSize: '13.5px', height: '100%' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.65', overflow: 'auto' },
  '.cm-content': { caretColor: 'var(--brand)', padding: '8px 0' },
  '.cm-gutters': { backgroundColor: 'var(--surface-2)', color: 'var(--text-3)', borderRight: '1px solid var(--border)' },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 8px 0 12px' },
  '.cm-foldGutter .cm-gutterElement': { padding: '0 4px', cursor: 'pointer', color: 'var(--text-3)' },
  '.cm-activeLine': { backgroundColor: 'color-mix(in srgb, var(--surface-2) 70%, transparent)' },
  '.cm-activeLineGutter': { backgroundColor: 'var(--surface-3)', color: 'var(--text)' },
  '.cm-line.cm-error-line': { backgroundColor: 'var(--err-line)' },
  '.cm-cursor, .cm-dropCursor': { borderLeft: '2px solid var(--brand)' },
  '.cm-selectionBackground': { backgroundColor: 'var(--brand-soft)' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-content ::selection': {
    backgroundColor: 'color-mix(in srgb, var(--brand) 24%, transparent)',
  },
  '&.cm-focused .cm-matchingBracket': { color: 'var(--brand)', backgroundColor: 'var(--brand-soft)', fontWeight: '700' },
  '&.cm-focused .cm-nonmatchingBracket': { color: 'var(--err)', backgroundColor: 'var(--err-soft)' },
  '.cm-placeholder': { color: 'var(--text-3)' },
  '.cm-foldPlaceholder': {
    backgroundColor: 'var(--brand-soft)', border: 'none', color: 'var(--brand)',
    borderRadius: '4px', padding: '0 4px', fontFamily: 'var(--font)',
  },
});

/** Highlights the line containing a document position (or clears it with null). */
export const setErrorPos = StateEffect.define<number | null>();

const errorLine = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes);
    for (const e of tr.effects) {
      if (!e.is(setErrorPos)) continue;
      if (e.value == null) {
        deco = Decoration.none;
      } else {
        const pos = Math.min(Math.max(e.value, 0), tr.state.doc.length);
        deco = Decoration.set([Decoration.line({ class: 'cm-error-line' }).range(tr.state.doc.lineAt(pos).from)]);
      }
    }
    return deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

const DEFAULT_PLACEHOLDER = 'Paste or type JSON here, drop a .json file, or click “Sample”…';

export type EditorOptions = {
  onChange?: () => void;
  language?: EditorLanguage;
  readOnly?: boolean;
  placeholder?: string;
  label?: string;
  /** Soft-wrap long lines (default: on, except for plain text). */
  wrap?: boolean;
};

export function createEditor(parent: HTMLElement, opts: EditorOptions | (() => void) = {}): EditorView {
  const o: EditorOptions = typeof opts === 'function' ? { onChange: opts } : opts;
  const language = o.language ?? 'json';

  const ext: Extension[] = [
    lineNumbers(),
    foldGutter({ openText: '▾', closedText: '▸' }),
    highlightActiveLineGutter(),
    drawSelection(),
    indentUnit.of('  '),
    bracketMatching(),
    syntaxHighlighting(highlight),
    theme,
    errorLine,
    EditorView.contentAttributes.of({ 'aria-label': o.label ?? 'JSON input', spellcheck: 'false' }),
  ];
  // Plain-text data (CSV) and source code must not wrap, or a wrapped line looks like an extra row.
  if (o.wrap ?? ['json', 'xml', 'yaml', 'markdown'].includes(language)) ext.push(EditorView.lineWrapping);
  // JSON (the common case) is configured synchronously; other grammars arrive a moment later.
  const lang = new Compartment();
  ext.push(lang.of(language === 'json' ? json() : []));

  if (o.readOnly) {
    ext.push(EditorState.readOnly.of(true), keymap.of([...defaultKeymap, ...foldKeymap]));
  } else {
    ext.push(
      highlightActiveLine(),
      history(),
      indentOnInput(),
      ...(['json', 'xml', 'yaml'].includes(language) ? [closeBrackets()] : []),
      keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, ...foldKeymap, indentWithTab]),
    );
  }
  if (o.placeholder !== '') ext.push(placeholderExt(o.placeholder ?? DEFAULT_PLACEHOLDER));
  if (o.onChange) {
    const cb = o.onChange;
    ext.push(EditorView.updateListener.of((u) => { if (u.docChanged) cb(); }));
  }

  const view = new EditorView({ parent, state: EditorState.create({ doc: '', extensions: ext }) });
  if (language !== 'json' && language !== 'text') {
    loadLanguage(language).then((support) => {
      // The view may have been destroyed while the grammar was loading.
      if (view.dom.isConnected) view.dispatch({ effects: lang.reconfigure(support) });
    }, () => { /* highlighting is optional */ });
  }
  return view;
}

/** Replace the whole document as its own undo step (Ctrl+Z reverts exactly this action). */
export function replaceDoc(view: EditorView, text: string) {
  view.dispatch({
    changes: { from: 0, to: view.state.doc.length, insert: text },
    annotations: isolateHistory.of('full'),
  });
}

export function jumpTo(view: EditorView, pos: number) {
  const p = Math.min(pos, view.state.doc.length);
  view.dispatch({ selection: { anchor: p }, effects: EditorView.scrollIntoView(p, { y: 'center' }) });
  view.focus();
}

/** "Line 3, column 7" for a document position. */
export function lineCol(view: EditorView, pos: number): string {
  const doc = view.state.doc;
  const line = doc.lineAt(Math.min(pos, doc.length));
  return `Line ${line.number}, column ${pos - line.from + 1}`;
}
