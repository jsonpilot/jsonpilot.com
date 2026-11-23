import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'import-json-into-sql',
  title: 'How to Import JSON into a SQL Database?',
  description: 'How to import JSON into a SQL database: turn objects into rows, create the table, handle nested data, escape quotes and insert many rows fast.',
  date: '2026-11-23',
  readingMinutes: 7,
  tags: ['SQL', 'Databases', 'Conversion'],
  tools: ['json-to-sql', 'sql-to-json', 'json-flatten'],
};

export default function Post() {
  return (
    <>
      <p>
        APIs and exports give you data as JSON. But sometimes you want to filter, join and count that data. Then a SQL
        database is often a better place for it. So how do you move the data from JSON into SQL?
      </p>
      <p>
        This guide shows the whole process. You will turn JSON into rows and create the table. You will also handle
        nested data, escape values safely and load many rows quickly.
      </p>

      <p>
        <strong>Quick answer:</strong> Each object in your JSON array becomes one row, and each key becomes a column.
        Create a table with matching columns. Then add the rows with <code>INSERT</code> statements. You can turn nested
        objects into extra columns, or keep them in a JSON column.
      </p>

      <h2>How does JSON map to a SQL table?</h2>
      <p>
        The easiest JSON to import is an <strong>array of objects</strong>. Every object has about the same keys:
      </p>
      <pre><code>{`[
  { "id": 1, "name": "Ada", "email": "ada@example.com", "active": true },
  { "id": 2, "name": "Sam", "email": "sam@example.com", "active": false }
]`}</code></pre>
      <p>Here is how the parts match up:</p>
      <ul>
        <li>The array becomes a <strong>table</strong>.</li>
        <li>Each object becomes a <strong>row</strong>.</li>
        <li>Each key becomes a <strong>column</strong>.</li>
      </ul>
      <p>
        Sometimes your data is one object with the array inside it, like <code>{`{"users": [...]}`}</code>. Then import
        the inner array. If some objects don’t have a key, that column is just <code>NULL</code> (empty) for them.
      </p>

      <h2>Step 1: Create the table</h2>
      <p>
        A <code>CREATE TABLE</code> statement tells the database the name and type of each column. For the example
        above:
      </p>
      <pre><code>{`CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name TEXT,
  email TEXT,
  active BOOLEAN
);`}</code></pre>
      <p>
        You can write this by hand. Or the <Link href="/json-to-sql">JSON to SQL converter</Link> can write it for you.
        It looks at every row to choose the column types:
      </p>
      <ul>
        <li>Whole numbers become <code>INTEGER</code> or <code>BIGINT</code>.</li>
        <li>Decimal numbers become <code>NUMERIC</code>.</li>
        <li>
          True and false become <code>BOOLEAN</code> (<code>BIT</code> on SQL Server).
        </li>
        <li>Everything else becomes <code>TEXT</code>.</li>
      </ul>
      <p>
        You pick the SQL dialect (the version of SQL your database uses): PostgreSQL, MySQL, SQLite or SQL Server.
      </p>
      <p>Then check the result. A converter can’t know everything about your data:</p>
      <ul>
        <li>
          Add a primary key (the column that gives each row a unique ID). Add <code>NOT NULL</code> where a value must
          always be there.
        </li>
        <li>
          JSON has no date type, so dates come in as text. Change those columns to <code>DATE</code> or{' '}
          <code>TIMESTAMP</code> if you want to sort and filter by date.
        </li>
        <li>
          Large IDs need <code>BIGINT</code>. In some languages, they can lose digits before they even reach the
          database. See <Link href="/blog/json-big-numbers">big numbers in JSON</Link>.
        </li>
      </ul>

      <h2>Step 2: Make the INSERT statements</h2>
      <p>Each row becomes an <code>INSERT</code>. Several rows can share one statement:</p>
      <pre><code>{`INSERT INTO users (id, name, email, active) VALUES
  (1, 'Ada', 'ada@example.com', TRUE),
  (2, 'Sam', 'sam@example.com', FALSE);`}</code></pre>
      <p>
        In the converter, paste your array. Set the table name and the dialect. Then choose if you want the{' '}
        <code>CREATE TABLE</code> statement too.
      </p>
      <p>
        Copy the SQL, or download it as a <code>.sql</code> file. Then run it with your database program.
      </p>
      <p>
        Do you want to check the result, or go the other way? The{' '}
        <Link href="/sql-to-json">SQL to JSON converter</Link> turns <code>INSERT</code> statements, or a dump file, back
        into a JSON array.
      </p>

      <h2>How do you escape quotes safely?</h2>
      <p>
        In SQL, text values go inside single quotes. So a name with an apostrophe, like O’Brien, ends the text too early.
        This breaks the statement.
      </p>
      <p>The standard fix is to write the quote twice:</p>
      <pre><code>{`INSERT INTO users (name) VALUES ('O''Brien');`}</code></pre>
      <p>Watch out for a few more things:</p>
      <ul>
        <li>
          <strong>Column names.</strong> Keys like <code>order</code> or <code>user-id</code> are not plain SQL names. You
          must put quotes around them. Use <code>{`"order"`}</code> in PostgreSQL and SQLite, <code>{'`order`'}</code> in
          MySQL, and <code>[order]</code> in SQL Server.
        </li>
        <li>
          <strong>Backslashes in MySQL.</strong> By default, MySQL treats a backslash inside text as an escape character.
          So a value like <code>{'C:\\new'}</code> needs care.
        </li>
      </ul>
      <p>
        The JSON to SQL converter escapes quotes in values. It also quotes column names the way each dialect expects.
      </p>
      <p>
        Do you load JSON from your own code? Then don’t glue values into the SQL text yourself. Use{' '}
        <strong>parameters</strong> instead. These are placeholders that the database driver fills in safely.
      </p>
      <p>
        Parameters also protect you from SQL injection. This is an attack where someone sends special text that changes
        what your query does. Here is an example in Python with SQLite:
      </p>
      <pre><code>{`import json, sqlite3

rows = json.load(open("users.json"))
db = sqlite3.connect("app.db")
db.executemany(
    "INSERT INTO users (id, name, email, active) VALUES (?, ?, ?, ?)",
    [(r["id"], r["name"], r.get("email"), r["active"]) for r in rows],
)
db.commit()`}</code></pre>
      <p>
        Each driver uses its own placeholder. <code>sqlite3</code> uses <code>?</code>, but <code>psycopg</code> for
        PostgreSQL uses <code>%s</code>.
      </p>

      <h2>What do you do with nested JSON?</h2>
      <p>Real data is often not flat. Look at this row:</p>
      <pre><code>{`{ "id": 1, "name": "Ada", "address": { "city": "London", "zip": "N1 9GU" } }`}</code></pre>
      <p>You have two main choices.</p>

      <h3>Option 1: Flatten it into columns</h3>
      <p>
        <strong>Flattening</strong> turns nested keys into one-level names. So <code>address.city</code> becomes its own
        column.
      </p>
      <p>
        The <Link href="/json-flatten">Flatten JSON tool</Link> does this, and you can choose the separator. The JSON to
        SQL converter also has a “Flatten nested” option. It gives you one column for each nested field.
      </p>
      <p>
        Flatten when you often filter, sort or join on those fields. Columns are the fastest and simplest thing to query.
      </p>
      <p>
        Lists of items are different, like the lines of an order. They usually go in a second table. That table has one
        row per item and a column that points back to the parent row.
      </p>

      <h3>Option 2: Store it in a JSON column</h3>
      <p>Most databases can store JSON in a column. You can still search inside it:</p>
      <ul>
        <li>
          <strong>PostgreSQL</strong> has <code>json</code> and <code>jsonb</code>. Use <code>jsonb</code> in most cases.
          It is stored in a ready-to-use binary form. It is faster to query, and you can add an index to it. But it does
          not keep the key order, spaces or duplicate keys.
        </li>
        <li>
          <strong>MySQL</strong> has a <code>JSON</code> type. It checks that the value is valid JSON when you insert it.
        </li>
        <li>
          <strong>SQLite</strong> stores JSON as text. It has functions like <code>json_extract()</code> to read it.
        </li>
        <li>
          <strong>SQL Server</strong> can store JSON in an <code>NVARCHAR</code> column. It reads it with functions such
          as <code>JSON_VALUE</code> and <code>OPENJSON</code>.
        </li>
      </ul>
      <p>
        By default, the JSON to SQL converter stores nested values as JSON text. On PostgreSQL, it uses{' '}
        <code>JSONB</code>. Reading a value back looks like this:
      </p>
      <pre><code>{`-- PostgreSQL
SELECT address->>'city' FROM users;

-- MySQL
SELECT address->>'$.city' FROM users;`}</code></pre>
      <p>
        Choose a JSON column when the shape changes from row to row. It is also good when you mostly just need to keep
        the data.
      </p>
      <p>
        Many tables use both. They have normal columns for the fields you search on, and a JSON column for the rest.
      </p>

      <h2>How do you insert many rows quickly?</h2>
      <p>
        One <code>INSERT</code> per row works, but it is slow for large files. A few simple habits help a lot:
      </p>
      <ul>
        <li>
          <strong>Put rows in batches.</strong> Put many rows in one <code>INSERT</code>, like in Step 2. A good place to
          start is a few hundred to a few thousand rows per statement. SQL Server allows at most 1,000 rows in one{' '}
          <code>VALUES</code> list.
        </li>
        <li>
          <strong>Use one transaction.</strong> Put <code>BEGIN;</code> before the inserts and <code>COMMIT;</code> after
          them. The database then saves everything at once, not after every statement. And if a row fails, nothing is
          half-loaded.
        </li>
        <li>
          <strong>Use the bulk loader for really big files.</strong> PostgreSQL’s <code>COPY</code> and MySQL’s{' '}
          <code>LOAD DATA</code> are much faster than <code>INSERT</code>. They usually read CSV, so convert your JSON
          first. See <Link href="/blog/json-to-csv-without-losing-data">JSON to CSV without losing data</Link>.
        </li>
      </ul>

      <h2>Common questions</h2>

      <h3>Can PostgreSQL import a JSON file directly?</h3>
      <p>
        Yes, in a way. You can load the whole file into one <code>jsonb</code> value. Then turn the array into rows with
        functions such as <code>jsonb_array_elements()</code> or <code>jsonb_to_recordset()</code>.
      </p>

      <h3>Can MySQL turn a JSON array into rows?</h3>
      <p>
        Yes. MySQL 8.0 has a <code>JSON_TABLE()</code> function. It turns a JSON array into a table. You can select from
        it or insert from it.
      </p>

      <h3>What is the difference between JSON and JSONB in PostgreSQL?</h3>
      <p>
        <code>json</code> stores the text exactly as you gave it. <code>jsonb</code> stores a ready-to-use version. It is
        faster to query and can have an index. But it drops the key order, spaces and duplicate keys.
      </p>

      <h3>Should I store JSON in a database at all?</h3>
      <p>
        It is fine for data that changes shape, or that you rarely search. For fields you often filter or join on,
        normal columns are simpler and faster.
      </p>
    </>
  );
}
