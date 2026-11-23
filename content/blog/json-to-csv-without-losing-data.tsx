import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'json-to-csv-without-losing-data',
  title: 'How to Convert JSON to CSV Without Losing Data?',
  description: 'Convert JSON to CSV without losing data. Learn how to handle nested objects, arrays, missing keys, leading zeros and long IDs in Excel.',
  date: '2026-11-23',
  readingMinutes: 6,
  tags: ['CSV', 'Excel', 'Data'],
  tools: ['json-to-csv', 'json-to-excel', 'json-flatten'],
};

export default function Post() {
  return (
    <>
      <p>
        A <strong>CSV</strong> file is a simple table saved as text. Each line is a row, and commas split the columns.
        Turning a flat list of JSON records into CSV is easy.
      </p>
      <p>
        But real data from an API is often not flat. It has objects inside objects and lists of tags. Some fields are
        only in some records. And spreadsheet apps like Excel sometimes change your values. This guide shows how to
        handle each problem.
      </p>

      <p>
        <strong>Quick answer:</strong> Turn nested objects into columns with dot names, like{' '}
        <code>address.city</code>. Build the header from the keys of <em>every</em> record, not just the first one.
        Put quotes around values that have commas, quotes or line breaks. If a person will open the file in Excel, make
        a real <code>.xlsx</code> file so IDs and leading zeros stay correct.
      </p>

      <h2>Nested objects: turn them into columns</h2>
      <p>
        CSV is a flat grid. So objects inside objects must become columns. The common way is to join the key names with
        a dot:
      </p>
      <pre><code>{`{ "id": 1, "address": { "city": "London", "country": "UK" } }

id,address.city,address.country
1,London,UK`}</code></pre>
      <p>
        This keeps every value, and you can still see the structure. Later, you can turn the dot names back into nested
        JSON. This step is called <strong>flattening</strong>.
      </p>
      <p>
        The <Link href="/json-flatten">Flatten JSON</Link> tool shows you what the keys will look like. You can also
        pick a different separator instead of the dot.
      </p>

      <h2>Arrays: choose one way to handle them</h2>
      <p>
        There is no single right way to put a list (an array) into one CSV row. Here are the three common choices:
      </p>
      <ul>
        <li>
          <strong>One column per item</strong> — <code>tags.0</code>, <code>tags.1</code>… This works well for short
          lists that always have the same length. It is hard to use when the lengths change.
        </li>
        <li>
          <strong>JSON text in one cell</strong> — <code>["math","poetry"]</code>. Nothing is lost, and it is small. But
          the program that gets the file has to read the JSON text.
        </li>
        <li>
          <strong>One row per item</strong> — this is also called “exploding” the array. You repeat the other fields on
          every row. This is best for looking at the data in a spreadsheet or a report tool. But you get more rows than
          records.
        </li>
      </ul>
      <p>
        Choose one way on purpose, and write down which one you used. The person who imports the file needs to know.
      </p>

      <h2>Missing keys: include every column</h2>
      <p>
        Sometimes only some records have a field. The header must still include that field. The other rows just get an
        empty cell.
      </p>
      <p>
        Some converters build the header from the first record only. They drop later fields without any warning. So
        check your columns. The number of columns should match the number of different keys across <em>all</em>{' '}
        records.
      </p>

      <h2>Quotes: follow RFC 4180</h2>
      <p>
        RFC 4180 is the common standard for CSV files. It has a few rules for values:
      </p>
      <ul>
        <li>If a value has a comma, a double quote or a line break, put double quotes around it.</li>
        <li>If a value has a double quote inside, write that quote twice.</li>
      </ul>
      <p>
        For example: <code>"Coined ""debugging"""</code>.
      </p>
      <p>
        Many people write their own code with <code>join(',')</code>. This is the most common reason a CSV file opens
        with its columns in the wrong place.
      </p>

      <h2>Spreadsheet problems to watch for</h2>
      <h3>Leading zeros</h3>
      <p>
        ZIP codes, phone numbers and product codes can start with zero, like <code>02134</code>. When Excel opens a CSV,
        it guesses this column holds numbers. So it removes the leading zero.
      </p>
      <p>
        You can fix this in two ways. Import the CSV with Excel’s data import tool and set the column type to Text. Or
        skip CSV and make a real <code>.xlsx</code> file that stores the cell as text.
      </p>
      <h3>Long numbers</h3>
      <p>
        Excel keeps only the first 15 digits of a number. So a 19-digit order ID turns into <code>1.23457E+18</code>. The last
        digits become zeros. Once you save the file, those digits are gone for good.
      </p>
      <p>
        Store long IDs like this as text. JavaScript has a similar problem when it reads JSON. See{' '}
        <Link href="/blog/json-big-numbers">why JSON.parse changes big numbers</Link>.
      </p>
      <h3>Commas, semicolons and your region</h3>
      <p>
        In many European countries, the comma is used in decimal numbers, like 3,5. So Excel there expects a semicolon
        between columns, not a comma.
      </p>
      <p>
        If your CSV opens with everything in column A, export it again. This time, use a semicolon as the separator.
      </p>
      <h3>Accents and emoji</h3>
      <p>
        <strong>UTF-8</strong> is the most common way to store text with accents and emoji. But Excel does not always
        notice that a CSV file uses UTF-8. Then “café” can show up as “cafÃ©”.
      </p>
      <p>
        To fix it, import the file from the Data tab and choose UTF-8. Or use an <code>.xlsx</code> file, which does not
        have this problem.
      </p>

      <h2>CSV or Excel?</h2>
      <p>
        Use CSV when another program will read the file. For example, a database import, a data pipeline or a script.
      </p>
      <p>
        Use a real Excel file when a person will open it. Excel files keep the type of each cell. They have no problems
        with text encoding or separators. And long IDs stay exact.
      </p>
      <p>
        On JSONPilot, <Link href="/json-to-csv">JSON to CSV</Link> turns nested objects into columns. It builds the
        header from every record, and it quotes values the right way.
      </p>
      <p>
        <Link href="/json-to-excel">JSON to Excel</Link> makes a real <code>.xlsx</code> file. It stores IDs longer than
        15 digits as text. Both tools run in your browser, so your data is never uploaded.
      </p>

      <h2>Common questions</h2>

      <h3>Can CSV hold nested JSON?</h3>
      <p>
        Not directly, because CSV is a flat grid. You have to turn nested objects into columns with dot names. Or you can
        put the nested part as JSON text in one cell.
      </p>

      <h3>Why are some of my fields missing from the CSV?</h3>
      <p>
        Your converter probably built the header from the first record only. Fields that appear only in later records
        get lost. Use a tool that reads the keys from every record.
      </p>

      <h3>Why does Excel remove the zero at the start of my numbers?</h3>
      <p>
        Excel thinks the column holds numbers, and numbers don’t start with zero. Import the column as Text, or use a
        real <code>.xlsx</code> file that stores the value as text.
      </p>

      <h3>Why does my long ID look like 1.23457E+18 in Excel?</h3>
      <p>
        Excel keeps only the first 15 digits of a number, so it rounds longer numbers. Store long IDs as text to keep every digit.
      </p>
    </>
  );
}
