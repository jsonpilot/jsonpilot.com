/* JSON ⇄ XML.
 * Conventions (same in both directions):
 *   - keys starting with "@" are attributes:   {"book": {"@id": "1"}}      ⇄ <book id="1"/>
 *   - "#text" holds text next to attributes:   {"b": {"@x":"1","#text":"hi"}} ⇄ <b x="1">hi</b>
 *   - arrays become repeated elements:         {"tag": ["a","b"]}          ⇄ <tag>a</tag><tag>b</tag>
 */
import { isContainer, type JsonObject, type JsonValue } from '@/lib/json';
import { inferScalar } from './infer';

const escapeText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeAttr = (s: string) => escapeText(s).replace(/"/g, '&quot;');

/** Turn any JSON key into a valid XML element name. */
export function toTagName(key: string): string {
  let name = key.trim().replace(/[^A-Za-z0-9_.:-]/g, '_');
  if (!name) name = '_';
  if (!/^[A-Za-z_]/.test(name) || /^xml/i.test(name)) name = '_' + name;
  return name;
}

const scalar = (v: JsonValue) => (v === null ? '' : String(v));

export function jsonToXml(value: JsonValue, opts: { root: string; indent: number | '\t' | 0; declaration: boolean }) {
  const unit = opts.indent === 0 ? '' : typeof opts.indent === 'number' ? ' '.repeat(opts.indent) : opts.indent;
  const nl = unit ? '\n' : '';
  let elements = 0;

  function element(name: string, v: JsonValue, depth: number): string {
    elements++;
    const pad = unit.repeat(depth);
    const tag = toTagName(name);

    if (!isContainer(v)) {
      return v === null ? `${pad}<${tag}/>` : `${pad}<${tag}>${escapeText(scalar(v))}</${tag}>`;
    }
    if (Array.isArray(v)) {
      // Array directly inside an array → <item> wrappers.
      return v.map((item) => element('item', item, depth)).join(nl) || `${pad}<${tag}/>`;
    }

    let attrs = '';
    let text: string | null = null;
    const children: string[] = [];
    for (const [k, child] of Object.entries(v)) {
      if (k.startsWith('@') && !isContainer(child)) {
        attrs += ` ${toTagName(k.slice(1))}="${escapeAttr(scalar(child))}"`;
      } else if (k === '#text' && !isContainer(child)) {
        text = escapeText(scalar(child));
      } else if (Array.isArray(child)) {
        for (const item of child) children.push(element(k, item, depth + 1));
      } else {
        children.push(element(k, child, depth + 1));
      }
    }
    if (!children.length && text === null) return `${pad}<${tag}${attrs}/>`;
    if (!children.length) return `${pad}<${tag}${attrs}>${text}</${tag}>`;
    const inner = (text !== null ? [unit.repeat(depth + 1) + text] : []).concat(children).join(nl);
    return `${pad}<${tag}${attrs}>${nl}${inner}${nl}${pad}</${tag}>`;
  }

  const rootName = opts.root.trim() || 'root';
  const body = Array.isArray(value)
    ? element(rootName, { item: value }, 0)
    : element(rootName, value, 0);
  const decl = opts.declaration ? `<?xml version="1.0" encoding="UTF-8"?>${nl || '\n'}` : '';
  return { output: decl + body, elements };
}

const inferType = (s: string): JsonValue => inferScalar(s);

/** Browser-only (uses DOMParser). */
export function xmlToJson(text: string, opts: { attributes: boolean; inferTypes: boolean; alwaysArray: boolean }) {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  const err = doc.getElementsByTagName('parsererror')[0];
  if (err) {
    // Chrome/Firefox put a human-readable message (with line/column) inside <parsererror>.
    const msg = (err.querySelector('div')?.textContent || err.textContent || 'Invalid XML').trim();
    throw new Error(msg.replace(/^This page contains the following errors:\s*/i, '').replace(/Below is a rendering.*$/is, '').trim());
  }

  let elements = 0;
  const val = (s: string): JsonValue => (opts.inferTypes ? inferType(s) : s);

  function convert(el: Element): JsonValue {
    elements++;
    const out: JsonObject = {};
    if (opts.attributes) for (const a of Array.from(el.attributes)) out[`@${a.name}`] = val(a.value);

    let text = '';
    const groups = new Map<string, JsonValue[]>();
    for (const node of Array.from(el.childNodes)) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const child = node as Element;
        const list = groups.get(child.nodeName) ?? [];
        list.push(convert(child));
        groups.set(child.nodeName, list);
      } else if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.CDATA_SECTION_NODE) {
        text += node.nodeValue ?? '';
      }
    }
    text = text.trim();

    for (const [name, list] of groups) out[name] = list.length === 1 && !opts.alwaysArray ? list[0] : list;

    const hasKeys = Object.keys(out).length > 0;
    if (!hasKeys) return text === '' ? null : val(text);
    if (text !== '') out['#text'] = val(text);
    return out;
  }

  const root = doc.documentElement;
  return { value: { [root.nodeName]: convert(root) } as JsonValue, elements };
}
