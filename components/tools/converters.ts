/* Converter definitions (input editor → output editor). Kept client-side because they contain functions.
 * Every engine is imported lazily inside run(), so a page only downloads the code for its own tool. */
import type { EditorLanguage } from '@/components/json-tool/editor';
import { analyse, plural } from '@/components/json-tool/analyse';
import { stringify, type JsonValue } from '@/lib/json';

export type OptionDef =
  | { id: string; label: string; type: 'select'; choices: [value: string, label: string][]; default: string }
  | { id: string; label: string; type: 'checkbox'; default: boolean }
  | { id: string; label: string; type: 'text'; default: string; placeholder?: string; wide?: boolean };

export type OptionValues = Record<string, string | boolean>;

/** An error with an optional position in the input (for "Line x, column y" + highlighting). */
export class ToolError extends Error {
  constructor(message: string, public pos: number | null = null) { super(message); }
}

export type ConverterResult = { output: string; summary: string };

export type ConverterDef = {
  input: { label: string; language: EditorLanguage; accept: string; placeholder: string; sample: string };
  output: { label: string; language: EditorLanguage; fileName: string | ((o: OptionValues) => string); mime: string };
  options: OptionDef[];
  reverse?: { href: string; label: string };
  run(input: string, o: OptionValues): ConverterResult | Promise<ConverterResult>;
};

export const INDENT_OPTION: OptionDef = {
  id: 'indent', label: 'Indent', type: 'select', default: '2',
  choices: [['2', '2 spaces'], ['4', '4 spaces'], ['tab', 'Tabs'], ['0', 'Minified']],
};
export const indentOf = (v: string | boolean) => (v === 'tab' ? '\t' : Number(v));

/** Parse JSON input or throw a ToolError pointing at the problem. */
export function parseJsonInput(text: string): JsonValue {
  const r = analyse(text);
  if (r.kind === 'invalid') throw new ToolError(r.message, r.pos);
  if (r.kind === 'empty') throw new ToolError('Input is empty');
  return r.value;
}

/** Run an engine, turning plain errors into ToolErrors (keeping a position when the engine provides one). */
async function guard<T>(fn: () => T | Promise<T>): Promise<T> {
  try { return await fn(); } catch (e) {
    if (e instanceof ToolError) throw e;
    const pos = typeof (e as { pos?: unknown }).pos === 'number' ? (e as { pos: number }).pos : null;
    throw new ToolError((e as Error).message, pos);
  }
}

const notEmpty = (input: string) => { if (!input.trim()) throw new ToolError('Input is empty'); };

/* ---------- Samples ---------- */

