/* Single source of truth for every tool: menu entries, page copy, SEO and the sitemap.
 * A tool's id is also its URL slug (/json-validator). Which component renders it lives in
 * components/tools/ToolRenderer.tsx, so this file stays plain data that server code can import. */

export type ToolId =
  // Validate & format
  | 'json-validator' | 'json-formatter' | 'json-pretty-print' | 'json-minifier' | 'json-sort'
  | 'json-repair' | 'json-error-analyzer' | 'jsonc-to-json'
  // View & query
  | 'json-viewer' | 'json-table-viewer' | 'json-path' | 'json-search' | 'json-size-analyzer' | 'json-token-counter'
  // Convert
  | 'json-to-csv' | 'csv-to-json' | 'json-to-xml' | 'xml-to-json' | 'json-to-yaml' | 'yaml-to-json'
  | 'json-to-excel' | 'excel-to-json' | 'json-to-sql' | 'sql-to-json' | 'json-to-markdown' | 'json-flatten'
  // Code generators
  | 'json-to-typescript' | 'json-to-python' | 'json-to-java' | 'json-to-csharp' | 'json-to-go'
  | 'json-to-kotlin' | 'json-to-swift' | 'json-to-rust' | 'json-to-php'
  // Schema & compare
  | 'json-schema-validator' | 'json-schema-generator' | 'json-diff' | 'json-merge'
  // Encode & decode
  | 'json-escape' | 'json-unescape' | 'json-stringify' | 'json-base64' | 'jwt-decoder';

export const GROUPS = ['Validate & Format', 'View & Query', 'Convert', 'Code Generators', 'Schema & Compare', 'Encode & Decode'] as const;
export type ToolGroup = (typeof GROUPS)[number];

export type ToolPageCopy = {
  title: string;
  lead: string;
  metaTitle: string;
  metaDescription: string;
  howTo: string[];
  notes: { heading: string; text: string }[];
};

export type Tool = {
  id: ToolId;
  group: ToolGroup;
  /** Menu label and card title */
  label: string;
  /** One-line description for the menu and cards */
  desc: string;
  page: ToolPageCopy;
};

