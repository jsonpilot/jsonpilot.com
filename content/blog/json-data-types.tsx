import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'json-data-types',
  title: 'What Are the 6 JSON Data Types?',
  description: 'JSON has six data types: string, number, boolean, null, array and object. See each one with examples, what is not allowed, and how to store dates.',
  date: '2026-11-23',
  readingMinutes: 6,
  tags: ['Basics', 'Data Types'],
  tools: ['json-validator', 'json-viewer', 'json-formatter'],
};

export default function Post() {
  return (
    <>
      <p>
        JSON can only hold a few kinds of values. That is one reason it is so simple. It is also why almost every
        programming language can read it.
      </p>
      <p>
        But it also means some things you use in code have no place in JSON. Dates and <code>undefined</code> are two
        examples.
      </p>
      <p>
        This guide shows every JSON data type with examples. It also covers what is not allowed, and how people usually
        store dates.
      </p>

      <p>
        <strong>Quick answer:</strong> JSON has six data types: string, number, boolean (<code>true</code> or{' '}
        <code>false</code>), <code>null</code>, array and object. Other things are not allowed in standard JSON. This
        includes dates, <code>undefined</code>, <code>NaN</code> and comments.
      </p>

      <p>Here is one small example that uses all six:</p>
      <pre><code>{`{
  "title": "Blue T-shirt",
  "price": 19.99,
  "inStock": true,
  "discount": null,
  "sizes": ["S", "M", "L"],
  "maker": { "name": "Acme", "country": "PT" }
}`}</code></pre>
      <p>
        Tip: does your JSON come on one long line? Paste it into the <Link href="/json-formatter">JSON Formatter</Link>.
        It puts each value on its own line.
      </p>

      <h2>1. String</h2>
      <p>A string is text. In JSON, a string must have double quotes around it.</p>
      <pre><code>{`"Hello, world"
"café ☕"
"She said \\"hi\\""
"Line one\\nLine two"`}</code></pre>
      <p>
        Some characters need an <em>escape</em>. An escape is a backslash followed by a code:
      </p>
      <ul>
        <li>
          <code>{`\\"`}</code> for a double quote inside the string
        </li>
        <li>
          <code>{`\\\\`}</code> for a backslash
        </li>
        <li>
          <code>{`\\n`}</code> for a new line, and <code>{`\\t`}</code> for a tab
        </li>
        <li>
          <code>{`\\u00e9`}</code> for any character by its Unicode number (here, é)
        </li>
      </ul>
      <p>
        Single quotes are not allowed, so <code>{`'hello'`}</code> is not valid. Letters from any language are fine as
        they are. So are emoji.
      </p>

      <h2>2. Number</h2>
      <p>
        JSON has one number type. It covers whole numbers and decimals. They can be positive or negative:
      </p>
      <pre><code>{`42
-7
3.14
0.5
1.5e3`}</code></pre>
      <p>
        The last one uses <em>scientific notation</em>, a short way to write big or small numbers.{' '}
        <code>1.5e3</code> means 1.5 × 1000, which is 1500.
      </p>
      <p>JSON numbers have a few strict rules:</p>
      <ul>
        <li>
          No zeros at the start: <code>007</code> is not valid. Use <code>7</code>. If the zeros matter, as in a ZIP
          code, use the string <code>{`"007"`}</code>.
        </li>
        <li>
          A decimal point needs a digit on both sides. Write <code>0.5</code>, not <code>.5</code>. Write{' '}
          <code>5.0</code> or <code>5</code>, not <code>5.</code>
        </li>
        <li>
          No plus sign at the start. No hex numbers like <code>0xFF</code>.
        </li>
        <li>
          No <code>NaN</code> or <code>Infinity</code>.
        </li>
      </ul>
      <p>
        Don’t put numbers in quotes unless you want them to be text. <code>{`"42"`}</code> is a string, not a number.
      </p>
      <p>
        JSON itself has no size limit for numbers, but many programs do. JavaScript, for example, can’t store every whole
        number above 9,007,199,254,740,991 exactly. Larger IDs can get rounded.
      </p>
      <p>
        Read <Link href="/blog/json-big-numbers">why big numbers break in JSON</Link> to learn more and see the fixes.
      </p>

      <h2>3. Boolean</h2>
      <p>
        A boolean is a yes/no value. It is either <code>true</code> or <code>false</code>. It is always in lowercase,
        with no quotes.
      </p>
      <pre><code>{`{ "isAdmin": false, "emailVerified": true }`}</code></pre>
      <p>
        <code>True</code>, <code>FALSE</code> and <code>{`"true"`}</code> are all wrong here. The first two are not valid
        JSON. The last one is valid, but it is a string, not a boolean.
      </p>
      <p>
        Python’s <code>True</code> and <code>False</code> often get into JSON by mistake. This happens when someone prints
        a Python dictionary instead of converting it with <code>json.dumps()</code>.
      </p>

      <h2>4. Null</h2>
      <p>
        <code>null</code> means “no value” or “empty on purpose”. It is written in lowercase, with no quotes.
      </p>
      <pre><code>{`{ "middleName": null }`}</code></pre>
      <p>
        A key set to <code>null</code> is not the same as a missing key. <code>null</code> says “this field exists, but it
        has no value”. A missing key says nothing at all. Many APIs treat these two cases differently.
      </p>

      <h2>5. Array</h2>
      <p>An array is a list of values in order. It goes inside square brackets, with commas between the values.</p>
      <pre><code>{`["red", "green", "blue"]
[1, 2, 3]
[]
[{ "id": 1 }, { "id": 2 }]`}</code></pre>
      <p>
        Order matters in an array. The first item stays first. An array can be empty. It can even mix types, like{' '}
        <code>{`[1, "two", true]`}</code>.
      </p>
      <p>
        Mixed arrays are valid. But code is usually easier to write when every item has the same type.
      </p>

      <h2>6. Object</h2>
      <p>
        An object is a group of key–value pairs inside curly braces. Each key is a string in double quotes. A colon and a
        value come after it.
      </p>
      <pre><code>{`{
  "name": "Ada",
  "age": 36,
  "address": { "city": "London" }
}`}</code></pre>
      <p>
        A value can be any JSON type. It can even be another object or an array. This is called <em>nesting</em>.
      </p>
      <p>
        Keys should be unique inside one object. If a key appears twice, most JSON readers keep only the last value. They
        do this without any warning.
      </p>
      <p>
        JSON with many levels can be hard to follow. The <Link href="/json-viewer">JSON Viewer</Link> shows it as a tree.
        Strings, numbers, booleans and null each get a different colour. So you can see each type quickly.
      </p>

      <h2>What is not allowed in JSON?</h2>
      <p>These things are common in code, but they are not valid JSON:</p>
      <ul>
        <li>
          <strong>undefined.</strong> Use <code>null</code>, or leave the key out. JavaScript’s{' '}
          <code>JSON.stringify()</code> removes keys whose value is <code>undefined</code>.
        </li>
        <li>
          <strong>NaN and Infinity.</strong> <code>JSON.stringify()</code> writes them as <code>null</code>. Choose how to
          store them yourself, for example as <code>null</code> or as a string.
        </li>
        <li>
          <strong>Comments.</strong> JSON has no way to write comments. See{' '}
          <Link href="/blog/json-comments">JSON and comments</Link> for other ways to add notes.
        </li>
        <li>
          <strong>Single quotes and keys without quotes.</strong> <code>{`{ name: 'Ada' }`}</code> is a JavaScript
          object, not JSON.
        </li>
        <li>
          <strong>Extra commas at the end.</strong> There is no comma after the last item.
        </li>
        <li>
          <strong>Functions, dates and other special types.</strong> JSON only stores plain data.
        </li>
      </ul>
      <p>
        Not sure if your JSON follows the rules? Paste it into the <Link href="/json-validator">JSON Validator</Link>. It
        shows the line and column of a problem. It also explains the problem in plain English.
      </p>

      <h2>How are dates stored in JSON?</h2>
      <p>
        JSON has no date type. Most people store a date as a string in <em>ISO 8601</em> format. ISO 8601 is a world
        standard for writing dates and times:
      </p>
      <pre><code>{`{
  "birthday": "1990-04-15",
  "createdAt": "2026-11-23T14:30:00Z"
}`}</code></pre>
      <p>
        The <code>T</code> separates the date from the time. The <code>Z</code> means the time is in UTC. Do all your
        dates use this same format and time zone? Then they even sort in the right order as text.
      </p>
      <p>
        In JavaScript, <code>JSON.stringify()</code> turns a <code>Date</code> into this format for you. But{' '}
        <code>JSON.parse()</code> does not turn it back. You get a string, and you need to change it into a date
        yourself:
      </p>
      <pre><code>{`const json = JSON.stringify({ createdAt: new Date() });
// '{"createdAt":"2026-11-23T14:30:00.000Z"}'

const data = JSON.parse(json);
const createdAt = new Date(data.createdAt);`}</code></pre>
      <p>
        In Python, <code>json.dumps()</code> gives an error if you pass it a <code>datetime</code> object. Call{' '}
        <code>.isoformat()</code> on it first to turn it into a string.
      </p>
      <p>
        Another choice is a <em>Unix timestamp</em>. This is the number of seconds (or milliseconds) since 1 January 1970,
        stored as a number.
      </p>
      <p>
        It is short, but hard for people to read. You also need to know if it counts seconds or milliseconds.
      </p>

      <h2>How do JSON types match your programming language?</h2>
      <ul>
        <li>
          <strong>JavaScript:</strong> object → object, array → array, string → string, number → number, true/false →
          boolean, null → null.
        </li>
        <li>
          <strong>Python:</strong> object → dict, array → list, string → str, number → int or float, true/false →
          True/False, null → None.
        </li>
      </ul>

      <h2>Common questions</h2>

      <h3>How many data types does JSON have?</h3>
      <p>
        Six: string, number, boolean, null, array and object. The first four are simple values. Arrays and objects hold
        other values.
      </p>

      <h3>Does JSON have a date type?</h3>
      <p>
        No. Dates are usually stored as ISO 8601 strings, like <code>{`"2026-11-23T14:30:00Z"`}</code>. Your code turns
        them into real dates after it reads the JSON.
      </p>

      <h3>Does JSON tell whole numbers and decimals apart?</h3>
      <p>
        Not in JSON itself. There is just one number type. The program that reads the JSON decides what{' '}
        <code>3</code> becomes: a whole number or a decimal.
      </p>

      <h3>Can a JSON document be just a string or a number?</h3>
      <p>
        Yes. Under the current JSON standard, any single value is valid JSON on its own. Examples are{' '}
        <code>{`"hello"`}</code> and <code>42</code>. Most real files use an object or an array at the top level.
      </p>
    </>
  );
}
