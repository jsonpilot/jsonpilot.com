/* JSON Error Analyzer: explains what's wrong, shows the exact spot, and previews what Repair would change. */
import { isContainer, isObject, JsonSyntaxError, LosslessNumber, parse, type JsonValue } from '@/lib/json';

type Explanation = { why: string; fix: string };

/** Plain-English help for each parser message (matched by prefix). */
const HELP: [RegExp, Explanation][] = [
  [/^Trailing comma/, { why: 'JSON doesn’t allow a comma after the last item in an object or array (JavaScript does).', fix: 'Delete the comma before the closing bracket.' }],
  [/comma missing|Expected “,”/, { why: 'Two values sit next to each other with nothing separating them.', fix: 'Add a comma between the two items, usually at the end of the previous line.' }],
  [/single quotes/, { why: 'JSON strings and property names must use double quotes (").', fix: 'Replace the single quotes with double quotes.' }],
  [/property name in double quotes/, { why: 'Every property name must be a string in double quotes, e.g. "name".', fix: 'Wrap the key in double quotes.' }],
  [/Comments are not allowed/, { why: 'Standard JSON has no comments (JSONC and JSON5 do).', fix: 'Remove the comment, or convert the file with the JSONC to JSON tool.' }],
  [/Python/, { why: 'True, False and None are Python. JSON uses lowercase true, false and null.', fix: 'Change it to true, false or null.' }],
  [/not a valid JSON value/, { why: 'undefined, NaN and Infinity exist in JavaScript but not in JSON.', fix: 'Use null, or a string if you need to keep the text.' }],
  [/Unterminated string/, { why: 'A string was opened with " but never closed, or it contains a raw line break.', fix: 'Add the closing quote, or write line breaks as \\n.' }],
  [/Unexpected end of input/, { why: 'The document stops before every { and [ is closed. This often means a truncated file or API response.', fix: 'Add the missing closing brackets, or get the complete data.' }],
  [/leading zeros/, { why: 'Numbers can’t start with 0 unless they are 0 or 0.x (e.g. 007 isn’t allowed).', fix: 'Remove the leading zeros, or make it a string if it’s a code like a ZIP.' }],
  [/Invalid escape|\\u escape/, { why: 'Only \\" \\\\ \\/ \\b \\f \\n \\r \\t and \\uXXXX are valid escapes in JSON strings.', fix: 'Escape the backslash itself (\\\\) or use a valid escape.' }],
  [/Control characters/, { why: 'Tabs and other control characters must be escaped inside strings.', fix: 'Replace them with \\t, \\n etc.' }],
  [/smart/, { why: 'Word processors and chat apps turn " into curly quotes, which JSON doesn’t accept.', fix: 'Replace “ and ” with straight double quotes.' }],
  [/Unexpected content after/, { why: 'There is more than one top-level value (or extra text after the JSON).', fix: 'Remove the extra text, or wrap multiple values in an array [ … ].' }],
  [/strings must be wrapped/, { why: 'A bare word appears where a value is expected.', fix: 'Put the text in double quotes, or use true / false / null.' }],
];

function codeFrame(text: string, pos: number): string {
  const lines = text.split('\n');
  let offset = 0;
  let line = 0;
  while (line < lines.length - 1 && offset + lines[line].length < pos) { offset += lines[line].length + 1; line++; }
  const col = pos - offset;
  const width = String(line + 2).length;
  const out: string[] = [];
  for (let i = Math.max(0, line - 2); i <= Math.min(lines.length - 1, line + 1); i++) {
    const marker = i === line ? '>' : ' ';
    out.push(`${marker} ${String(i + 1).padStart(width)} | ${lines[i].replace(/\t/g, ' ')}`);
    if (i === line) out.push(`  ${' '.repeat(width)} | ${' '.repeat(Math.max(0, col))}^`);
  }
  return out.join('\n');
}

function lineCol(text: string, pos: number) {
  const before = text.slice(0, pos);
  const line = before.split('\n').length;
  return { line, col: pos - before.lastIndexOf('\n') };
}

function warningsFor(value: JsonValue, duplicates: { key: string; pos: number }[], text: string): string[] {
  const w: string[] = [];
  for (const d of duplicates.slice(0, 5)) {
    const { line } = lineCol(text, d.pos);
    w.push(`Duplicate key “${d.key}” on line ${line}. Most parsers keep only the last value.`);
  }
  let unsafe = 0;
  let depth = 0;
  const walk = (v: JsonValue, level: number) => {
    depth = Math.max(depth, level);
    if (v instanceof LosslessNumber && /^-?\d+$/.test(v.raw) && !Number.isSafeInteger(Number(v.raw))) unsafe++;
    if (Array.isArray(v)) v.forEach((x) => walk(x, level + 1));
    else if (isObject(v)) Object.keys(v).forEach((k) => walk(v[k], level + 1));
  };
  walk(value, 0);
  if (unsafe) w.push(`${unsafe} integer${unsafe === 1 ? ' is' : 's are'} larger than 2^53. JavaScript’s JSON.parse will silently round ${unsafe === 1 ? 'it' : 'them'}. Consider sending IDs as strings.`);
  if (depth > 64) w.push(`Nesting is ${depth} levels deep. Some parsers reject documents deeper than 64 to 512 levels.`);
  if (text.charCodeAt(0) === 0xfeff) w.push('The text starts with a byte-order mark (BOM), which some parsers reject.');
  if (!isContainer(value)) w.push('The top-level value is a plain value, not an object or array. That is valid, but some APIs expect an object.');
  return w;
}

export async function analyzeErrors(text: string): Promise<{ report: string; summary: string }> {
  let firstError: JsonSyntaxError | null = null;
  try {
    const { value, duplicates } = parse(text);
    const warnings = warningsFor(value, duplicates, text);
    const report = ['✓ No syntax errors. This is valid JSON.', ...(warnings.length ? ['', 'WARNINGS', ...warnings.map((x) => `  • ${x}`)] : [])].join('\n');
    return { report, summary: warnings.length ? `Valid, ${warnings.length} warning${warnings.length === 1 ? '' : 's'}` : 'Valid JSON' };
  } catch (e) {
    if (!(e instanceof JsonSyntaxError)) throw e;
    firstError = e;
  }

  const { line, col } = lineCol(text, firstError.pos);
  const help = HELP.find(([re]) => re.test(firstError!.message))?.[1];
  const lines = [
    `✗ ${firstError.message}`,
    `  at line ${line}, column ${col}`,
    '',
    codeFrame(text, firstError.pos),
    '',
  ];
  if (help) lines.push('WHY', `  ${help.why}`, '', 'HOW TO FIX', `  ${help.fix}`, '');

  // Preview what the Repair tool would do (it also finds problems after the first one).
  try {
    const { repairJson } = await import('./repair');
    const r = repairJson(text);
    if (r.fixes.length) {
      lines.push(`AUTOMATIC REPAIR WOULD MAKE ${r.fixes.length} CHANGE${r.fixes.length === 1 ? '' : 'S'}`);
      for (const f of r.fixes.slice(0, 25)) {
        const at = lineCol(text, f.pos);
        lines.push(`  • line ${at.line}, col ${at.col}: ${f.message}`);
      }
      if (r.fixes.length > 25) lines.push(`  • … and ${r.fixes.length - 25} more`);
      lines.push('', 'Use the JSON Repair tool to apply these fixes in one click.');
    }
  } catch {
    lines.push('Automatic repair can’t fix this one. Use the location above to fix it by hand.');
  }
  return { report: lines.join('\n'), summary: `Error at line ${line}, column ${col}` };
}