export const TOOLS: Tool[] = [
  /* ---------- Validate & Format ---------- */
  {
    id: 'json-validator', group: 'Validate & Format', label: 'JSON Validator', desc: 'Find and pinpoint syntax errors',
    page: {
      title: 'JSON Validator',
      lead: 'Check whether your JSON is valid as you type. Every error is pinpointed by line and column with a plain-English explanation.',
      metaTitle: 'JSON Validator – Find Errors by Line & Column',
      metaDescription: 'Validate JSON online as you type. Pinpoints syntax errors by line and column with clear fixes for trailing commas, quotes and more. Free and private.',
      howTo: [
        'Paste your JSON into the editor, upload a file, or drag one onto the editor.',
        'The status bar turns green for valid JSON, or shows the exact line, column and cause of the first error.',
        'Click “Go to error” to jump to the problem, fix it, and keep typing — validation updates live.',
      ],
      notes: [
        { heading: 'Clear error messages', text: 'Instead of cryptic parser output, you get explanations like “Trailing comma before } is not allowed” or “Property names must use double quotes”.' },
        { heading: 'Same result in every browser', text: 'Browsers report JSON errors differently (Safari gives no position at all). JSONPilot uses its own strict checker, so you get the same precise location everywhere.' },
        { heading: 'Strict JSON', text: 'Validation follows the JSON standard (RFC 8259): no comments, no trailing commas, no single quotes, and no undefined, NaN or Infinity.' },
      ],
    },
  },
  {
    id: 'json-formatter', group: 'Validate & Format', label: 'JSON Formatter', desc: 'Indent JSON with spaces or tabs',
    page: {
      title: 'JSON Formatter',
      lead: 'Beautify messy or minified JSON into clean, readable, consistently indented code — with 2 spaces, 4 spaces or tabs.',
      metaTitle: 'JSON Formatter & Beautifier Online',
      metaDescription: 'Format and beautify JSON online with 2-space, 4-space or tab indentation. Sort keys, fold sections and undo changes. Free, fast and private.',
      howTo: [
        'Paste minified or messy JSON into the editor, or upload a .json file.',
        'Pick an indent size and click “Format” (or press Ctrl + Shift + F).',
        'Copy the result or download it as a .json file. Ctrl + Z undoes the formatting.',
      ],
      notes: [
        { heading: 'Indentation', text: 'Choose 2 spaces, 4 spaces or tabs. Changing the setting re-formats valid JSON immediately, and your choice is remembered.' },
        { heading: 'Sort keys', text: '“Sort keys” orders every object’s keys alphabetically, at all levels — handy for stable diffs and reviews.' },
        { heading: 'Folding', text: 'Click the arrows in the gutter to fold objects and arrays you don’t need to see.' },
      ],
    },
  },
  {
    id: 'json-minifier', group: 'Validate & Format', label: 'JSON Minifier', desc: 'Shrink JSON by removing whitespace',
    page: {
      title: 'JSON Minifier',
      lead: 'Compress JSON by removing every unnecessary space and line break, for smaller payloads and faster transfers.',
      metaTitle: 'JSON Minifier – Compress JSON Online',
      metaDescription: 'Minify JSON online by stripping whitespace and line breaks. See the size before and after, then copy or download the result. Runs entirely in your browser.',
      howTo: [
        'Paste formatted JSON into the editor, or upload a .json file.',
        'Click “Minify” (or press Ctrl + Shift + M).',
        'Copy the compact JSON or download it. The status bar shows the new size.',
      ],
      notes: [
        { heading: 'Lossless', text: 'Minifying only removes whitespace outside of strings. The data is exactly the same — parse it and you get an identical value.' },
        { heading: 'Validated first', text: 'Invalid JSON is never minified. If there’s an error, you’re taken straight to it.' },
        { heading: 'When to minify', text: 'Use minified JSON for API payloads, config embedded in code, or storage. Keep formatted JSON for anything people will read or review.' },
      ],
    },
  },
  {
    id: 'json-viewer', group: 'View & Query', label: 'JSON Viewer', desc: 'Explore data as a collapsible tree',
    page: {
      title: 'JSON Viewer',
      lead: 'Explore large or deeply nested JSON as a collapsible tree. See the size of every object and array at a glance.',
      metaTitle: 'JSON Viewer – Explore JSON as a Tree',
      metaDescription: 'View JSON online as a collapsible tree. Expand only what you need, see item counts and open large files smoothly. Free and runs in your browser.',
      howTo: [
        'Paste JSON into the Code tab, upload a file, or drag one onto the viewer.',
        'Switch to the Tree tab to explore it. Click any object or array to expand or collapse it.',
        'Each node shows how many keys or items it contains, so you can find your way around quickly.',
      ],
      notes: [
        { heading: 'Large files', text: 'Children are only rendered when you open a node, and big arrays load in batches of 300, so even large documents stay responsive.' },
        { heading: 'Colour-coded values', text: 'Strings, numbers, booleans and null each have their own colour, in both light and dark mode.' },
        { heading: 'Edit and explore', text: 'Switch back to Code at any time to edit. The tree updates as soon as the JSON is valid again.' },
      ],
    },
  },

  {
    id: 'json-to-csv', group: 'Convert', label: 'JSON to CSV', desc: 'Turn JSON arrays into spreadsheet rows',
    page: {
      title: 'JSON to CSV Converter',
      lead: 'Turn an array of JSON objects into a CSV file you can open in Excel, Google Sheets or Numbers. Nested objects are flattened into columns.',
      metaTitle: 'JSON to CSV Converter Online',
      metaDescription: 'Convert JSON to CSV online. Nested objects become dot-notation columns, quotes and commas are escaped correctly. Free and runs in your browser.',
      howTo: [
        'Paste a JSON array of objects into the left editor, or upload a .json file.',
        'Choose a delimiter and whether to include a header row or flatten nested objects.',
        'Copy the CSV or download it as a .csv file.',
      ],
      notes: [
        { heading: 'Columns', text: 'Every key found in any object becomes a column, in the order it first appears. Missing values are left empty.' },
        { heading: 'Nested data', text: 'With “Flatten nested” on, {"address": {"city": "Paris"}} becomes a column named address.city, and array items become tags.0, tags.1… With it off, nested values are written as JSON text.' },
        { heading: 'Escaping', text: 'Values containing the delimiter, quotes or line breaks are quoted according to RFC 4180, so the file opens correctly in spreadsheet apps.' },
      ],
    },
  },
  {
    id: 'csv-to-json', group: 'Convert', label: 'CSV to JSON', desc: 'Turn spreadsheets into JSON',
    page: {
      title: 'CSV to JSON Converter',
      lead: 'Convert CSV exported from Excel, Google Sheets or a database into a clean JSON array. The delimiter is detected automatically.',
      metaTitle: 'CSV to JSON Converter Online',
      metaDescription: 'Convert CSV to JSON online. Auto-detects commas, semicolons, tabs and pipes, handles quoted fields and keeps ZIP codes as text. Free and private.',
      howTo: [
        'Paste CSV into the left editor, or upload a .csv / .tsv file.',
        'Keep “First row is header” on to get an array of objects, or turn it off to get an array of arrays.',
        'Copy the JSON or download it as a .json file.',
      ],
      notes: [
        { heading: 'Delimiters', text: 'Auto-detect checks commas, semicolons, tabs and pipes. Pick one manually if your data is ambiguous.' },
        { heading: 'Types', text: 'With “Detect numbers & booleans” on, 42 becomes a number and true becomes a boolean. Values like ZIP codes with leading zeros (02134) stay as text.' },
        { heading: 'Quoted fields', text: 'Fields wrapped in double quotes can contain commas, line breaks and escaped quotes ("").' },
      ],
    },
  },
  {
    id: 'json-to-xml', group: 'Convert', label: 'JSON to XML', desc: 'Convert JSON to well-formed XML',
    page: {
      title: 'JSON to XML Converter',
      lead: 'Convert JSON into well-formed XML. Keys become elements, arrays become repeated elements, and @-prefixed keys become attributes.',
      metaTitle: 'JSON to XML Converter Online',
      metaDescription: 'Convert JSON to XML online with attributes, repeated elements and safe escaping. Choose the root element and indentation. Runs entirely in your browser.',
      howTo: [
        'Paste JSON into the left editor, or upload a .json file.',
        'Set the root element name and indentation.',
        'Copy the XML or download it as an .xml file.',
      ],
      notes: [
        { heading: 'Attributes & text', text: 'Keys starting with @ become attributes, and a #text key sets the element’s text: {"price": {"@currency": "EUR", "#text": 9.5}} → <price currency="EUR">9.5</price>.' },
        { heading: 'Arrays', text: 'An array under a key becomes one element per item with that key as the tag name. Arrays nested directly in arrays use <item>.' },
        { heading: 'Element names', text: 'Characters that aren’t allowed in XML names are replaced with “_”, and names that start with a digit get a leading “_”.' },
      ],
    },
  },
  {
    id: 'xml-to-json', group: 'Convert', label: 'XML to JSON', desc: 'Parse XML into JSON',
    page: {
      title: 'XML to JSON Converter',
      lead: 'Parse XML documents, RSS feeds or SOAP responses into JSON. Repeated elements become arrays automatically.',
      metaTitle: 'XML to JSON Converter Online',
      metaDescription: 'Convert XML to JSON online. Keeps attributes, turns repeated elements into arrays and reports XML syntax errors. Runs entirely in your browser.',
      howTo: [
        'Paste XML into the left editor, or upload an .xml file.',
        'Choose whether to keep attributes and detect numbers and booleans.',
        'Copy the JSON or download it as a .json file.',
      ],
      notes: [
        { heading: 'Attributes', text: 'Attributes are kept as @-prefixed keys (id="1" → "@id": 1), and text next to child elements or attributes is stored under #text. This matches the JSON to XML converter, so you can round-trip.' },
        { heading: 'Arrays', text: 'Elements that appear more than once become arrays. Turn on “Always use arrays” for a consistent shape when some elements appear only once.' },
        { heading: 'Errors', text: 'If the XML isn’t well-formed, the parser’s message (with line and column) is shown instead of the output.' },
      ],
    },
  },
  /* ---------- Validate & Format (more) ---------- */
  {
    id: 'json-pretty-print', group: 'Validate & Format', label: 'JSON Pretty Print', desc: 'Make one-line JSON readable',
    page: {
      title: 'JSON Pretty Print',
      lead: 'Turn a single line of JSON from an API response, a log file or a database column into neatly indented, readable text.',
      metaTitle: 'JSON Pretty Print – Make JSON Readable',
      metaDescription: 'Pretty print JSON online. Turn a one-line API response or log entry into indented, highlighted JSON in one click — numbers stay exact. Free.',
      howTo: [
        'Paste the compact JSON — for example a response copied from your browser’s network tab.',
        'Click “Format”, or press Ctrl + Shift + F. Pick 2 spaces, 4 spaces or tabs.',
        'Fold sections you don’t need, then copy or download the readable version.',
      ],
      notes: [
        { heading: 'Nothing changes but whitespace', text: 'Pretty printing only adds line breaks and indentation. Large numbers like 12345678901234567890 and values like 1.10 are kept exactly as written.' },
        { heading: 'Log lines and escaped JSON', text: 'If your JSON is wrapped in quotes with \\" escapes (common in logs), use the JSON Unescape tool first, then pretty print the result.' },
        { heading: 'Pretty print vs. format', text: 'They are the same thing. This page opens the same editor as the JSON Formatter, so all of its options — indent size, sort keys, tree view — are here too.' },
      ],
    },
  },
  {
    id: 'json-sort', group: 'Validate & Format', label: 'Sort JSON Keys', desc: 'Order keys alphabetically',
    page: {
      title: 'Sort JSON Keys',
      lead: 'Sort every object’s keys alphabetically, at every level of nesting, so two versions of a document line up cleanly in a diff.',
      metaTitle: 'Sort JSON Keys Alphabetically',
      metaDescription: 'Sort JSON keys alphabetically at every level. Arrays keep their order and values are unchanged — ideal before diffs and reviews. Free and private.',
      howTo: [
        'Paste your JSON or upload a .json file.',
        'Click “Sort keys”. Every object, however deeply nested, is reordered A–Z.',
        'Copy or download the result. Ctrl + Z restores the original order.',
      ],
      notes: [
        { heading: 'Arrays keep their order', text: 'Only object keys are sorted. Array items stay where they are, because their position usually carries meaning.' },
        { heading: 'Stable diffs', text: 'Serializers often write keys in a different order each time. Sorting both versions first makes a text diff show only real changes — or use JSON Diff, which ignores key order entirely.' },
        { heading: 'Duplicate keys', text: 'If an object contains the same key twice, you’re warned before sorting, because only the last value can be kept.' },
      ],
    },
  },
  {
    id: 'json-repair', group: 'Validate & Format', label: 'JSON Repair', desc: 'Fix broken or AI-generated JSON',
    page: {
      title: 'JSON Repair',
      lead: 'Fix broken JSON automatically: unquoted keys, single quotes, trailing commas, comments, Python True/None, missing brackets and the code fences around ChatGPT replies.',
      metaTitle: 'JSON Repair – Fix Invalid & AI-Generated JSON',
      metaDescription: 'Fix broken JSON online: trailing commas, single quotes, unquoted keys, comments, Python literals and truncated LLM output. Every fix is listed.',
      howTo: [
        'Paste the broken JSON — a JavaScript object, a Python dict, a truncated response or an LLM reply.',
        'The repaired JSON appears on the right, and the status bar lists every fix that was made.',
        'Check the fixes, then copy or download valid JSON.',
      ],
      notes: [
        { heading: 'What gets fixed', text: 'Single or smart quotes, unquoted keys, trailing and missing commas, // and /* */ comments, True/False/None, NaN and undefined, unescaped line breaks in strings, and missing closing brackets.' },
        { heading: 'LLM output', text: 'Text around the JSON (“Sure! Here is…”) and ```json fences are removed, so you can paste a chatbot reply as-is.' },
        { heading: 'Nothing silent', text: 'Each change is reported with its position. Repair is a best guess — review the list before relying on the result for anything important.' },
      ],
    },
  },
  {
    id: 'json-error-analyzer', group: 'Validate & Format', label: 'JSON Error Analyzer', desc: 'Explain why JSON won’t parse',
    page: {
      title: 'JSON Error Analyzer',
      lead: 'Find out exactly why your JSON fails to parse: the error, the line it’s on, the likely cause and how to fix it — plus warnings about issues that parse fine but cause bugs later.',
      metaTitle: 'JSON Error Analyzer – Explain Parse Errors',
      metaDescription: 'Find out why JSON fails to parse: error position, likely cause and how to fix it, plus hidden problems like duplicate keys and unsafe big numbers.',
      howTo: [
        'Paste the JSON that your code or API rejects.',
        'Read the report: the first error with a code frame, an explanation and a suggested fix.',
        'Use JSON Repair to apply the suggested fixes automatically.',
      ],
      notes: [
        { heading: 'Beyond syntax', text: 'Valid JSON can still cause bugs. The report also flags duplicate keys, integers too large for JavaScript, a byte-order mark, and very deep nesting.' },
        { heading: 'Decoding “Unexpected token”', text: 'Messages like “Unexpected token } in JSON at position 312” are translated into the line and column, and the most common cause for that token.' },
        { heading: 'Repair preview', text: 'If the JSON can be repaired automatically, the report lists what the repair would change.' },
      ],
    },
  },
  {
    id: 'jsonc-to-json', group: 'Validate & Format', label: 'JSONC to JSON', desc: 'Strip comments and trailing commas',
    page: {
      title: 'JSONC & JSON5 to JSON',
      lead: 'Convert JSON with comments (tsconfig.json, VS Code settings, devcontainer.json) or JSON5 into strict JSON that any parser accepts.',
      metaTitle: 'JSONC to JSON – Remove Comments & Commas',
      metaDescription: 'Convert JSONC or JSON5 to standard JSON online. Removes comments and trailing commas and quotes keys, keeping your formatting. Free and private.',
      howTo: [
        'Paste a JSONC or JSON5 file, or upload it.',
        'Choose whether to keep your formatting or re-indent the output.',
        'Copy or download the strict JSON.',
      ],
      notes: [
        { heading: 'JSONC', text: 'JSON with Comments allows // and /* */ comments and trailing commas. Both are removed; everything else is left as you wrote it.' },
        { heading: 'JSON5', text: 'With “Allow JSON5 syntax” on, unquoted keys, single-quoted strings, hexadecimal numbers, numbers like .5, 5. and +1, and multi-line strings are converted too. Infinity and NaN have no JSON equivalent, so they become null and are listed as changes.' },
        { heading: 'Why convert?', text: 'JSON.parse, most APIs and many tools reject comments. Converting lets you reuse a commented config file anywhere strict JSON is required.' },
      ],
    },
  },

  /* ---------- View & Query ---------- */
  {
    id: 'json-table-viewer', group: 'View & Query', label: 'JSON Table Viewer', desc: 'See arrays as a sortable table',
    page: {
      title: 'JSON Table Viewer',
      lead: 'View an array of JSON objects as a sortable, filterable table — the quickest way to scan API results and spot missing or odd values.',
      metaTitle: 'JSON Table Viewer – See JSON as a Table',
      metaDescription: 'View JSON arrays as a sortable, filterable table online. Nested objects become columns and missing values stand out. Export to CSV. Free.',
      howTo: [
        'Paste a JSON array of objects, or JSON that contains one — the first array found is used.',
        'Click a column header to sort; type in the filter box to show only matching rows.',
        'Copy the table as CSV or switch to JSON to CSV for more export options.',
      ],
      notes: [
        { heading: 'Nested data', text: 'Nested objects are flattened into dot-notation columns (address.city). Arrays inside a row are shown as compact JSON.' },
        { heading: 'Missing values', text: 'Every key found in any object becomes a column. Cells for keys an object doesn’t have are shown as empty and dimmed, so gaps stand out.' },
        { heading: 'Large arrays', text: 'Rows are rendered in pages, so arrays with tens of thousands of items stay responsive.' },
      ],
    },
  },
  {
    id: 'json-path', group: 'View & Query', label: 'JSONPath Tester', desc: 'Query JSON with JSONPath',
    page: {
      title: 'JSONPath Tester',
      lead: 'Test JSONPath expressions against your data and see the matches instantly — with filters, wildcards, recursive descent and slices.',
      metaTitle: 'JSONPath Tester – Evaluate Queries Online',
      metaDescription: 'Test JSONPath expressions online with filters, wildcards, recursive descent and slices. See matching values and paths live. Free and private.',
      howTo: [
        'Paste your JSON on the left.',
        'Type a JSONPath expression in the toolbar, such as $.items[*].title or $..price.',
        'Matches update as you type. Show values, paths, or both.',
      ],
      notes: [
        { heading: 'Syntax', text: '$ is the root, .key or [\'key\'] selects a member, [*] all items, .. searches at any depth, [0:2] slices, and [?(@.price > 10)] filters.' },
        { heading: 'Safe filters', text: 'Filter expressions run in a sandboxed evaluator, not as JavaScript code, so pasting an expression from elsewhere can’t run anything unexpected.' },
        { heading: 'Exact numbers', text: 'Large integers in your data are matched and returned without being rounded.' },
      ],
    },
  },
  {
    id: 'json-search', group: 'View & Query', label: 'JSON Search', desc: 'Find keys and values by path',
    page: {
      title: 'JSON Search',
      lead: 'Search a JSON document for a key or value and get the full path to every match — useful for finding where a field lives in a large API response.',
      metaTitle: 'JSON Search – Find Keys & Values by Path',
      metaDescription: 'Search JSON keys and values online and get the JSONPath of every match. Case-sensitive and regex search supported. Runs entirely in your browser.',
      howTo: [
        'Paste the JSON to search.',
        'Type a word in “Find” and choose whether to look in keys, values or both.',
        'Each result shows its path (like $.customer.email) and the matching value.',
      ],
      notes: [
        { heading: 'Regular expressions', text: 'Turn on “Regex” to search with a pattern, for example ^user_\\d+$ or @example\\.com$.' },
        { heading: 'Paths you can reuse', text: 'Result paths use JSONPath notation, so you can paste them straight into the JSONPath Tester or your code.' },
        { heading: 'Large documents', text: 'The first 1,000 matches are listed. Narrow the search if you hit the limit.' },
      ],
    },
  },
  {
    id: 'json-size-analyzer', group: 'View & Query', label: 'JSON Size Analyzer', desc: 'See what makes JSON large',
    page: {
      title: 'JSON Size Analyzer',
      lead: 'Find out what makes a JSON payload large: total, minified and gzipped size, the biggest branches, the most repeated keys, and how deep it goes.',
      metaTitle: 'JSON Size Analyzer – See What Takes Space',
      metaDescription: 'Analyse JSON size online: raw, minified and gzip size, largest paths, repeated keys and depth. Find what to trim from API responses. Free.',
      howTo: [
        'Paste the JSON payload, or upload a file.',
        'Read the report: sizes first, then the largest paths and the keys that repeat most.',
        'Trim the biggest branches or shorten repeated keys, then paste again to compare.',
      ],
      notes: [
        { heading: 'Gzip size', text: 'Most APIs compress responses. The gzip figure is what actually travels over the network, measured with your browser’s own compressor.' },
        { heading: 'Repeated keys', text: 'In arrays of objects, key names are repeated in every item. The report shows how many bytes each key costs in total.' },
        { heading: 'Private', text: 'The analysis runs locally — useful for production payloads you can’t paste into an online service.' },
      ],
    },
  },
  {
    id: 'json-token-counter', group: 'View & Query', label: 'JSON Token Counter', desc: 'Count LLM tokens in JSON',
    page: {
      title: 'JSON Token Counter',
      lead: 'Count how many tokens your JSON or prompt uses before sending it to an LLM, and see how much minifying saves.',
      metaTitle: 'JSON Token Counter for GPT & Other LLMs',
      metaDescription: 'Count tokens in JSON or text for GPT-4o, GPT-4 and other LLMs. Compare formatted vs minified size and estimate costs. Runs entirely in your browser.',
      howTo: [
        'Paste the JSON or prompt you plan to send.',
        'Read the token counts for each tokenizer.',
        'Turn on “Minify JSON first” to see how many tokens whitespace is costing you.',
      ],
      notes: [
        { heading: 'Exact for OpenAI', text: 'Counts for GPT-4o (o200k_base) and GPT-4 / GPT-3.5 (cl100k_base) use the real tokenizers and are exact.' },
        { heading: 'Estimates for others', text: 'Claude, Gemini and Llama use their own tokenizers, which aren’t public in the same form. Their figure is an estimate and is labelled as one.' },
        { heading: 'Save tokens', text: 'Indentation and line breaks are tokens too. Minified JSON is often 20–40% smaller, and shorter key names help in large arrays.' },
      ],
    },
  },

  /* ---------- Convert ---------- */
  {
    id: 'json-to-yaml', group: 'Convert', label: 'JSON to YAML', desc: 'Convert JSON to readable YAML',
    page: {
      title: 'JSON to YAML Converter',
      lead: 'Convert JSON into clean YAML for Kubernetes manifests, GitHub Actions, Docker Compose and other config files.',
      metaTitle: 'JSON to YAML Converter Online',
      metaDescription: 'Convert JSON to YAML online. Clean block style, safe quoting of strings like “yes” and “08”, exact numbers and 2- or 4-space indent. Runs in your browser.',
      howTo: [
        'Paste JSON on the left, or upload a .json file.',
        'Choose the indent size and whether to quote every string.',
        'Copy the YAML or download it as a .yaml file.',
      ],
      notes: [
        { heading: 'Safe quoting', text: 'Strings that YAML would read as something else — yes, no, on, null, 08, 1e3 — are quoted automatically, so the YAML means exactly what the JSON did.' },
        { heading: 'Exact numbers', text: 'Large integers and decimals like 1.10 are written exactly as in your JSON.' },
        { heading: 'Round trip', text: 'Use YAML to JSON to convert back. Comments can’t be represented in JSON, so they are the only thing lost on the way back.' },
      ],
    },
  },
  {
    id: 'yaml-to-json', group: 'Convert', label: 'YAML to JSON', desc: 'Convert YAML config to JSON',
    page: {
      title: 'YAML to JSON Converter',
      lead: 'Convert YAML — Kubernetes, OpenAPI, CI configs — to JSON, with clear error messages when the YAML isn’t valid.',
      metaTitle: 'YAML to JSON Converter Online',
      metaDescription: 'Convert YAML to JSON online. Supports anchors, aliases and multi-document files, reports errors by line, and keeps big numbers exact. Runs in your browser.',
      howTo: [
        'Paste YAML on the left, or upload a .yaml / .yml file.',
        'The JSON appears instantly; errors are shown with their line and column.',
        'Copy the JSON or download it as a .json file.',
      ],
      notes: [
        { heading: 'Anchors and aliases', text: '&anchors, *aliases and << merge keys are expanded. A limit on alias expansion protects your browser from “billion laughs” files.' },
        { heading: 'Multiple documents', text: 'A file with several documents separated by --- becomes a JSON array with one item per document.' },
        { heading: 'YAML 1.2', text: 'Parsing follows YAML 1.2, so yes/no stay strings and only true/false are booleans — the same rules Kubernetes uses.' },
      ],
    },
  },
  {
    id: 'json-to-excel', group: 'Convert', label: 'JSON to Excel', desc: 'Download JSON as an .xlsx file',
    page: {
      title: 'JSON to Excel Converter',
      lead: 'Turn an array of JSON objects into a real Excel spreadsheet (.xlsx) with one row per object and one column per key.',
      metaTitle: 'JSON to Excel Converter – Download .xlsx',
      metaDescription: 'Convert JSON to Excel online and download an .xlsx file. Nested objects become columns, numbers stay numbers, and big IDs stay exact. Runs in your browser.',
      howTo: [
        'Paste a JSON array of objects, or upload a .json file.',
        'Check the preview, and choose whether to flatten nested objects into columns.',
        'Click “Download .xlsx” and open the file in Excel, Google Sheets or Numbers.',
      ],
      notes: [
        { heading: 'Real .xlsx', text: 'The file is a genuine Excel workbook, not a CSV renamed — numbers, booleans and text keep their types, and there are no encoding problems with accents or emoji.' },
        { heading: 'Big numbers', text: 'Excel can only store 15 significant digits. IDs longer than that are written as text so they aren’t silently rounded.' },
        { heading: 'Nested data', text: 'With “Flatten nested” on, address.city becomes its own column. Otherwise nested values are written as JSON text.' },
      ],
    },
  },
  {
    id: 'excel-to-json', group: 'Convert', label: 'Excel to JSON', desc: 'Convert .xlsx sheets to JSON',
    page: {
      title: 'Excel to JSON Converter',
      lead: 'Upload an Excel workbook (.xlsx) and convert any sheet to a JSON array — the first row becomes the keys.',
      metaTitle: 'Excel to JSON Converter – .xlsx to JSON',
      metaDescription: 'Convert Excel .xlsx files to JSON online. Pick a sheet, use the first row as keys, keep numbers, booleans and dates. Your file is never uploaded.',
      howTo: [
        'Choose an .xlsx file or drop it onto the page.',
        'Pick the sheet to convert and whether the first row holds column names.',
        'Copy the JSON or download it as a .json file.',
      ],
      notes: [
        { heading: 'Types', text: 'Numbers and booleans keep their type, dates become ISO 8601 strings (2026-11-23T00:00:00.000Z), and empty cells become null.' },
        { heading: 'Private', text: 'The workbook is read by your browser. It is never uploaded anywhere.' },
        { heading: 'Older formats', text: 'Only .xlsx is supported. Save .xls or .ods files as .xlsx first, or export the sheet as CSV and use CSV to JSON.' },
      ],
    },
  },
  {
    id: 'json-to-sql', group: 'Convert', label: 'JSON to SQL', desc: 'Generate INSERT statements',
    page: {
      title: 'JSON to SQL Converter',
      lead: 'Generate CREATE TABLE and INSERT statements from a JSON array, for PostgreSQL, MySQL, SQLite or SQL Server.',
      metaTitle: 'JSON to SQL Converter – INSERT Statements',
      metaDescription: 'Convert JSON to SQL INSERT statements for PostgreSQL, MySQL, SQLite and SQL Server. Infers column types and escapes values safely. Free.',
      howTo: [
        'Paste a JSON array of objects — each object becomes a row.',
        'Set the table name and SQL dialect, and choose whether to include CREATE TABLE.',
        'Copy the SQL or download it as a .sql file.',
      ],
      notes: [
        { heading: 'Column types', text: 'Types are inferred from all rows: whole numbers become INTEGER or BIGINT, decimals NUMERIC, true/false BOOLEAN (BIT on SQL Server), and everything else TEXT.' },
        { heading: 'Safe escaping', text: 'Quotes in values are escaped and identifiers are quoted the way each dialect expects, so names like “order” or “user-id” work.' },
        { heading: 'Nested values', text: 'Nested objects and arrays are stored as JSON text by default (JSONB on PostgreSQL). Turn on “Flatten nested” to get a column per nested field instead.' },
      ],
    },
  },
  {
    id: 'sql-to-json', group: 'Convert', label: 'SQL to JSON', desc: 'Turn INSERT statements into JSON',
    page: {
      title: 'SQL to JSON Converter',
      lead: 'Convert SQL INSERT statements — or a whole dump file — into a JSON array of objects.',
      metaTitle: 'SQL to JSON Converter Online',
      metaDescription: 'Convert SQL INSERT statements and dumps to JSON online. Reads column names from INSERT or CREATE TABLE and handles multi-row inserts. Free.',
      howTo: [
        'Paste INSERT INTO … VALUES statements, or a mysqldump / pg_dump excerpt.',
        'Each row becomes an object, keyed by column name.',
        'Copy the JSON or download it as a .json file.',
      ],
      notes: [
        { heading: 'Column names', text: 'Names come from the INSERT column list. If it has none, the matching CREATE TABLE statement is used; otherwise columns are named column1, column2…' },
        { heading: 'Values', text: 'Strings, numbers, NULL, TRUE/FALSE and escaped quotes are understood. Function calls like NOW() are kept as text.' },
        { heading: 'Several tables', text: 'If the input inserts into more than one table, the output is an object with one array per table.' },
      ],
    },
  },
  {
    id: 'json-to-markdown', group: 'Convert', label: 'JSON to Markdown', desc: 'Turn JSON into a Markdown table',
    page: {
      title: 'JSON to Markdown Table',
      lead: 'Turn a JSON array into a Markdown table for READMEs, GitHub issues, pull requests and documentation.',
      metaTitle: 'JSON to Markdown Table Converter',
      metaDescription: 'Convert JSON to a Markdown table online for GitHub, GitLab and docs. Flattens nested objects, escapes pipes, aligns columns. Runs in your browser.',
      howTo: [
        'Paste a JSON array of objects (a single object becomes a two-column key/value table).',
        'Choose the column alignment and whether to flatten nested objects.',
        'Copy the Markdown and paste it into your README, issue or wiki.',
      ],
      notes: [
        { heading: 'GitHub-flavoured', text: 'The output is a GFM pipe table, which renders on GitHub, GitLab, Bitbucket, Notion and most documentation sites.' },
        { heading: 'Escaping', text: 'Pipes and line breaks inside values are escaped, so a cell can never break the table.' },
        { heading: 'Readable source', text: 'Columns are padded to the same width, so the table is easy to read even before it’s rendered.' },
      ],
    },
  },
  {
    id: 'json-flatten', group: 'Convert', label: 'Flatten JSON', desc: 'Flatten or unflatten nested JSON',
    page: {
      title: 'Flatten & Unflatten JSON',
      lead: 'Flatten nested JSON into single-level key paths like address.city — or turn flat keys back into nested objects.',
      metaTitle: 'Flatten & Unflatten JSON Online',
      metaDescription: 'Flatten nested JSON to dot-notation keys, or unflatten it back, online. Choose the separator and array style. Great for CSV and env vars. Free.',
      howTo: [
        'Paste nested JSON (or flat JSON to unflatten).',
        'Choose Flatten or Unflatten, the separator, and how array indexes are written.',
        'Copy or download the result.',
      ],
      notes: [
        { heading: 'Arrays', text: 'Array items become numbered keys: tags.0, tags.1 — or tags[0], tags[1] with “Array index as [0]” on. Unflatten turns numbered keys back into arrays.' },
        { heading: 'Empty containers', text: 'Empty objects and arrays are kept as {} and [] values, so flatten → unflatten gives back the original document.' },
        { heading: 'Uses', text: 'Flat keys are handy for spreadsheets, environment variables, translation files, search indexes and analytics events.' },
      ],
    },
  },

  /* ---------- Schema & Compare ---------- */
  {
    id: 'json-schema-validator', group: 'Schema & Compare', label: 'Schema Validator', desc: 'Validate against JSON Schema',
    page: {
      title: 'JSON Schema Validator',
      lead: 'Check that JSON data matches a JSON Schema. Every problem is listed with its path and a clear explanation.',
      metaTitle: 'JSON Schema Validator – Drafts 04 to 2020-12',
      metaDescription: 'Validate JSON against a JSON Schema online. Drafts 04 to 2020-12, formats like email and date-time, every error listed with its path. Free.',
      howTo: [
        'Paste your JSON data on the left and your JSON Schema on the right.',
        'Validation runs as you type.',
        'Each error shows the path to the failing value and what was expected.',
      ],
      notes: [
        { heading: 'Drafts', text: 'The draft is chosen from the schema’s $schema keyword — draft-04, 06, 07, 2019-09 and 2020-12 are supported. Without $schema, draft-07 is used.' },
        { heading: 'Typos in the schema', text: 'Keywords the validator doesn’t know, such as “requred” or “minLenght”, are silently ignored by every validator. JSONPilot lists them as warnings so a typo can’t quietly switch a rule off.' },
        { heading: 'Formats', text: 'Common formats are checked, including email, uri, date, date-time, uuid, ipv4 and ipv6.' },
        { heading: 'Powered by Ajv', text: 'Validation uses Ajv, the most widely used JSON Schema validator for JavaScript, running entirely in your browser.' },
      ],
    },
  },
  {
    id: 'json-schema-generator', group: 'Schema & Compare', label: 'Schema Generator', desc: 'Create a schema from sample JSON',
    page: {
      title: 'JSON Schema Generator',
      lead: 'Generate a JSON Schema from a sample document. Types, required fields, nested objects, arrays and common formats are inferred for you.',
      metaTitle: 'JSON Schema Generator – Schema from Sample JSON',
      metaDescription: 'Generate a JSON Schema (2020-12 or draft-07) from sample JSON. Infers types, required keys, nested objects, arrays and formats. Free and private.',
      howTo: [
        'Paste a representative JSON sample — the more variety in arrays, the better the schema.',
        'Choose the draft and whether to allow extra properties or detect formats.',
        'Copy or download the schema, then test it with the Schema Validator.',
      ],
      notes: [
        { heading: 'Arrays of objects', text: 'Every item in an array is examined. A key present in all items is required; a key only some items have is optional.' },
        { heading: 'Formats', text: 'Strings that are always emails, URIs, UUIDs, dates, date-times or IP addresses get a matching “format”. Turn detection off if your sample is too small to be sure.' },
        { heading: 'A starting point', text: 'A schema inferred from examples can’t know your business rules. Add enums, minimums, patterns and descriptions afterwards.' },
      ],
    },
  },
  {
    id: 'json-diff', group: 'Schema & Compare', label: 'JSON Diff', desc: 'Compare two JSON documents',
    page: {
      title: 'JSON Diff',
      lead: 'Compare two JSON documents and see exactly what was added, removed or changed — by path, not by line, so formatting and key order don’t matter.',
      metaTitle: 'JSON Diff – Compare Two JSON Files',
      metaDescription: 'Compare two JSON documents online. Lists every added, removed and changed value by path, ignoring formatting and key order. Runs entirely in your browser.',
      howTo: [
        'Paste the original JSON on the left and the modified JSON on the right.',
        'Differences appear instantly below, grouped as added, removed or changed.',
        'Each entry shows its path (like $.users[2].email) and the old and new values.',
      ],
      notes: [
        { heading: 'Structural comparison', text: 'Objects are compared key by key, so reordering keys or reformatting doesn’t count as a change.' },
        { heading: 'Arrays', text: 'By default arrays are compared position by position, so [a, b] vs [b, a] shows two changes. Turn on “Ignore array order” to treat arrays as sets — items are matched by content wherever they are.' },
        { heading: 'Exact numbers', text: 'Numbers are compared by value without rounding: 1.0 equals 1, but two 20-digit IDs that differ only in the last digit are reported as different.' },
      ],
    },
  },
  {
    id: 'json-merge', group: 'Schema & Compare', label: 'JSON Merge', desc: 'Deep-merge two JSON documents',
    page: {
      title: 'JSON Merge',
      lead: 'Deep-merge two JSON documents — handy for config files, defaults and overrides, or combining API responses.',
      metaTitle: 'JSON Merge – Deep Merge Two JSON Objects',
      metaDescription: 'Deep-merge two JSON objects online. Choose how arrays are combined and which side wins on conflicts. Runs entirely in your browser.',
      howTo: [
        'Paste the base JSON on the left and the JSON to merge in on the right.',
        'Choose how arrays are combined and which side wins when both have a value.',
        'Copy the merged result or download it as a .json file.',
      ],
      notes: [
        { heading: 'Objects', text: 'Objects are merged recursively: keys from both sides are kept, and nested objects are merged the same way.' },
        { heading: 'Arrays', text: 'Replace keeps one side’s array; Concatenate appends; Union appends only items not already present; Merge by index merges item 0 with item 0, and so on.' },
        { heading: 'Conflicts', text: 'When both sides have different non-object values at the same place, the side you pick under “On conflict” wins. The status bar shows how many conflicts were resolved.' },
      ],
    },
  },

  /* ---------- Encode & Decode ---------- */
  {
    id: 'json-escape', group: 'Encode & Decode', label: 'JSON Escape', desc: 'Escape text for a JSON string',
    page: {
      title: 'JSON Escape',
      lead: 'Escape text so it can be placed inside a JSON string: quotes, backslashes, line breaks, tabs and control characters are converted to escape sequences.',
      metaTitle: 'JSON Escape – Escape Strings for JSON',
      metaDescription: 'Escape text for a JSON string online: quotes, backslashes, newlines, tabs and control characters, optionally non-ASCII too. Free and private.',
      howTo: [
        'Paste the text — a message, an HTML snippet, a file path or a whole JSON document.',
        'Optionally wrap the result in quotes, or escape every non-ASCII character as \\uXXXX.',
        'Copy the escaped string and paste it between the quotes of a JSON value.',
      ],
      notes: [
        { heading: 'What is escaped', text: '" becomes \\", \\ becomes \\\\, line breaks become \\n, tabs \\t, and other control characters \\u0000–\\u001F. Everything else is valid inside a JSON string as-is.' },
        { heading: 'Non-ASCII', text: 'Accents and emoji are allowed in JSON. Escape them only if the receiving system can’t handle UTF-8; emoji become surrogate pairs like \\ud83d\\ude80.' },
        { heading: 'Embedding JSON in JSON', text: 'To put a whole JSON document inside a string, JSON Stringify gives the same result plus the surrounding quotes, and can minify first.' },
      ],
    },
  },
  {
    id: 'json-unescape', group: 'Encode & Decode', label: 'JSON Unescape', desc: 'Decode \\" and \\n back to text',
    page: {
      title: 'JSON Unescape',
      lead: 'Turn an escaped JSON string — full of \\" and \\n — back into readable text or JSON. Strings escaped more than once are unescaped all the way.',
      metaTitle: 'JSON Unescape – Decode Escaped Strings',
      metaDescription: 'Unescape JSON strings online. Turns \\", \\n and \\uXXXX back into text, handles double-escaped logs and formats JSON results. Free.',
      howTo: [
        'Paste the escaped string, with or without its surrounding quotes.',
        'Choose one level or all levels, and whether to format the result if it is JSON.',
        'Copy the unescaped text, or open it in the JSON Formatter.',
      ],
      notes: [
        { heading: 'Logs and message queues', text: 'Log lines and queue messages often contain JSON that has been stringified twice ({\\\\\\"id\\\\\\": 1}). “All levels” keeps unescaping until the text stops changing.' },
        { heading: 'Strict decoding', text: 'Invalid escapes such as \\x41 are reported with their position rather than guessed at.' },
        { heading: 'Exact numbers', text: 'If the result is JSON, it is formatted without changing any numbers.' },
      ],
    },
  },
  {
    id: 'json-stringify', group: 'Encode & Decode', label: 'JSON Stringify', desc: 'Turn JSON into a string literal',
    page: {
      title: 'JSON Stringify',
      lead: 'Convert a JSON document into a single quoted string — ready to embed in another JSON value, a test fixture, an environment variable or source code.',
      metaTitle: 'JSON Stringify – Convert JSON to a String',
      metaDescription: 'Stringify JSON online: turn a JSON document into an escaped string literal, optionally minified — like JSON.stringify twice. Free and private.',
      howTo: [
        'Paste valid JSON.',
        'Keep “Minify first” on for a compact one-line string.',
        'Copy the quoted, escaped string.',
      ],
      notes: [
        { heading: 'What it does', text: 'The output is the JSON text itself encoded as a JSON string — what JSON.stringify(JSON.stringify(value)) produces in JavaScript.' },
        { heading: 'Going back', text: 'Use JSON Unescape to turn the string back into the original document.' },
        { heading: 'Exact numbers', text: 'Numbers are written exactly as in your input, so long IDs aren’t rounded on the way.' },
      ],
    },
  },
  {
    id: 'json-base64', group: 'Encode & Decode', label: 'JSON Base64', desc: 'Encode or decode Base64',
    page: {
      title: 'JSON Base64 Encoder & Decoder',
      lead: 'Encode JSON or text to Base64, or decode Base64 back — with full UTF-8 support and the URL-safe alphabet used in JWTs and URLs.',
      metaTitle: 'JSON Base64 Encoder & Decoder',
      metaDescription: 'Encode JSON to Base64 or decode Base64 to JSON online. UTF-8 safe for accents and emoji, with a URL-safe option. Free and runs in your browser.',
      howTo: [
        'Choose Encode or Decode.',
        'Paste the JSON or text to encode, or the Base64 to decode.',
        'Copy the result. Decoded JSON is formatted automatically.',
      ],
      notes: [
        { heading: 'UTF-8', text: 'Text is encoded as UTF-8 bytes first, so “café” and emoji round-trip correctly — unlike the browser’s btoa(), which fails on them.' },
        { heading: 'URL-safe', text: 'URL-safe Base64 uses - and _ instead of + and / and drops the = padding. Decoding accepts either alphabet automatically.' },
        { heading: 'Not encryption', text: 'Base64 only changes how bytes are written. Anyone can decode it, so never use it to hide secrets.' },
      ],
    },
  },
  {
    id: 'jwt-decoder', group: 'Encode & Decode', label: 'JWT Decoder', desc: 'Read a JWT’s header and claims',
    page: {
      title: 'JWT Decoder',
      lead: 'Decode a JSON Web Token to see its header and payload, with issued-at and expiry times shown in readable dates.',
      metaTitle: 'JWT Decoder – Decode JSON Web Tokens',
      metaDescription: 'Decode JWTs online: read the header and payload claims, see issued-at and expiry times. The token never leaves your browser. Free and private.',
      howTo: [
        'Paste the token — a “Bearer ” prefix is removed automatically.',
        'The header and payload appear as formatted JSON.',
        'The status bar shows the algorithm, when the token was issued and whether it has expired.',
      ],
      notes: [
        { heading: 'Private by design', text: 'Tokens often grant access to real accounts. This decoder runs entirely in your browser, so the token is never sent to a server.' },
        { heading: 'Signature not verified', text: 'Decoding only reads the token. Checking the signature requires the secret or public key, and should happen on your server.' },
        { heading: 'Times', text: 'exp, iat and nbf are Unix timestamps in seconds. They are converted to dates, and an expired token is flagged.' },
      ],
    },
  },

  /* ---------- Code Generators ---------- */
  ...codeGenerators(),
];

