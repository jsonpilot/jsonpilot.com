import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'minify-json',
  title: 'What Does It Mean to Minify JSON?',
  description: 'What it means to minify JSON, what it removes, how much space it saves with gzip, and how to minify JSON in JavaScript and Python.',
  date: '2026-11-23',
  readingMinutes: 5,
  tags: ['Formatting', 'Performance'],
  tools: ['json-minifier', 'json-size-analyzer', 'json-token-counter'],
};

export default function Post() {
  return (
    <>
      <p>
        JSON is often written with spaces, indents and line breaks so people can read it. Computers don’t need any of
        that. They read the data just as well when it is packed onto a single line.
      </p>
      <p>
        Packing JSON down like this is called <strong>minifying</strong>. This guide explains what it removes and how
        much space it really saves. It also explains when you should keep your JSON easy to read.
      </p>

      <p>
        <strong>Quick answer:</strong> To minify JSON means to remove every space, tab and line break that is not inside
        a string. The data stays exactly the same. The text just gets smaller and fits on one line.
      </p>

      <h2>What does minifying JSON remove?</h2>
      <p>
        <strong>Whitespace</strong> means characters you can’t see: spaces, tabs and line breaks. JSON allows whitespace
        between its parts. That means around brackets, colons, commas and values.
      </p>
      <p>
        Whitespace is only there to help people read the file. Minifying removes all of it.
      </p>
      <p>Before minifying:</p>
      <pre><code>{`{
  "id": 42,
  "name": "Blue Mug",
  "tags": ["kitchen", "gift"]
}`}</code></pre>
      <p>After minifying:</p>
      <pre><code>{`{"id":42,"name":"Blue Mug","tags":["kitchen","gift"]}`}</code></pre>
      <p>
        Notice that the space in <code>"Blue Mug"</code> is still there. It is inside a string, so it is part of the data.
        A minifier never touches the inside of strings.
      </p>

      <h2>Does minifying change the data?</h2>
      <p>
        No. Read the formatted version and the minified version with a JSON parser. You get the same value. Nothing is
        lost.
      </p>
      <p>
        The <Link href="/json-minifier">JSON Minifier</Link> only removes whitespace outside of strings. It also checks
        your JSON first. If there is an error, it takes you to the error and does not minify.
      </p>
      <p>
        There is one thing to know if you minify in code. Many programs minify by reading the JSON into memory. Then
        they write it out again. That step can change some values.
      </p>
      <p>
        For example, JavaScript rounds whole numbers larger than 2<sup>53</sup>. So a long ID can change without any
        warning. Our guide to <Link href="/blog/json-big-numbers">big numbers in JSON</Link> explains this problem.
      </p>

      <h2>How much smaller does minified JSON get?</h2>
      <p>
        It depends on how much whitespace the file had. Each level of nesting adds more spaces at the start of every
        line inside it.
      </p>
      <p>
        So deeply nested JSON with 4-space indents gets a lot smaller. A flat file with short lines gets only a little
        smaller.
      </p>
      <p>
        The only way to know is to measure your own data. The{' '}
        <Link href="/json-size-analyzer">JSON Size Analyzer</Link> shows the raw size, the minified size and the gzipped
        size side by side.
      </p>

      <h2>Gzip already compresses JSON. Do you still need to minify?</h2>
      <p>
        <strong>Gzip</strong> is a way to compress (pack) data. Most web servers use gzip, or something like it. They
        shrink responses before they send them. The browser unpacks them when they arrive, so you never see it happen.
      </p>
      <p>
        Whitespace repeats a lot, and gzip is very good at shrinking repeated text. So with gzip on, the size difference
        between formatted and minified JSON is usually much smaller.
      </p>
      <p>
        If your API already uses gzip, minifying often saves only a little. The Size Analyzer shows the gzipped size, so
        you can check this for your own data.
      </p>
      <p>Minifying still helps in places where gzip doesn’t apply:</p>
      <ul>
        <li>JSON stored in a database, a cache or browser storage.</li>
        <li>JSON placed inside HTML, a cookie or a URL. Cookies and URLs have size limits.</li>
        <li>Messages in a queue, or lines in a log file.</li>
        <li>
          Prompts for AI models. A <strong>token</strong> is a small piece of text that an AI model reads. You often pay
          for each token. Spaces and line breaks use tokens too.
        </li>
      </ul>
      <p>
        For that last case, the <Link href="/json-token-counter">JSON Token Counter</Link> has a “Minify JSON first”
        option. Turn it on to see how many tokens your whitespace costs you.
      </p>

      <h2>When should you keep JSON easy to read?</h2>
      <p>Minified JSON is hard for people to work with. Keep it formatted when:</p>
      <ul>
        <li>People edit the file by hand, like a config file.</li>
        <li>
          The file is saved in Git. A minified file is one long line, so every small change shows up as “the whole line
          changed”.
        </li>
        <li>The JSON is an example in documentation.</li>
        <li>You are debugging and need to read the data.</li>
      </ul>
      <p>
        A simple rule: minify for machines, format for people. You can always switch back. See{' '}
        <Link href="/blog/how-to-format-json">how to format JSON</Link> to make a minified file readable again.
      </p>

      <h2>How to minify JSON in JavaScript</h2>
      <p>
        When you give <code>JSON.stringify(value)</code> only one argument, it adds no extra whitespace. So it already
        makes minified JSON:
      </p>
      <pre><code>{`const data = { id: 42, tags: ["kitchen", "gift"] };

const minified = JSON.stringify(data);
// {"id":42,"tags":["kitchen","gift"]}

const pretty = JSON.stringify(data, null, 2);
// the same data, indented with 2 spaces`}</code></pre>
      <p>
        If you start with JSON text, read it first: <code>JSON.stringify(JSON.parse(text))</code>. Remember the warning
        about big numbers above.
      </p>

      <h2>How to minify JSON in Python</h2>
      <p>
        Python’s <code>json.dumps</code> adds a space after every comma and colon by default. To remove them, set the{' '}
        <code>separators</code> option:
      </p>
      <pre><code>{`import json

data = {"id": 42, "tags": ["kitchen", "gift"]}

print(json.dumps(data))
# {"id": 42, "tags": ["kitchen", "gift"]}

print(json.dumps(data, separators=(",", ":")))
# {"id":42,"tags":["kitchen","gift"]}`}</code></pre>
      <p>
        By default, <code>json.dumps</code> also turns letters like “é” into escape codes, which makes the text longer.
        Add <code>ensure_ascii=False</code> to keep them as they are.
      </p>
      <p>
        On the command line, the jq tool can do it too: <code>jq -c . data.json</code> prints the file in compact form.
      </p>

      <h2>Common questions</h2>

      <h3>Is minified JSON still valid JSON?</h3>
      <p>Yes. Whitespace between values is optional in JSON, so a minified file is just as valid as a formatted one.</p>

      <h3>Can I un-minify JSON?</h3>
      <p>
        Yes. Any JSON formatter adds the line breaks and indents back. You choose the indent size. So it may not look
        exactly like the original, but the data is the same.
      </p>

      <h3>Does minifying JSON make an API faster?</h3>
      <p>
        It sends fewer bytes, which can help. But if the server already uses gzip, the gain is often small. Measure the
        gzipped size before and after to see if it is worth it.
      </p>

      <h3>Is minifying the same as compressing?</h3>
      <p>
        No. Minified JSON is still plain text, and any JSON parser can read it. Compression like gzip turns the text into
        binary data. You must unpack that data before you can read it. You can use both together.
      </p>
    </>
  );
}
