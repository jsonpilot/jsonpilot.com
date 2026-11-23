import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'convert-csv-to-json',
  title: 'How to Convert CSV to JSON?',
  description: 'How to convert CSV to JSON in easy steps: header rows, commas and semicolons, quoted cells, ZIP codes, and short JavaScript and Python code.',
  date: '2026-11-23',
  readingMinutes: 5,
  tags: ['CSV', 'Convert'],
  tools: ['csv-to-json', 'json-to-csv', 'excel-to-json'],
};

export default function Post() {
  return (
    <>
      <p>
        CSV stands for “comma-separated values”. It is a plain text table. Each line is a row, and commas split the row
        into cells. Spreadsheets and databases can all export it.
      </p>
      <p>
        Many apps and APIs want JSON instead. This guide shows how CSV turns into JSON. You will learn to convert it
        online, in JavaScript and in Python. It also covers the small details that often go wrong.
      </p>

      <p>
        <strong>Quick answer:</strong> Use the first row of the CSV as keys. Turn each of the other rows into a JSON
        object. The result is an array (a list) of objects. A free online CSV to JSON converter can do this for you. So can
        a few lines of code.
      </p>

      <h2>How does CSV map to JSON?</h2>
      <p>Here is a small CSV file. The first line is the <em>header row</em>, which holds the column names:</p>
      <pre><code>{`name,city,zip
Ada,London,02134
Linus,Helsinki,00100`}</code></pre>
      <p>Converted to JSON, each column name becomes a key, and each row becomes an object:</p>
      <pre><code>{`[
  { "name": "Ada", "city": "London", "zip": "02134" },
  { "name": "Linus", "city": "Helsinki", "zip": "00100" }
]`}</code></pre>
      <p>
        If your CSV has no header row, there are no names to use as keys. You then get an array of arrays instead, with
        one inner list per row.
      </p>

      <h2>How to convert CSV to JSON online, step by step</h2>
      <ol>
        <li>
          Open the <Link href="/csv-to-json">CSV to JSON converter</Link>.
        </li>
        <li>
          Paste your CSV into the left editor, or upload a <code>.csv</code> or <code>.tsv</code> file.
        </li>
        <li>
          Keep “First row is header” on to get an array of objects. Turn it off to get an array of arrays.
        </li>
        <li>Copy the JSON, or download it as a <code>.json</code> file.</li>
      </ol>
      <p>The converter finds the delimiter for you and handles quoted fields, which are explained below.</p>

      <h2>Delimiters: commas, semicolons and tabs</h2>
      <p>
        The <em>delimiter</em> is the character that separates one cell from the next. The name says “comma”, but CSV
        files don’t always use commas:
      </p>
      <ul>
        <li>
          <strong>Comma</strong> is the most common choice.
        </li>
        <li>
          <strong>Semicolon</strong> is common in countries where the comma is used for decimals, like <code>3,5</code>.
          Excel in those regions often saves CSV files with semicolons.
        </li>
        <li>
          <strong>Tab</strong> is used in TSV (tab-separated values) files.
        </li>
        <li>
          <strong>Pipe</strong> (<code>|</code>) shows up in some database exports.
        </li>
      </ul>
      <p>
        The CSV to JSON converter looks for commas, semicolons, tabs and pipes by itself. If it guesses wrong, you can
        pick the delimiter yourself.
      </p>

      <h2>Quoted fields</h2>
      <p>
        What if a cell has a comma in it? Then the cell is put inside double quotes. A double quote inside a quoted cell
        is written twice:
      </p>
      <pre><code>{`name,comment
Ada,"Likes math, music and tea"
Bob,"He said ""hi"""`}</code></pre>
      <p>This becomes:</p>
      <pre><code>{`[
  { "name": "Ada", "comment": "Likes math, music and tea" },
  { "name": "Bob", "comment": "He said \\"hi\\"" }
]`}</code></pre>
      <p>
        Quoted cells can even have line breaks inside them. So just splitting each line at the commas is not safe for
        real files. A real CSV parser (a tool that reads CSV) handles all of these cases.
      </p>

      <h2>Numbers vs text: watch your ZIP codes</h2>
      <p>
        CSV has no data types. Every cell is just text. But JSON has numbers, strings (text), booleans (true or false)
        and null. So a converter has to decide which type each value should be.
      </p>
      <p>
        Turning <code>42</code> into a number is usually right. But turning the ZIP code <code>02134</code> into the
        number <code>2134</code> loses data. The same goes for phone numbers and some IDs.
      </p>
      <p>
        In the online converter, “Detect numbers &amp; booleans” turns <code>42</code> into a number and{' '}
        <code>true</code> into a boolean. Values that start with a zero, like <code>02134</code>, stay as text. Very
        long IDs are also safer as text. Read <Link href="/blog/json-big-numbers">JSON and big numbers</Link> to see
        why. For a short look at all the types, see <Link href="/blog/json-data-types">JSON data types</Link>.
      </p>

      <h2>Convert CSV to JSON in JavaScript</h2>
      <p>For simple data with no quoted cells, a few lines of JavaScript are enough:</p>
      <pre><code>{`const csv = \`name,city,zip
Ada,London,02134
Linus,Helsinki,00100\`;

const [headerLine, ...lines] = csv.trim().split(/\\r?\\n/);
const headers = headerLine.split(',');

const rows = lines.map((line) => {
  const values = line.split(',');
  const row = {};
  headers.forEach((key, i) => {
    row[key] = values[i];
  });
  return row;
});

console.log(JSON.stringify(rows, null, 2));`}</code></pre>
      <p>
        This code breaks on quoted cells that have commas or line breaks. For real files, use a CSV library such as Papa
        Parse. It handles those cases for you.
      </p>

      <h2>Convert CSV to JSON in Python</h2>
      <p>
        Python comes with a <code>csv</code> module and a <code>json</code> module, so you don’t need to install
        anything:
      </p>
      <pre><code>{`import csv
import json

with open('people.csv', newline='', encoding='utf-8') as f:
    rows = list(csv.DictReader(f))

with open('people.json', 'w', encoding='utf-8') as f:
    json.dump(rows, f, indent=2, ensure_ascii=False)`}</code></pre>
      <p>A few tips:</p>
      <ul>
        <li>
          <code>csv.DictReader</code> uses the first row as keys and handles quoted fields correctly.
        </li>
        <li>
          For a semicolon file, use <code>{`csv.DictReader(f, delimiter=';')`}</code>. For tabs, use{' '}
          <code>{`delimiter='\\t'`}</code>.
        </li>
        <li>
          Every value comes out as a string. Convert numbers yourself, for example{' '}
          <code>{`row['age'] = int(row['age'])`}</code>.
        </li>
        <li>
          If the first key looks odd, the file may start with a hidden marker that Excel adds. Open it with{' '}
          <code>{`encoding='utf-8-sig'`}</code> instead.
        </li>
      </ul>

      <h2>Starting from an Excel file?</h2>
      <p>
        You don’t have to save it as CSV first. The <Link href="/excel-to-json">Excel to JSON converter</Link> reads{' '}
        <code>.xlsx</code> files directly in your browser. The first row becomes the keys, numbers stay numbers, and dates
        become standard date strings.
      </p>

      <h2>Common questions</h2>
      <h3>Can I convert CSV to JSON without a header row?</h3>
      <p>
        Yes. Turn off “First row is header” in the converter. You get an array of arrays, with one inner array per row.
      </p>
      <h3>Why did my ZIP codes lose their leading zeros?</h3>
      <p>
        They were turned into numbers, and numbers can’t start with zero. Keep those columns as text. Or use a converter
        that does not change values that start with zero.
      </p>
      <h3>How do I convert JSON back to CSV?</h3>
      <p>
        Use the <Link href="/json-to-csv">JSON to CSV converter</Link>. Nested objects become columns like{' '}
        <code>address.city</code>. For the details, read{' '}
        <Link href="/blog/json-to-csv-without-losing-data">how to convert JSON to CSV without losing data</Link>.
      </p>
      <h3>What is the difference between CSV and TSV?</h3>
      <p>
        Only the delimiter. CSV usually separates cells with commas, and TSV uses tabs. Both convert to JSON the same way.
      </p>
    </>
  );
}