function codeGenerators(): Tool[] {
  const langs: {
    slug: string; name: string; heading: string; what: string; styles: string; kw?: string; usage: string;
    notes: { heading: string; text: string }[];
  }[] = [
    {
      slug: 'typescript', heading: 'Interface Generator', kw: 'interfaces, types', name: 'TypeScript', what: 'interfaces', styles: 'interfaces or type aliases',
      usage: 'Ideal for typing API responses in React, Angular, Vue or Node.',
      notes: [
        { heading: 'Optional fields', text: 'A key that only some array items have becomes optional (note?: string). Keys that aren’t valid identifiers are quoted, so "user-name" works.' },
        { heading: 'Union types', text: 'A field that holds different types across items gets a union, such as string | number.' },
      ],
    },
    {
      slug: 'python', heading: 'Dataclass & Pydantic Generator', kw: 'dataclass, Pydantic, TypedDict', name: 'Python', what: 'classes', styles: 'dataclasses, Pydantic models or TypedDict',
      usage: 'Ideal for typed models in FastAPI, requests or data pipelines.',
      notes: [
        { heading: 'Pydantic aliases', text: 'Keys that aren’t valid Python names (user-name, class) become snake_case fields with an alias, so the model still validates the original JSON.' },
        { heading: 'Order', text: 'Nested classes are written before the classes that use them, so the file runs without forward-reference errors.' },
      ],
    },
    {
      slug: 'java', heading: 'Class (POJO) Generator', kw: 'Jackson, records, Lombok', name: 'Java', what: 'classes', styles: 'Jackson classes, records or Lombok @Data',
      usage: 'Ideal for Spring Boot, Retrofit or any Jackson-based project.',
      notes: [
        { heading: 'Jackson annotations', text: 'Fields whose JSON name isn’t a valid Java name get @JsonProperty, so mapping works both ways.' },
        { heading: 'One file', text: 'Nested types are static classes (or records) inside the root type, so the output compiles as a single file.' },
      ],
    },
    {
      slug: 'csharp', heading: 'Class Generator', kw: 'System.Text.Json', name: 'C#', what: 'classes', styles: 'classes or positional records',
      usage: 'Ideal for ASP.NET Core and HttpClient with System.Text.Json.',
      notes: [
        { heading: 'System.Text.Json', text: 'Every property has a [JsonPropertyName] attribute, so PascalCase property names still map to the original keys.' },
        { heading: 'Nullable reference types', text: 'The output enables #nullable, and optional or null fields are typed as nullable.' },
      ],
    },
    {
      slug: 'go', heading: 'Struct Generator', kw: 'json tags', name: 'Go', what: 'structs', styles: 'structs with json tags',
      usage: 'Ideal for unmarshalling API responses with encoding/json.',
      notes: [
        { heading: 'Tags and names', text: 'Each field gets a json:"…" tag, and names follow Go conventions, including initialisms like ID and URL.' },
        { heading: 'Optional fields', text: 'Fields that may be missing or null become pointers and get omitempty.' },
      ],
    },
    {
      slug: 'kotlin', heading: 'Data Class Generator', kw: 'kotlinx.serialization', name: 'Kotlin', what: 'data classes', styles: 'data classes or kotlinx.serialization',
      usage: 'Ideal for Android, Ktor or Spring apps.',
      notes: [
        { heading: 'kotlinx.serialization', text: 'With that style, classes are @Serializable and renamed keys get @SerialName.' },
        { heading: 'Nullability', text: 'Fields that are sometimes missing or null become nullable types with a null default.' },
      ],
    },
    {
      slug: 'swift', heading: 'Codable Struct Generator', kw: 'Codable', name: 'Swift', what: 'Codable structs', styles: 'Codable structs',
      usage: 'Ideal for decoding JSON with JSONDecoder in iOS and macOS apps.',
      notes: [
        { heading: 'CodingKeys', text: 'Properties use Swift naming, and a CodingKeys enum maps them to the original keys when they differ.' },
        { heading: 'Mixed values', text: 'Fields with mixed types use a small JSONValue enum that is included in the output only when needed.' },
      ],
    },
    {
      slug: 'rust', heading: 'Struct Generator (Serde)', kw: 'serde', name: 'Rust', what: 'structs', styles: 'serde structs',
      usage: 'Ideal for deserializing with serde and serde_json.',
      notes: [
        { heading: 'Serde attributes', text: 'Structs derive Serialize and Deserialize, and #[serde(rename = "…")] keeps the original key names.' },
        { heading: 'Option', text: 'Fields that may be missing or null become Option<T> with #[serde(default)].' },
      ],
    },
    {
      slug: 'php', heading: 'Class Generator', kw: 'PHP 8.1', name: 'PHP', what: 'classes', styles: 'PHP 8.1 classes with readonly properties',
      usage: 'Ideal for turning json_decode output into typed objects in Laravel or Symfony.',
      notes: [
        { heading: 'fromArray()', text: 'Each class has a fromArray() constructor that maps the original keys and builds nested objects, so Root::fromArray(json_decode($json, true)) just works.' },
        { heading: 'Typed properties', text: 'Constructor-promoted readonly properties with nullable types for optional fields.' },
      ],
    },
  ];
  return langs.map((l) => ({
    id: `json-to-${l.slug}` as ToolId,
    group: 'Code Generators',
    label: `JSON to ${l.name}`,
    desc: `Generate ${l.name} ${l.what}`,
    page: {
      title: `JSON to ${l.name} ${l.heading}`,
      lead: `Paste a JSON sample and get ready-to-use ${l.name} ${l.what}, with nested types, arrays and optional fields worked out for you. ${l.usage}`,
      metaTitle: `JSON to ${l.name} ${l.heading}`,
      metaDescription: `Convert JSON to ${l.name} ${l.what} online${l.kw ? ` (${l.kw})` : ''}. Nested types, optional fields and number types inferred from your sample. Free.`,
      howTo: [
        'Paste a representative JSON sample, such as an API response.',
        `Set the root type name and pick a style: ${l.styles}.`,
        `Copy the ${l.name} code or download it as a file.`,
      ],
      notes: [
        ...l.notes,
        { heading: 'Integers vs. decimals', text: 'Number types come from how the number is written in your sample: 3 is an integer, 3.0 and 3.5 are decimals, and long IDs use a 64-bit type.' },
      ],
    },
  }));
}

