import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'what-is-json',
  title: 'What Is JSON and What Is It Used For?',
  description: 'What is JSON? An easy guide to what JSON is, what it looks like, its rules and where it is used, with simple examples.',
  date: '2026-11-23',
  readingMinutes: 6,
  tags: ['Basics', 'Beginners'],
  tools: ['json-viewer', 'json-formatter', 'json-validator'],
};

export default function Post() {
  return (
    <>
      <p>
        If you work with websites, apps or data, you will see JSON everywhere. It is in API responses, settings files
        and data downloads. The good news is that JSON is simple. You can learn the basics in a few minutes.
      </p>
      <p>
        This guide explains what JSON is, what it looks like and the few rules it follows. You don’t need any coding
        experience.
      </p>

      <p>
        <strong>Quick answer:</strong> JSON (JavaScript Object Notation) is a simple text format for storing and sending
        data. It writes data as names with values, and as lists. Both people and computers can read it easily.
      </p>

      <h2>What does JSON stand for?</h2>
      <p>
        JSON stands for <em>JavaScript Object Notation</em>. The name comes from JavaScript, the language that runs in
        web pages. JSON borrows its style from the way JavaScript writes data.
      </p>
      <p>
        But JSON is not tied to JavaScript. Almost every programming language can read and write it, including Python,
        Java, C#, Go and PHP. That is a big reason it is so popular.
      </p>
      <p>
        A JSON file is a plain text file. Its name usually ends in <code>.json</code>. When JSON is sent over the web, it
        gets the label <code>application/json</code>. Then the program on the other end knows what it is getting.
      </p>

      <h2>What does JSON look like?</h2>
      <p>Here is a small example. It describes one person:</p>
      <pre><code>{`{
  "name": "Maria",
  "age": 34,
  "isMember": true,
  "languages": ["English", "Spanish"],
  "address": {
    "city": "Madrid",
    "country": "Spain"
  },
  "phone": null
}`}</code></pre>
      <p>Even if you have never seen JSON before, you can probably read this. Let’s go through the parts.</p>
      <ul>
        <li>
          <strong>Curly braces</strong> <code>{'{ }'}</code> hold an <em>object</em>. An object is a group of named
          values.
        </li>
        <li>
          <strong>Keys</strong> are the names on the left, like <code>{`"name"`}</code>. A key is always text in double
          quotes.
        </li>
        <li>
          <strong>Values</strong> come after the colon, like <code>{`"Maria"`}</code> or <code>34</code>.
        </li>
        <li>
          <strong>Square brackets</strong> <code>[ ]</code> hold an <em>array</em>. An array is an ordered list of
          values.
        </li>
        <li>
          <strong>Commas</strong> separate each pair, and each item in a list.
        </li>
      </ul>
      <p>
        Objects and arrays can sit inside each other. In the example, <code>address</code> is an object inside the main
        object. This is called <em>nesting</em>. It lets JSON describe detailed data in a neat way.
      </p>

      <h2>What kinds of values can JSON hold?</h2>
      <p>JSON has only six types of value:</p>
      <ul>
        <li>
          <strong>String</strong>: text in double quotes, like <code>{`"Madrid"`}</code>.
        </li>
        <li>
          <strong>Number</strong>: a whole or decimal number, like <code>34</code> or <code>9.99</code>.
        </li>
        <li>
          <strong>Boolean</strong>: <code>true</code> or <code>false</code>.
        </li>
        <li>
          <strong>Null</strong>: <code>null</code>, which means “no value”.
        </li>
        <li>
          <strong>Array</strong>: a list in square brackets.
        </li>
        <li>
          <strong>Object</strong>: named values in curly braces.
        </li>
      </ul>
      <p>
        That’s the whole list. There is no special type for dates, for example. Our guide to{' '}
        <Link href="/blog/json-data-types">JSON data types</Link> explains each one in more detail.
      </p>

      <h2>What are the rules of JSON?</h2>
      <p>
        JSON is strict. One small mistake can stop a program from reading the whole file. These are the rules people
        break most often:
      </p>
      <ol>
        <li>
          Keys must be in double quotes. <code>{`{ name: "Maria" }`}</code> is not valid JSON.
        </li>
        <li>Strings must use double quotes, not single quotes.</li>
        <li>There is no comma after the last item in an object or array.</li>
        <li>There are no comments. You can’t add notes inside the data.</li>
        <li>
          <code>true</code>, <code>false</code> and <code>null</code> are always written in lowercase.
        </li>
      </ol>
      <p>
        If a file breaks any of these rules, it is called <em>invalid</em>. To check your JSON, paste it into the{' '}
        <Link href="/json-validator">JSON Validator</Link>. It shows the line and column of an error. It also explains
        the error in plain English. For a list of usual mistakes, see{' '}
        <Link href="/blog/common-json-errors">the most common JSON errors</Link>.
      </p>

      <h2>Where is JSON used?</h2>
      <p>JSON is small, easy to read and supported almost everywhere. You will find it in many places:</p>
      <ul>
        <li>
          <strong>APIs.</strong> An API (application programming interface) is a way for programs to talk to each other.
          An app may ask a server for data, such as the weather. The answer often comes back as JSON.
        </li>
        <li>
          <strong>Settings files.</strong> Many tools keep their settings in JSON. For example, JavaScript projects have
          a file called <code>package.json</code>.
        </li>
        <li>
          <strong>Data downloads.</strong> Many apps and services let you download your data as JSON files.
        </li>
        <li>
          <strong>Databases.</strong> Some databases store each record as a JSON-like document. Many others can store
          JSON in a column.
        </li>
        <li>
          <strong>AI tools.</strong> Chatbots and other AI models are often asked to reply in JSON, so a program can use
          the answer.
        </li>
      </ul>

      <h2>How is JSON different from XML and YAML?</h2>
      <p>
        JSON is not the only data format. XML is an older format that uses tags, a bit like HTML. YAML is often used for
        settings files. It uses indentation (spaces at the start of a line) instead of brackets.
      </p>
      <p>
        JSON is usually shorter than XML and stricter than YAML. To compare them side by side, read{' '}
        <Link href="/blog/json-vs-xml">JSON vs XML</Link> and{' '}
        <Link href="/blog/json-vs-yaml">JSON vs YAML</Link>.
      </p>

      <h2>How can I read JSON more easily?</h2>
      <p>
        Small JSON is easy to read. But real JSON is often long. It may also be all on one line, with no spaces. That is
        very hard for people to follow. There are two simple fixes:
      </p>
      <ul>
        <li>
          The <Link href="/json-formatter">JSON Formatter</Link> adds line breaks and indentation (spaces at the start of
          each line). This makes the structure clear.
        </li>
        <li>
          The <Link href="/json-viewer">JSON Viewer</Link> shows the data as a tree. You can open and close each object
          and array, and see how many items each one holds.
        </li>
      </ul>
      <p>Both tools are free and run in your browser.</p>

      <h2>Common questions</h2>

      <h3>Is JSON a programming language?</h3>
      <p>No. JSON is a data format, not a language. It can’t run code or make decisions. It only describes data.</p>

      <h3>How do I open a JSON file?</h3>
      <p>
        A JSON file is plain text, so any text editor can open it, such as Notepad or VS Code. For an easier view, open it
        in a JSON viewer that shows the data as a tree. Our guide on{' '}
        <Link href="/blog/how-to-open-json-file">how to open a JSON file</Link> covers Windows, Mac and phones.
      </p>

      <h3>Is JSON the same as a JavaScript object?</h3>
      <p>
        No, but they look alike. JSON is text with stricter rules. Keys need double quotes, and things like functions and
        comments are not allowed. In JavaScript, <code>JSON.parse()</code> turns JSON text into an object.
      </p>

      <h3>Can JSON have comments?</h3>
      <p>
        No. Standard JSON does not allow comments. Some tools accept a different form called JSONC (JSON with Comments).
        But normal JSON readers reject it. See <Link href="/blog/json-comments">JSON and comments</Link> for other ways
        to add notes.
      </p>
    </>
  );
}
