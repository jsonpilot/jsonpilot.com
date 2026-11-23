import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'how-to-format-json',
  title: 'How to Format and Pretty Print JSON?',
  description: 'How to format JSON so it’s easy to read: pretty print online, in VS Code, with JSON.stringify in JavaScript, json.dumps in Python or the command line.',
  date: '2026-11-23',
  readingMinutes: 5,
  tags: ['Formatting', 'JavaScript', 'Python'],
  tools: ['json-formatter', 'json-pretty-print', 'json-minifier'],
};

export default function Post() {
  return (
    <>
      <p>
        JSON from an API or a log file often comes as one long line. That is fine for computers. But it is very hard for
        people to read. Formatting fixes it.
      </p>
      <p>
        This guide shows you how to format JSON in a few seconds. You can do it online, in VS Code, in JavaScript, in
        Python or on the command line.
      </p>

      <p>
        <strong>Quick answer:</strong> To format JSON, add line breaks and indentation so each value is on its own line.
        Paste it into an online JSON formatter. Or, in code, use <code>JSON.stringify(data, null, 2)</code> in
        JavaScript or <code>json.dumps(data, indent=2)</code> in Python.
      </p>

      <h2>What does it mean to format JSON?</h2>
      <p>
        Formatting is also called <em>pretty printing</em> or <em>beautifying</em>. It changes only the layout of the
        JSON. It adds:
      </p>
      <ul>
        <li>
          <strong>Line breaks</strong>, so each key and value starts on a new line.
        </li>
        <li>
          <strong>Indentation</strong>, which means spaces at the start of each line. Deeper levels get more spaces, so
          you can see what sits inside what.
        </li>
      </ul>
      <p>The data itself does not change. Here is the same JSON before and after:</p>
      <pre><code>{`{"id":7,"name":"Desk lamp","tags":["home","light"],"stock":{"shop":3,"online":12}}`}</code></pre>
      <pre><code>{`{
  "id": 7,
  "name": "Desk lamp",
  "tags": [
    "home",
    "light"
  ],
  "stock": {
    "shop": 3,
    "online": 12
  }
}`}</code></pre>
      <p>
        The opposite of formatting is <em>minifying</em>. That means you remove all the extra spaces and line breaks.
        This makes the file smaller.
      </p>

      <h2>How to format JSON online</h2>
      <p>The fastest way is an online formatter. There is nothing to install.</p>
      <ol>
        <li>
          Open the <Link href="/json-formatter">JSON Formatter</Link>.
        </li>
        <li>
          Paste your JSON, or upload a <code>.json</code> file.
        </li>
        <li>
          Pick 2 spaces, 4 spaces or tabs. Then click <strong>Format</strong>, or press Ctrl + Shift + F.
        </li>
        <li>Copy the result or download it. Ctrl + Z undoes the formatting.</li>
      </ol>
      <p>
        You can also turn on <strong>Sort keys</strong> to put every object’s keys in A to Z order. This helps when you
        compare two versions of a file.
      </p>
      <p>
        Do you just want to make a one-line API response easy to read? The{' '}
        <Link href="/json-pretty-print">JSON Pretty Print</Link> page opens the same editor. It keeps long numbers exactly
        as written.
      </p>
      <p>
        Formatting only works on valid JSON. If your JSON has a mistake, such as a missing comma, fix that first. Our
        guide on <Link href="/blog/how-to-validate-json">how to validate JSON</Link> shows how to find the problem.
      </p>

      <h2>How to format JSON in VS Code</h2>
      <ol>
        <li>Open the JSON file in VS Code.</li>
        <li>
          Right-click in the editor and choose <strong>Format Document</strong>.
        </li>
        <li>Or use the shortcut: Shift + Alt + F on Windows, Shift + Option + F on Mac, or Ctrl + Shift + I on Linux.</li>
      </ol>
      <p>
        Did you paste JSON into a new, unsaved tab? Then first tell VS Code it is JSON. Click the language name in the
        bottom-right corner. It may say “Plain Text”. Then choose JSON.
      </p>

      <h2>How to pretty print JSON in JavaScript</h2>
      <p>
        <code>JSON.stringify()</code> turns a value into JSON text. Its third argument sets the indentation:
      </p>
      <pre><code>{`const data = { id: 7, name: "Desk lamp", tags: ["home", "light"] };

// 2 spaces
console.log(JSON.stringify(data, null, 2));

// tabs
console.log(JSON.stringify(data, null, "\\t"));`}</code></pre>
      <p>
        The second argument, <code>null</code>, means “keep every property”. Do you start with JSON text, not an object?
        Then read it with <code>JSON.parse()</code> first:
      </p>
      <pre><code>{`const pretty = JSON.stringify(JSON.parse(text), null, 2);`}</code></pre>
      <p>
        One warning: <code>JSON.parse()</code> stores numbers as JavaScript numbers. So very long whole numbers, such as
        some IDs, can get rounded. Read <Link href="/blog/json-big-numbers">why big numbers break in JSON</Link> to learn
        more.
      </p>

      <h2>How to pretty print JSON in Python</h2>
      <p>
        Python comes with a <code>json</code> module that can do this. Use <code>json.dumps()</code> with the{' '}
        <code>indent</code> option:
      </p>
      <pre><code>{`import json

data = {"id": 7, "name": "Desk lamp", "tags": ["home", "light"]}
print(json.dumps(data, indent=2))`}</code></pre>
      <p>Two extra options are useful:</p>
      <ul>
        <li>
          <code>sort_keys=True</code> sorts the keys A to Z.
        </li>
        <li>
          <code>ensure_ascii=False</code> keeps letters like é and emoji as they are. Without it, they turn into codes
          like <code>{`\\u00e9`}</code>.
        </li>
      </ul>
      <p>To format a JSON file and save the result to a new file:</p>
      <pre><code>{`import json

with open("data.json", encoding="utf-8") as f:
    data = json.load(f)

with open("data-pretty.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)`}</code></pre>

      <h2>How to format JSON on the command line</h2>
      <p>If Python is installed, you already have a formatter. Run this in a terminal:</p>
      <pre><code>{`python -m json.tool data.json`}</code></pre>
      <p>
        It prints the formatted JSON with 4 spaces of indentation. On some systems, the command is{' '}
        <code>python3</code> instead.
      </p>
      <p>
        In Python 3.9 or newer, add <code>--indent 2</code> for 2 spaces. Add <code>--sort-keys</code> to sort the keys.
        To save the output to a file, give a second file name:
      </p>
      <pre><code>{`python -m json.tool data.json pretty.json`}</code></pre>
      <p>
        If the JSON is not valid, the command prints an error with the line and column instead.
      </p>
      <p>
        Many developers also use <code>jq</code>, a separate command-line tool for JSON. Run{' '}
        <code>jq . data.json</code> to print the file formatted.
      </p>

      <h2>How to minify JSON</h2>
      <p>
        Sometimes you want the opposite: the smallest file possible. For example, to send it over a network. Use the{' '}
        <Link href="/json-minifier">JSON Minifier</Link>, or do it in code:
      </p>
      <pre><code>{`// JavaScript
JSON.stringify(data);

# Python
json.dumps(data, separators=(",", ":"))`}</code></pre>
      <p>
        Minifying only removes spaces and line breaks outside of strings. The data stays exactly the same. Keep the
        formatted version for anything people need to read.
      </p>

      <h2>Common questions</h2>

      <h3>Is pretty print the same as format?</h3>
      <p>
        Yes. “Format”, “pretty print” and “beautify” all mean the same thing. They all add line breaks and indentation so
        JSON is easy to read.
      </p>

      <h3>Does formatting change my JSON data?</h3>
      <p>
        No. It only changes the spaces and line breaks between values. The keys, values and their order stay the same.
        The only exception is if you choose to sort the keys.
      </p>

      <h3>Should I use 2 or 4 spaces?</h3>
      <p>
        Either is fine. Two spaces is common in JavaScript projects. Python’s <code>json.tool</code> uses 4 by default.
        Pick one and use it everywhere.
      </p>

      <h3>Why won’t my JSON format?</h3>
      <p>
        Usually, it is because the JSON is not valid. An extra comma at the end, single quotes or a comment will stop the
        formatter. Check it with a validator, or see{' '}
        <Link href="/blog/common-json-errors">the most common JSON errors</Link>.
      </p>
    </>
  );
}