export const getTool = (id: ToolId): Tool => {
  const tool = TOOLS.find((t) => t.id === id);
  if (!tool) throw new Error(`Unknown tool: ${id}`);
  return tool;
};

export const isToolId = (id: string): id is ToolId => TOOLS.some((t) => t.id === id);

export const toolHref = (id: ToolId) => `/${id}`;

/** Tools grouped for menus and the /tools hub, in display order. */
export const TOOL_GROUPS = GROUPS.map((group) => ({
  group,
  tools: TOOLS.filter((t) => t.group === group),
}));

/** URL fragment for a group on the /tools hub ("Validate & Format" → "validate-format"). */
export const groupSlug = (group: ToolGroup) => group.toLowerCase().replace(/[^a-z]+/g, '-');

/** Short dropdowns in the header, next to the full "Tools" menu. */
export const NAV_MENUS: { label: string; tools: ToolId[] }[] = [
  {
    label: 'Formatters',
    tools: ['json-formatter', 'json-pretty-print', 'json-minifier', 'json-sort', 'json-viewer', 'json-table-viewer', 'json-flatten'],
  },
  {
    label: 'Validators',
    tools: ['json-validator', 'json-schema-validator', 'json-error-analyzer', 'json-repair', 'jsonc-to-json', 'json-diff'],
  },
  {
    label: 'Generators',
    tools: [
      'json-to-typescript', 'json-to-python', 'json-to-java', 'json-to-csharp', 'json-to-go',
      'json-to-kotlin', 'json-to-swift', 'json-to-rust', 'json-to-php', 'json-schema-generator',
    ],
  },
];