const SAMPLE_USERS = JSON.stringify([
  { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', active: true, address: { city: 'London', country: 'UK' }, tags: ['math', 'poetry'] },
  { id: 2, name: 'Grace Hopper', email: 'grace@example.com', active: false, address: { city: 'Arlington', country: 'US' }, tags: ['navy'] },
  { id: 3, name: 'Alan Turing', email: 'alan@example.com', active: true, address: { city: 'Wilmslow', country: 'UK' }, tags: [] },
], null, 2);

const SAMPLE_ORDER = JSON.stringify({
  orderId: 'A-1042',
  customer: { id: 7, name: 'Ada Lovelace', email: 'ada@example.com', vip: true },
  items: [
    { sku: 'BK-101', title: 'Notes on the Analytical Engine', price: 24.5, quantity: 1 },
    { sku: 'PN-7', title: 'Fountain pen', price: 12, quantity: 2, giftWrap: true },
  ],
  shipping_address: { line1: '12 St James’s Square', city: 'London', postcode: 'SW1Y 4LB' },
  placedAt: '2026-11-21T10:15:00Z',
  notes: null,
}, null, 2);

const SAMPLE_CSV = `id,name,email,age,active,notes
1,Ada Lovelace,ada@example.com,36,true,"Wrote the first algorithm, 1843"
2,Grace Hopper,grace@example.com,85,false,"Coined ""debugging"""
3,Alan Turing,alan@example.com,41,true,
4,Zip Code Test,zip@example.com,30,true,02134`;

const SAMPLE_CATALOG = JSON.stringify({
  '@version': '1.0',
  book: [
    { '@id': 'bk101', title: 'XML Developer’s Guide', author: 'Gambardella, Matthew', price: { '@currency': 'USD', '#text': 44.95 }, tags: ['xml', 'reference'] },
    { '@id': 'bk102', title: 'Midnight Rain', author: 'Ralls, Kim', price: { '@currency': 'USD', '#text': 5.95 }, available: false },
  ],
}, null, 2);

const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<catalog version="1.0">
  <book id="bk101">
    <title>XML Developer's Guide</title>
    <author>Gambardella, Matthew</author>
    <price currency="USD">44.95</price>
    <tags>xml</tags>
    <tags>reference</tags>
  </book>
  <book id="bk102">
    <title>Midnight Rain</title>
    <author>Ralls, Kim</author>
    <price currency="USD">5.95</price>
    <available>false</available>
    <!-- comments are ignored -->
    <description><![CDATA[A former architect <battles> corporate zombies.]]></description>
  </book>
</catalog>`;

const SAMPLE_YAML = `# Service configuration
service:
  name: checkout
  replicas: 3
  ports:
    - 8080
    - 8443
  env:
    LOG_LEVEL: info
    FEATURE_FLAGS: "beta,dark-mode"
database:
  host: db.internal
  pool: { min: 2, max: 10 }
  ssl: true
`;

const SAMPLE_BROKEN = `Sure! Here's the data you asked for:
\`\`\`json
{
  name: 'Ada Lovelace',
  "born": 1815,
  "active": True,
  'languages': ['English', 'French',],   // trailing comma
  "notes": "Wrote the first algorithm"
  "id": 12345678901234567890
\`\`\``;

const SAMPLE_JSONC = `{
  // Editor settings (JSONC allows comments)
  "editor.fontSize": 14,
  "editor.tabSize": 2, /* spaces */
  "files.exclude": {
    "**/.git": true,
    "**/node_modules": true, // trailing commas are fine in JSONC
  },
}`;

const SAMPLE_SQL = `CREATE TABLE users (id INT PRIMARY KEY, name TEXT, email TEXT, is_active BOOLEAN, created_at TIMESTAMP);

INSERT INTO users (id, name, email, is_active, created_at) VALUES
  (1, 'Ada Lovelace', 'ada@example.com', TRUE, '2026-01-15 09:30:00'),
  (2, 'Grace O''Hopper', 'grace@example.com', FALSE, '2026-02-01 14:00:00'),
  (3, 'Alan Turing', NULL, TRUE, '2026-03-10 08:15:00');`;

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSBMb3ZlbGFjZSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc2MzcxNjQwMCwiZXhwIjoxOTIxNDgyODAwfQ.cjc3-n0ZKe0ELUlcuixiCBb5w9W9nW0pzS0P6gkVFT0';

const SAMPLE_TEXT = 'Line one\nShe said "hello" and left.\tTabbed\\path';

/* ---------- Shared option sets ---------- */

const DELIMITERS: [string, string][] = [[',', 'Comma'], [';', 'Semicolon'], ['\t', 'Tab'], ['|', 'Pipe']];
const DELIMITER_NAMES: Record<string, string> = { ',': 'comma', ';': 'semicolon', '\t': 'tab', '|': 'pipe' };
const KEEP_OR_INDENT: OptionDef = {
  id: 'indent', label: 'Output', type: 'select', default: 'keep',
  choices: [['keep', 'Keep my formatting'], ['2', '2 spaces'], ['4', '4 spaces'], ['0', 'Minified']],
};

/* ---------- Code generators ---------- */

export type CodeLangId = 'typescript' | 'python' | 'java' | 'csharp' | 'go' | 'kotlin' | 'swift' | 'rust' | 'php';

// Mirrors CODEGEN_VARIANTS in lib/convert/codegen.ts (kept here so pages don't load the engine just to render options).
const VARIANTS: Record<CodeLangId, [string, string][]> = {
  typescript: [['interface', 'Interfaces'], ['type', 'Type aliases']],
  python: [['dataclass', 'Dataclasses'], ['pydantic', 'Pydantic models'], ['typeddict', 'TypedDict']],
  java: [['class', 'Classes (Jackson)'], ['record', 'Records (Java 16+)'], ['lombok', 'Lombok @Data']],
  csharp: [['class', 'Classes'], ['record', 'Records']],
  go: [['struct', 'Structs']],
  kotlin: [['data-class', 'Data classes'], ['serializable', 'kotlinx.serialization']],
  swift: [['codable', 'Codable structs']],
  rust: [['serde', 'Serde structs']],
  php: [['class', 'PHP 8.1 classes']],
};
const EXT: Record<CodeLangId, string> = { typescript: 'ts', python: 'py', java: 'java', csharp: 'cs', go: 'go', kotlin: 'kt', swift: 'swift', rust: 'rs', php: 'php' };
const LANG_NAME: Record<CodeLangId, string> = { typescript: 'TypeScript', python: 'Python', java: 'Java', csharp: 'C#', go: 'Go', kotlin: 'Kotlin', swift: 'Swift', rust: 'Rust', php: 'PHP' };

function codegen(lang: CodeLangId): ConverterDef {
  return {
    input: { label: 'JSON', language: 'json', accept: '.json,application/json,text/plain', placeholder: 'Paste a JSON sample…', sample: SAMPLE_ORDER },
    output: {
      label: LANG_NAME[lang], language: lang, mime: 'text/plain',
      fileName: (o) => `${String(o.rootName || 'Root').replace(/[^\w]/g, '') || 'Root'}.${EXT[lang]}`,
    },
    options: [
      { id: 'rootName', label: 'Root name', type: 'text', default: 'Root', placeholder: 'Root' },
      ...(VARIANTS[lang].length > 1 ? [{ id: 'variant', label: 'Style', type: 'select' as const, default: VARIANTS[lang][0][0], choices: VARIANTS[lang] }] : []),
      { id: 'optionalNulls', label: 'Nullable = optional', type: 'checkbox', default: false },
    ],
    async run(input, o) {
      const value = parseJsonInput(input);
      const { generateCode } = await import('@/lib/convert/codegen');
      const output = await guard(() => generateCode(value, lang, {
        rootName: String(o.rootName || 'Root'),
        variant: String(o.variant ?? VARIANTS[lang][0][0]),
        optionalNulls: !!o.optionalNulls,
      }));
      return { output, summary: `${LANG_NAME[lang]} · ${plural(output.split('\n').length, 'line')}` };
    },
  };
}

/* ---------- Registry ---------- */

export type ConverterId =
  | 'json-to-csv' | 'csv-to-json' | 'json-to-xml' | 'xml-to-json' | 'json-to-yaml' | 'yaml-to-json'
  | 'json-to-sql' | 'sql-to-json' | 'json-to-markdown' | 'json-flatten'
  | 'json-repair' | 'jsonc-to-json' | 'json-error-analyzer'
  | 'json-escape' | 'json-unescape' | 'json-stringify' | 'json-base64' | 'jwt-decoder'
  | 'json-path' | 'json-search' | 'json-size-analyzer' | 'json-token-counter' | 'json-schema-generator'
  | `json-to-${CodeLangId}`;

const BASE: Record<Exclude<ConverterId, `json-to-${CodeLangId}`>, ConverterDef> = {
  'json-to-csv': {
    input: { label: 'JSON', language: 'json', accept: '.json,application/json,text/plain', placeholder: 'Paste a JSON array of objects…', sample: SAMPLE_USERS },
    output: { label: 'CSV', language: 'text', fileName: 'data.csv', mime: 'text/csv' },
    options: [
      { id: 'delimiter', label: 'Delimiter', type: 'select', default: ',', choices: DELIMITERS },
      { id: 'header', label: 'Header row', type: 'checkbox', default: true },
      { id: 'flatten', label: 'Flatten nested', type: 'checkbox', default: true },
    ],
    reverse: { href: '/csv-to-json', label: 'CSV to JSON' },
    async run(input, o) {
      const value = parseJsonInput(input);
      const { jsonToCsv } = await import('@/lib/convert/csv');
      const r = await guard(() => jsonToCsv(value, { delimiter: o.delimiter as ',', header: !!o.header, flatten: !!o.flatten }));
      return { output: r.output, summary: `${plural(r.rows, 'row')} × ${plural(r.columns, 'column')}` };
    },
  },

  'csv-to-json': {
    input: { label: 'CSV', language: 'text', accept: '.csv,.tsv,.txt,text/csv,text/plain', placeholder: 'Paste CSV here, with column names in the first row…', sample: SAMPLE_CSV },
    output: { label: 'JSON', language: 'json', fileName: 'data.json', mime: 'application/json' },
    options: [
      { id: 'delimiter', label: 'Delimiter', type: 'select', default: 'auto', choices: [['auto', 'Auto-detect'], ...DELIMITERS] },
      { id: 'header', label: 'First row is header', type: 'checkbox', default: true },
      { id: 'inferTypes', label: 'Detect numbers & booleans', type: 'checkbox', default: true },
      INDENT_OPTION,
    ],
    reverse: { href: '/json-to-csv', label: 'JSON to CSV' },
    async run(input, o) {
      notEmpty(input);
      const { csvToJson } = await import('@/lib/convert/csv');
      const r = await guard(() => csvToJson(input, { delimiter: o.delimiter as ',' | 'auto', header: !!o.header, inferTypes: !!o.inferTypes }));
      const how = o.delimiter === 'auto' ? ` · detected ${DELIMITER_NAMES[r.delimiter]}` : '';
      return { output: stringify(r.value, indentOf(o.indent)), summary: `${plural(r.rows, 'record')}${how}` };
    },
  },

  'json-to-xml': {
    input: { label: 'JSON', language: 'json', accept: '.json,application/json,text/plain', placeholder: 'Paste JSON here…', sample: SAMPLE_CATALOG },
    output: { label: 'XML', language: 'xml', fileName: 'data.xml', mime: 'application/xml' },
    options: [
      { id: 'root', label: 'Root element', type: 'text', default: 'root', placeholder: 'root' },
      { ...INDENT_OPTION, choices: [['2', '2 spaces'], ['4', '4 spaces'], ['tab', 'Tabs'], ['0', 'Single line']] },
      { id: 'declaration', label: 'XML declaration', type: 'checkbox', default: true },
    ],
    reverse: { href: '/xml-to-json', label: 'XML to JSON' },
    async run(input, o) {
      const value = parseJsonInput(input);
      const { jsonToXml } = await import('@/lib/convert/xml');
      const r = jsonToXml(value, { root: String(o.root), indent: indentOf(o.indent) as number | '\t', declaration: !!o.declaration });
      return { output: r.output, summary: plural(r.elements, 'element') };
    },
  },

  'xml-to-json': {
    input: { label: 'XML', language: 'xml', accept: '.xml,application/xml,text/xml,text/plain', placeholder: 'Paste XML here…', sample: SAMPLE_XML },
    output: { label: 'JSON', language: 'json', fileName: 'data.json', mime: 'application/json' },
    options: [
      { id: 'attributes', label: 'Keep attributes', type: 'checkbox', default: true },
      { id: 'inferTypes', label: 'Detect numbers & booleans', type: 'checkbox', default: true },
      { id: 'alwaysArray', label: 'Always use arrays', type: 'checkbox', default: false },
      INDENT_OPTION,
    ],
    reverse: { href: '/json-to-xml', label: 'JSON to XML' },
    async run(input, o) {
      notEmpty(input);
      const { xmlToJson } = await import('@/lib/convert/xml');
      const r = await guard(() => xmlToJson(input, { attributes: !!o.attributes, inferTypes: !!o.inferTypes, alwaysArray: !!o.alwaysArray }));
      return { output: stringify(r.value, indentOf(o.indent)), summary: plural(r.elements, 'element') };
    },
  },

  'json-to-yaml': {
    input: { label: 'JSON', language: 'json', accept: '.json,application/json,text/plain', placeholder: 'Paste JSON here…', sample: SAMPLE_ORDER },
    output: { label: 'YAML', language: 'yaml', fileName: 'data.yaml', mime: 'application/yaml' },
    options: [
      { id: 'indent', label: 'Indent', type: 'select', default: '2', choices: [['2', '2 spaces'], ['4', '4 spaces']] },
      { id: 'quoteStrings', label: 'Quote all strings', type: 'checkbox', default: false },
    ],
    reverse: { href: '/yaml-to-json', label: 'YAML to JSON' },
    async run(input, o) {
      const value = parseJsonInput(input);
      const { jsonToYaml } = await import('@/lib/convert/yaml');
      const output = jsonToYaml(value, { indent: Number(o.indent), quoteStrings: !!o.quoteStrings });
      return { output, summary: plural(output.split('\n').filter(Boolean).length, 'line') };
    },
  },

  'yaml-to-json': {
    input: { label: 'YAML', language: 'yaml', accept: '.yaml,.yml,text/yaml,application/yaml,text/plain', placeholder: 'Paste YAML here…', sample: SAMPLE_YAML },
    output: { label: 'JSON', language: 'json', fileName: 'data.json', mime: 'application/json' },
    options: [INDENT_OPTION],
    reverse: { href: '/json-to-yaml', label: 'JSON to YAML' },
    async run(input, o) {
      notEmpty(input);
      const { yamlToJson } = await import('@/lib/convert/yaml');
      const r = await guard(() => yamlToJson(input));
      return { output: stringify(r.value, indentOf(o.indent)), summary: r.documents > 1 ? `${r.documents} documents → array` : 'Converted' };
    },
  },

  'json-to-sql': {
    input: { label: 'JSON', language: 'json', accept: '.json,application/json,text/plain', placeholder: 'Paste a JSON array of objects (one per row)…', sample: SAMPLE_USERS },
    output: { label: 'SQL', language: 'sql', fileName: (o) => `${String(o.table || 'data').replace(/[^\w]/g, '_')}.sql`, mime: 'application/sql' },
    options: [
      { id: 'table', label: 'Table', type: 'text', default: 'users', placeholder: 'table_name' },
      { id: 'dialect', label: 'Dialect', type: 'select', default: 'postgres', choices: [['postgres', 'PostgreSQL'], ['mysql', 'MySQL'], ['sqlite', 'SQLite'], ['sqlserver', 'SQL Server']] },
      { id: 'create', label: 'CREATE TABLE', type: 'checkbox', default: true },
      { id: 'flatten', label: 'Flatten nested', type: 'checkbox', default: false },
      { id: 'batch', label: 'Rows per INSERT', type: 'select', default: '100', choices: [['1', '1'], ['100', '100'], ['1000', '1,000']] },
    ],
    reverse: { href: '/sql-to-json', label: 'SQL to JSON' },
    async run(input, o) {
      const value = parseJsonInput(input);
      const { jsonToSql } = await import('@/lib/convert/sql');
      const r = await guard(() => jsonToSql(value, { table: String(o.table), dialect: o.dialect as 'postgres', create: !!o.create, flatten: !!o.flatten, batch: Number(o.batch) }));
      return { output: r.output, summary: `${plural(r.rows, 'row')} × ${plural(r.columns, 'column')}` };
    },
  },

  'sql-to-json': {
    input: { label: 'SQL', language: 'sql', accept: '.sql,application/sql,text/plain', placeholder: 'Paste INSERT INTO … VALUES statements (a SQL dump works)…', sample: SAMPLE_SQL },
    output: { label: 'JSON', language: 'json', fileName: 'data.json', mime: 'application/json' },
    options: [
      { id: 'inferBooleans', label: '0/1 → booleans for is_/has_ columns', type: 'checkbox', default: false },
      INDENT_OPTION,
    ],
    reverse: { href: '/json-to-sql', label: 'JSON to SQL' },
    async run(input, o) {
      notEmpty(input);
      const { sqlToJson } = await import('@/lib/convert/sql');
      const r = await guard(() => sqlToJson(input, { inferBooleans: !!o.inferBooleans }));
      return { output: stringify(r.value, indentOf(o.indent)), summary: `${plural(r.rows, 'row')}${r.tables > 1 ? ` from ${r.tables} tables` : ''}` };
    },
  },

  'json-to-markdown': {
    input: { label: 'JSON', language: 'json', accept: '.json,application/json,text/plain', placeholder: 'Paste a JSON array or object…', sample: SAMPLE_USERS },
    output: { label: 'Markdown', language: 'markdown', fileName: 'table.md', mime: 'text/markdown' },
    options: [
      { id: 'flatten', label: 'Flatten nested', type: 'checkbox', default: true },
      { id: 'align', label: 'Align', type: 'select', default: 'left', choices: [['left', 'Left'], ['center', 'Center'], ['right', 'Right']] },
    ],
    async run(input, o) {
      const value = parseJsonInput(input);
      const { jsonToMarkdown } = await import('@/lib/convert/markdown');
      const r = await guard(() => jsonToMarkdown(value, { flatten: !!o.flatten, align: o.align as 'left' }));
      return { output: r.output, summary: `${plural(r.rows, 'row')} × ${plural(r.columns, 'column')}` };
    },
  },

  'json-flatten': {
    input: { label: 'JSON', language: 'json', accept: '.json,application/json,text/plain', placeholder: 'Paste nested JSON (or a flat object to unflatten)…', sample: SAMPLE_ORDER },
    output: { label: 'Result', language: 'json', fileName: 'flat.json', mime: 'application/json' },
    options: [
      { id: 'mode', label: 'Mode', type: 'select', default: 'flatten', choices: [['flatten', 'Flatten'], ['unflatten', 'Unflatten']] },
      { id: 'separator', label: 'Separator', type: 'select', default: '.', choices: [['.', 'Dot (a.b)'], ['_', 'Underscore (a_b)'], ['/', 'Slash (a/b)'], ['__', 'Double underscore']] },
      { id: 'brackets', label: 'Array index as [0]', type: 'checkbox', default: false },
      INDENT_OPTION,
    ],
    async run(input, o) {
      const value = parseJsonInput(input);
      const { flattenJson, unflattenJson } = await import('@/lib/convert/flatten');
      if (o.mode === 'unflatten') {
        const r = await guard(() => unflattenJson(value, { separator: String(o.separator) }));
        return { output: stringify(r, indentOf(o.indent)), summary: 'Unflattened' };
      }
      const r = await guard(() => flattenJson(value, { separator: String(o.separator), brackets: !!o.brackets }));
      return { output: stringify(r, indentOf(o.indent)), summary: plural(Object.keys(r).length, 'key') };
    },
  },

  'json-repair': {
    input: { label: 'Broken JSON', language: 'json', accept: '.json,.txt,application/json,text/plain', placeholder: 'Paste broken JSON: LLM output, JS objects, Python dicts, truncated data…', sample: SAMPLE_BROKEN },
    output: { label: 'Repaired JSON', language: 'json', fileName: 'repaired.json', mime: 'application/json' },
    options: [KEEP_OR_INDENT],
    async run(input, o) {
      notEmpty(input);
      const { repairJson } = await import('@/lib/convert/repair');
      const r = await guard(() => repairJson(input));
      const output = o.indent === 'keep' ? r.output : stringify(parseJsonInput(r.output), indentOf(o.indent));
      if (!r.changed) return { output, summary: 'Already valid, nothing to repair' };
      const list = r.fixes.slice(0, 4).map((f) => f.message).join(' · ');
      return { output, summary: `${plural(r.fixes.length, 'fix')}: ${list}${r.fixes.length > 4 ? ' …' : ''}` };
    },
  },

  'jsonc-to-json': {
    input: { label: 'JSONC / JSON5', language: 'json', accept: '.jsonc,.json5,.json,text/plain', placeholder: 'Paste JSON with comments (tsconfig.json, VS Code settings) or JSON5…', sample: SAMPLE_JSONC },
    output: { label: 'JSON', language: 'json', fileName: 'data.json', mime: 'application/json' },
    options: [
      { id: 'json5', label: 'Allow JSON5 syntax', type: 'checkbox', default: true },
      KEEP_OR_INDENT,
    ],
    async run(input, o) {
      notEmpty(input);
      const { jsoncToJson } = await import('@/lib/convert/repair');
      const r = await guard(() => jsoncToJson(input, { json5: !!o.json5 }));
      const output = o.indent === 'keep' ? r.output : stringify(parseJsonInput(r.output), indentOf(o.indent));
      return { output, summary: r.changed ? plural(r.fixes.length, 'change') : 'Already plain JSON' };
    },
  },

  'json-error-analyzer': {
    input: { label: 'JSON', language: 'json', accept: '.json,.txt,application/json,text/plain', placeholder: 'Paste the JSON that fails to parse…', sample: SAMPLE_BROKEN },
    output: { label: 'Report', language: 'text', fileName: 'json-error-report.txt', mime: 'text/plain' },
    options: [],
    async run(input) {
      notEmpty(input);
      const { analyzeErrors } = await import('@/lib/convert/analyze');
      const r = await analyzeErrors(input);
      return { output: r.report, summary: r.summary };
    },
  },

  'json-escape': {
    input: { label: 'Text', language: 'text', accept: '.txt,.json,text/plain', placeholder: 'Paste text (or JSON) to escape for use inside a JSON string…', sample: SAMPLE_TEXT },
    output: { label: 'Escaped', language: 'text', fileName: 'escaped.txt', mime: 'text/plain' },
    options: [
      { id: 'wrapQuotes', label: 'Wrap in quotes', type: 'checkbox', default: false },
      { id: 'escapeUnicode', label: 'Escape non-ASCII (\\uXXXX)', type: 'checkbox', default: false },
    ],
    reverse: { href: '/json-unescape', label: 'Unescape' },
    async run(input, o) {
      const { escapeJsonString } = await import('@/lib/convert/encode');
      const output = escapeJsonString(input, { wrapQuotes: !!o.wrapQuotes, escapeUnicode: !!o.escapeUnicode });
      return { output, summary: `${plural(input.length, 'character')} → ${plural(output.length, 'character')}` };
    },
  },

  'json-unescape': {
    input: { label: 'Escaped string', language: 'text', accept: '.txt,.json,text/plain', placeholder: 'Paste an escaped string, e.g. {\\"name\\":\\"Ada\\"}…', sample: '"{\\"name\\":\\"Ada Lovelace\\",\\"note\\":\\"Line 1\\\\nLine 2\\"}"' },
    output: { label: 'Unescaped', language: 'json', fileName: 'unescaped.txt', mime: 'text/plain' },
    options: [
      { id: 'levels', label: 'Unescape', type: 'select', default: '5', choices: [['1', 'One level'], ['5', 'All levels']] },
      { id: 'format', label: 'Format if JSON', type: 'checkbox', default: true },
    ],
    reverse: { href: '/json-escape', label: 'Escape' },
    async run(input, o) {
      notEmpty(input);
      const { unescapeJsonString } = await import('@/lib/convert/encode');
      const r = await guard(() => unescapeJsonString(input, { levels: Number(o.levels) }));
      let output = r.output;
      let isJson = false;
      if (o.format) { const a = analyse(output); if (a.kind === 'valid') { output = stringify(a.value, 2); isJson = true; } }
      return { output, summary: `Unescaped ${plural(r.levels, 'level')}${isJson ? ' · result is valid JSON' : ''}` };
    },
  },

  'json-stringify': {
    input: { label: 'JSON', language: 'json', accept: '.json,application/json,text/plain', placeholder: 'Paste JSON to turn into a string literal…', sample: SAMPLE_USERS },
    output: { label: 'String', language: 'text', fileName: 'stringified.txt', mime: 'text/plain' },
    options: [{ id: 'minify', label: 'Minify first', type: 'checkbox', default: true }],
    reverse: { href: '/json-unescape', label: 'Unescape / parse' },
    async run(input, o) {
      parseJsonInput(input);
      const { stringifyJson } = await import('@/lib/convert/encode');
      const output = await guard(() => stringifyJson(input, { minify: !!o.minify, indent: 2 }));
      return { output, summary: plural(output.length, 'character') };
    },
  },

  'json-base64': {
    input: { label: 'Input', language: 'text', accept: '.json,.txt,text/plain', placeholder: 'Paste JSON or text to encode, or Base64 to decode…', sample: '{"user":"ada","roles":["admin"],"emoji":"🚀"}' },
    output: { label: 'Output', language: 'text', fileName: 'output.txt', mime: 'text/plain' },
    options: [
      { id: 'mode', label: 'Mode', type: 'select', default: 'encode', choices: [['encode', 'Encode'], ['decode', 'Decode']] },
      { id: 'urlSafe', label: 'URL-safe', type: 'checkbox', default: false },
      { id: 'lineBreaks', label: 'Wrap at 76 chars', type: 'checkbox', default: false },
    ],
    async run(input, o) {
      notEmpty(input);
      const { base64Decode, base64Encode } = await import('@/lib/convert/encode');
      if (o.mode === 'decode') {
        const text = await guard(() => base64Decode(input));
        const a = analyse(text);
        return a.kind === 'valid'
          ? { output: stringify(a.value, 2), summary: 'Decoded. The result is JSON (formatted)' }
          : { output: text, summary: `Decoded ${plural(text.length, 'character')}` };
      }
      const output = base64Encode(input, { urlSafe: !!o.urlSafe, lineBreaks: !!o.lineBreaks });
      return { output, summary: `Encoded ${plural(new TextEncoder().encode(input).length, 'byte')} → ${plural(output.length, 'character')}` };
    },
  },

  'jwt-decoder': {
    input: { label: 'JWT', language: 'text', accept: '.txt,text/plain', placeholder: 'Paste a JWT (eyJhbGciOi…). "Bearer " prefixes are fine…', sample: SAMPLE_JWT },
    output: { label: 'Decoded', language: 'json', fileName: 'jwt.json', mime: 'application/json' },
    options: [],
    async run(input) {
      notEmpty(input);
      const { decodeJwt } = await import('@/lib/convert/encode');
      const r = await guard(() => decodeJwt(input));
      return { output: stringify({ header: r.header, payload: r.payload }, 2), summary: r.notes.join(' · ') };
    },
  },

  'json-path': {
    input: { label: 'JSON', language: 'json', accept: '.json,application/json,text/plain', placeholder: 'Paste JSON to query…', sample: SAMPLE_ORDER },
    output: { label: 'Matches', language: 'json', fileName: 'matches.json', mime: 'application/json' },
    options: [
      { id: 'query', label: 'JSONPath', type: 'text', default: '$.items[?(@.price > 15)].title', placeholder: '$.store.book[*].author', wide: true },
      { id: 'show', label: 'Show', type: 'select', default: 'values', choices: [['values', 'Values'], ['paths', 'Paths'], ['both', 'Paths + values']] },
    ],
    async run(input, o) {
      const value = parseJsonInput(input);
      const { queryJsonPath } = await import('@/lib/convert/query');
      const matches = await guard(() => queryJsonPath(value, String(o.query)));
      const output =
        o.show === 'paths' ? stringify(matches.map((m) => m.path), 2)
          : o.show === 'both' ? stringify(matches.map((m) => ({ path: m.path, value: m.value })), 2)
          : stringify(matches.map((m) => m.value), 2);
      return { output, summary: matches.length ? plural(matches.length, 'match') : 'No matches' };
    },
  },

  'json-search': {
    input: { label: 'JSON', language: 'json', accept: '.json,application/json,text/plain', placeholder: 'Paste JSON to search…', sample: SAMPLE_ORDER },
    output: { label: 'Results', language: 'text', fileName: 'search-results.txt', mime: 'text/plain' },
    options: [
      { id: 'query', label: 'Find', type: 'text', default: 'ada', placeholder: 'text or /regex/', wide: true },
      { id: 'keys', label: 'Keys', type: 'checkbox', default: true },
      { id: 'values', label: 'Values', type: 'checkbox', default: true },
      { id: 'caseSensitive', label: 'Match case', type: 'checkbox', default: false },
      { id: 'regex', label: 'Regex', type: 'checkbox', default: false },
    ],
    async run(input, o) {
      const value = parseJsonInput(input);
      const { formatHits, searchJson } = await import('@/lib/convert/query');
      const r = await guard(() => searchJson(value, String(o.query), { keys: !!o.keys, values: !!o.values, caseSensitive: !!o.caseSensitive, regex: !!o.regex }));
      return {
        output: formatHits(r.hits, true),
        summary: !o.query ? 'Type something to search for' : r.hits.length ? `${plural(r.hits.length, 'match')}${r.truncated ? ' (first 1,000 shown)' : ''}` : 'No matches',
      };
    },
  },

  'json-size-analyzer': {
    input: { label: 'JSON', language: 'json', accept: '.json,application/json,text/plain', placeholder: 'Paste JSON to analyse its size and structure…', sample: SAMPLE_ORDER },
    output: { label: 'Report', language: 'text', fileName: 'size-report.txt', mime: 'text/plain' },
    options: [],
    async run(input) {
      const value = parseJsonInput(input);
      const { analyzeSize, formatSizeReport } = await import('@/lib/convert/size');
      const r = await analyzeSize(input, value);
      return { output: formatSizeReport(r), summary: `${(r.minified / 1024).toFixed(1)} KB minified · depth ${r.depth}` };
    },
  },

  'json-token-counter': {
    input: { label: 'JSON or text', language: 'json', accept: '.json,.txt,application/json,text/plain', placeholder: 'Paste the JSON (or prompt) you plan to send to an LLM…', sample: SAMPLE_ORDER },
    output: { label: 'Token counts', language: 'text', fileName: 'token-count.txt', mime: 'text/plain' },
    options: [{ id: 'minifyFirst', label: 'Minify JSON first', type: 'checkbox', default: false }],
    async run(input, o) {
      notEmpty(input);
      const { countTokens, formatTokenReport } = await import('@/lib/convert/tokens');
      const r = await countTokens(input, { minifyFirst: !!o.minifyFirst });
      return { output: formatTokenReport(r), summary: `${r.rows[0].tokens.toLocaleString()} tokens (GPT-4o)` };
    },
  },

  'json-schema-generator': {
    input: { label: 'JSON sample', language: 'json', accept: '.json,application/json,text/plain', placeholder: 'Paste a representative JSON sample…', sample: SAMPLE_ORDER },
    output: { label: 'JSON Schema', language: 'json', fileName: 'schema.json', mime: 'application/schema+json' },
    options: [
      { id: 'draft', label: 'Draft', type: 'select', default: '2020-12', choices: [['2020-12', '2020-12'], ['draft-07', 'Draft 07']] },
      { id: 'requireAll', label: 'Require every key (even optional ones)', type: 'checkbox', default: false },
      { id: 'additionalProperties', label: 'Allow extra fields', type: 'checkbox', default: true },
      { id: 'detectFormats', label: 'Detect formats', type: 'checkbox', default: true },
    ],
    reverse: { href: '/json-schema-validator', label: 'Validate against it' },
    async run(input, o) {
      const value = parseJsonInput(input);
      const { generateSchema } = await import('@/lib/convert/schema-gen');
      const schema = await guard(() => generateSchema(value, {
        draft: o.draft as '2020-12', requireAll: !!o.requireAll, additionalProperties: !!o.additionalProperties, detectFormats: !!o.detectFormats,
      }));
      return { output: stringify(schema, 2), summary: `JSON Schema (${o.draft})` };
    },
  },
};

export const CODE_LANGS = Object.keys(VARIANTS) as CodeLangId[];

export const CONVERTERS: Record<ConverterId, ConverterDef> = {
  ...BASE,
  ...(Object.fromEntries(CODE_LANGS.map((l) => [`json-to-${l}`, codegen(l)])) as Record<`json-to-${CodeLangId}`, ConverterDef>),
};
