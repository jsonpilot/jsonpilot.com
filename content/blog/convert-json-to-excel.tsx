import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'convert-json-to-excel',
  title: 'How to Convert JSON to Excel?',
  description: 'Learn how to convert JSON to Excel step by step, with an online tool or Power Query, and fix common problems like long IDs and lost leading zeros.',
  date: '2026-11-23',
  readingMinutes: 6,
  tags: ['Excel', 'Convert'],
  tools: ['json-to-excel', 'json-to-csv', 'excel-to-json'],
};

export default function Post() {
  return (
    <>
      <p>
        You have JSON data, maybe from an API or an export, and you want it in a spreadsheet. That way you can sort it,
        filter it or share it with someone who doesn’t read code.
      </p>
      <p>
        Excel doesn’t open a <code>.json</code> file the way it opens a CSV file. You need to convert it first. This guide
        shows two ways to do that. It also shows how to fix the most common problems.
      </p>

      <p>
        <strong>Quick answer:</strong> Paste your JSON array into a JSON to Excel converter, check the preview and
        download the <code>.xlsx</code> file. Or, in Excel itself, use Power Query: <strong>Data → Get Data → From File →
        From JSON</strong>.
      </p>

      <h2>What kind of JSON works best in Excel?</h2>
      <p>
        A spreadsheet is a grid of rows and columns. The JSON that fits it best is an <em>array of objects</em>. An array
        is a list in square brackets. An object is a group of key-value pairs in curly braces.
      </p>
      <pre><code>{`[
  { "id": 1, "name": "Ada", "email": "ada@example.com" },
  { "id": 2, "name": "Linus", "email": "linus@example.com" }
]`}</code></pre>
      <p>
        Each object becomes one row. Each key becomes one column. So this example turns into a sheet with three columns
        (<code>id</code>, <code>name</code>, <code>email</code>) and two rows of data.
      </p>
      <p>
        API responses often wrap the list inside another object, such as <code>{`{ "users": [ ... ] }`}</code>. In that
        case, copy just the array (the part in square brackets) before you convert it.
      </p>

      <h2>How to convert JSON to Excel online, step by step</h2>
      <ol>
        <li>
          Open the <Link href="/json-to-excel">JSON to Excel converter</Link>.
        </li>
        <li>Paste your JSON array of objects into the editor, or upload a <code>.json</code> file.</li>
        <li>Check the preview. Choose whether to flatten nested objects into their own columns.</li>
        <li>Click “Download .xlsx”.</li>
        <li>Open the file in Excel, Google Sheets or Numbers.</li>
      </ol>
      <p>
        The conversion runs in your browser. The file you get is a real Excel workbook, not a CSV file with a new name.
        Numbers, booleans (true or false values) and text keep their types. Accents and emoji also show up correctly.
      </p>

      <h2>What happens to nested data?</h2>
      <p>JSON can hold objects inside objects. A grid can’t. Take this record:</p>
      <pre><code>{`{
  "name": "Ada",
  "address": { "city": "London", "zip": "N1 9GU" }
}`}</code></pre>
      <p>You have two choices:</p>
      <ul>
        <li>
          <strong>Flatten nested on:</strong> each inner key gets its own column. Here you get{' '}
          <code>address.city</code> and <code>address.zip</code>. This is usually what you want.
        </li>
        <li>
          <strong>Flatten nested off:</strong> the whole inner object is written as JSON text in one cell. This keeps the
          sheet small, but the cell is harder to read.
        </li>
      </ul>
      <p>
        If you need a CSV file instead, the <Link href="/json-to-csv">JSON to CSV converter</Link> flattens data the same
        way. It also turns list items into numbered columns like <code>tags.0</code> and <code>tags.1</code>.
      </p>

      <h2>How to import JSON with Excel’s Power Query</h2>
      <p>
        Power Query is a tool built into recent versions of Excel. It loads data from files and other places, and lets you
        change its shape. Here is how to use it with JSON:
      </p>
      <ol>
        <li>
          Go to <strong>Data → Get Data → From File → From JSON</strong>.
        </li>
        <li>Pick your <code>.json</code> file. The Power Query Editor opens.</li>
        <li>If you see a single column called “List”, click <strong>To Table</strong>, then click OK.</li>
        <li>
          Click the small button with two arrows in the column header. Pick the fields you want as columns.
        </li>
        <li>If some columns still show “Record”, expand them the same way.</li>
        <li>
          Click <strong>Close &amp; Load</strong> to send the data to a sheet.
        </li>
      </ol>
      <p>
        The best thing about Power Query is that you can refresh the sheet when the JSON file changes. The downside is
        that it takes more clicks. Menu names can also be a little different in each Excel version. Some older versions
        don’t have this option at all.
      </p>

      <h2>Common problems and how to fix them</h2>
      <h3>Long IDs turn into zeros</h3>
      <p>
        Excel stores at most 15 significant digits (digits that carry meaning) in a number. An ID like <code>1234567890123456789</code> gets its last
        digits replaced with zeros. It may also show as <code>1.23457E+18</code>. The JSON to Excel converter writes IDs
        longer than 15 digits as text, so they stay exact. To learn why big numbers are tricky in JSON too, read{' '}
        <Link href="/blog/json-big-numbers">JSON and big numbers</Link>.
      </p>
      <h3>Leading zeros disappear</h3>
      <p>
        ZIP codes and phone numbers like <code>02134</code> become <code>2134</code> when Excel treats them as numbers.
        This happens most often when you open a CSV file. To avoid it, keep these values as strings in your JSON, such as{' '}
        <code>{`"zip": "02134"`}</code>. A real <code>.xlsx</code> file keeps text as text. In Power Query, set the
        column type to Text.
      </p>
      <h3>Dates show up as text</h3>
      <p>
        JSON has no date type. Dates are usually stored as text, such as <code>2026-11-23</code>. Excel may leave them as
        text. In Power Query, change the column type to Date to fix this.
      </p>
      <h3>Only one row appears</h3>
      <p>
        Your JSON is probably a single object, or the list is nested deeper inside it. Find the array of records and
        convert just that part.
      </p>
      <h3>The JSON won’t load at all</h3>
      <p>
        The file may have a syntax error, such as a missing comma or a trailing comma. See{' '}
        <Link href="/blog/common-json-errors">the most common JSON errors</Link> and how to fix them.
      </p>

      <h2>Going the other way: Excel to JSON</h2>
      <p>
        Need to turn a spreadsheet back into JSON? The <Link href="/excel-to-json">Excel to JSON converter</Link> reads an{' '}
        <code>.xlsx</code> file in your browser. Your file is never uploaded. You pick a sheet, and the first row becomes
        the keys. Numbers and booleans keep their type. Dates become standard date strings, and empty cells become{' '}
        <code>null</code>.
      </p>
      <p>
        If you plan to use CSV as a middle step, read{' '}
        <Link href="/blog/json-to-csv-without-losing-data">how to convert JSON to CSV without losing data</Link> first.
      </p>

      <h2>Common questions</h2>
      <h3>Can Excel open a JSON file directly?</h3>
      <p>
        Not by double-clicking, the way it opens a CSV file. Use Power Query’s From JSON option, or convert the JSON to an{' '}
        <code>.xlsx</code> file first.
      </p>
      <h3>How many rows can Excel hold?</h3>
      <p>
        One Excel worksheet holds up to 1,048,576 rows and 16,384 columns. If your JSON has more records than that, split
        it into several files.
      </p>
      <h3>How do I get JSON into Google Sheets?</h3>
      <p>
        Convert the JSON to an <code>.xlsx</code> file, then open Google Sheets and use File → Import to upload it.
      </p>
      <h3>Why do my numbers show as 1.23E+18?</h3>
      <p>
        The number is longer than Excel can store exactly. So Excel rounds it and shows it in scientific notation, a short
        form with an “E”. Store long IDs as text to keep every digit.
      </p>
    </>
  );
}
