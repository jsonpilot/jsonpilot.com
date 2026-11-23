import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'escape-json-strings',
  title: 'How to Escape and Unescape JSON Strings?',
  description: 'Learn how to escape JSON strings: which characters need escaping, how escape codes work, and how to fix Windows paths and double-escaped JSON.',
  date: '2026-11-23',
  readingMinutes: 5,
  tags: ['Strings', 'Encoding'],
  tools: ['json-escape', 'json-unescape', 'json-stringify'],
};

export default function Post() {
  return (
    <>
      <p>
        A JSON string is text between two double quotes. Most characters can go inside as they are. A few cannot. They
        would end the string too early or confuse the parser. (A <strong>parser</strong> is the code that reads JSON
        text and turns it into data.)
      </p>
      <p>
        <strong>Escaping</strong> means writing those characters in a special form that starts with a backslash.{' '}
        <strong>Unescaping</strong> is the opposite. This guide shows which characters need it. It also shows how to fix
        two common problems: Windows paths, and JSON full of <code>{`\\"`}</code> in your logs.
      </p>

      <p>
        <strong>Quick answer:</strong> In a JSON string, you must escape the double quote as <code>{`\\"`}</code> and
        the backslash as <code>{`\\\\`}</code>. You must also escape control characters, such as a line break (
        <code>{`\\n`}</code>) or a tab (<code>{`\\t`}</code>). To unescape, turn those codes back into the real
        characters. For example, use <code>JSON.parse</code>.
      </p>

      <h2>Why do some characters need escaping?</h2>
      <p>
        The parser reads a string from the first <code>"</code> to the next <code>"</code>. So if your text has a quote
        in it, the parser thinks the string has ended:
      </p>
      <pre><code>{`{ "quote": "She said "hi"" }        ← invalid
{ "quote": "She said \\"hi\\"" }      ← valid`}</code></pre>
      <p>
        The backslash (<code>{`\\`}</code>) is the <strong>escape character</strong>. It tells the parser: “the next
        character is special, don’t treat it the normal way.”
      </p>

      <h2>Which characters must be escaped in JSON?</h2>
      <p>Only three kinds of characters must be escaped:</p>
      <ol>
        <li>The double quote <code>"</code></li>
        <li>The backslash <code>{`\\`}</code></li>
        <li>
          <strong>Control characters.</strong> These are invisible characters like line breaks and tabs. You cannot put a
          real line break inside a JSON string. You have to write <code>{`\\n`}</code> instead.
        </li>
      </ol>
      <p>Here is the full list of escape codes JSON understands:</p>
      <pre><code>{`\\"      double quote
\\\\      backslash
\\/      forward slash (allowed, but never required)
\\b      backspace
\\f      form feed
\\n      line break (newline)
\\r      carriage return
\\t      tab
\\uXXXX  any character, by its 4-digit code`}</code></pre>
      <p>
        Everything else can go in as it is. That means letters, digits, accents, emoji, and symbols like{' '}
        <code>&lt;</code>, <code>&amp;</code> and <code>'</code>.
      </p>
      <p>
        Note that <code>{`\\'`}</code> is <em>not</em> a valid escape in JSON. A single quote never needs escaping.
      </p>

      <h3>What does {`\\uXXXX`} mean?</h3>
      <p>
        After <code>{`\\u`}</code> come exactly four <strong>hexadecimal</strong> digits. Hexadecimal is a way to write
        numbers with 0 to 9 and A to F. The four digits are the character’s number in Unicode, the standard list of all
        characters. For example, <code>{`\\u00e9`}</code> is “é”.
      </p>
      <p>
        Emoji and some rare characters need two of these codes in a row. This is called a{' '}
        <strong>surrogate pair</strong>. The rocket emoji 🚀 is <code>{`\\ud83d\\ude80`}</code>.
      </p>
      <p>
        You only <em>need</em> <code>{`\\u`}</code> for control characters that have no short code. Accents and emoji
        are allowed in JSON as they are.
      </p>
      <p>
        Escape them only if the system that gets your JSON can’t handle UTF-8 text. (UTF-8 is the most common way to
        store text with accents and emoji.)
      </p>

      <h2>How to escape Windows file paths in JSON</h2>
      <p>
        Windows paths use backslashes, and every backslash in a JSON string must be doubled:
      </p>
      <pre><code>{`{ "path": "C:\\\\Users\\\\ada\\\\new" }`}</code></pre>
      <p>Forgetting this causes two different problems:</p>
      <ul>
        <li>
          <code>{`"C:\\Users"`}</code> gives an error, because <code>{`\\U`}</code> is not a known escape code.
        </li>
        <li>
          <code>{`"C:\\new"`}</code> gives no error, but <code>{`\\n`}</code> becomes a line break. Your path is now
          wrong, and nothing warns you.
        </li>
      </ul>
      <p>
        Many Windows programs also accept forward slashes, like <code>"C:/Users/ada/new"</code>. Forward slashes need no
        escaping.
      </p>

      <h2>How to escape a JSON string in JavaScript and Python</h2>
      <p>
        In code, don’t escape by hand. Let the JSON library do it. It always gets every character right.
      </p>
      <h3>JavaScript</h3>
      <pre><code>{`const text = 'She said "hi"\\nThen left';

console.log(JSON.stringify(text));
// "She said \\"hi\\"\\nThen left"

console.log(JSON.stringify({ note: text }));
// {"note":"She said \\"hi\\"\\nThen left"}

// Unescape: JSON.parse turns the codes back into characters
console.log(JSON.parse(JSON.stringify(text)) === text); // true`}</code></pre>

      <h3>Python</h3>
      <pre><code>{`import json

text = 'She said "hi"\\nThen left'
print(json.dumps(text))
# "She said \\"hi\\"\\nThen left"

print(json.loads('"Caf\\\\u00e9"'))
# Café`}</code></pre>
      <p>
        By default, Python’s <code>json.dumps</code> also escapes every non-English letter. So “Café” becomes{' '}
        <code>{`"Caf\\u00e9"`}</code>. Add <code>ensure_ascii=False</code> to keep the letters as they are.
      </p>
      <p>
        For a quick one-time job, paste your text into the <Link href="/json-escape">JSON Escape</Link> tool. It
        escapes quotes, backslashes, line breaks, tabs and other control characters.
      </p>
      <p>
        It can also put quotes around the result. Or it can escape every non-ASCII character (anything outside basic
        English letters, digits and symbols) as <code>{`\\uXXXX`}</code>.
      </p>

      <h2>JSON inside JSON: fixing double-escaped strings</h2>
      <p>
        Sometimes a whole JSON document is stored as a string inside another JSON value. You often see this in log files
        and message queues. You also see it in API fields with names like <code>body</code> or <code>payload</code>.
      </p>
      <p>
        Each time JSON is turned into a string, it gets one more layer of backslashes:
      </p>
      <pre><code>{`{"id":1}                      ← the JSON itself
"{\\"id\\":1}"                  ← stored as a string once
"\\"{\\\\\\"id\\\\\\":1}\\""          ← stored as a string twice`}</code></pre>
      <p>A log line often looks like this:</p>
      <pre><code>{`{"level":"info","message":"{\\"id\\":1,\\"name\\":\\"Ada\\"}"}`}</code></pre>
      <p>
        To read it, you need to remove the layers. Paste it into <Link href="/json-unescape">JSON Unescape</Link>. You
        can paste it with or without the outer quotes.
      </p>
      <p>
        Choose “All levels”, and the tool keeps unescaping until the text stops changing. If the result is JSON, the tool
        formats it for you.
      </p>
      <p>
        In code, each <code>JSON.parse</code> call removes one layer. Keep calling it while the result is still a string.
      </p>
      <p>
        Do you want to go the other way, and put a JSON document inside a string on purpose? Use{' '}
        <Link href="/json-stringify">JSON Stringify</Link>. It turns a whole document into one quoted, escaped string.
      </p>
      <p>
        This is like calling <code>JSON.stringify</code> twice in JavaScript. It is useful for test files, environment
        variables and API fields that expect JSON as text.
      </p>
      <p>
        Does your JSON still give an error after unescaping? Our list of{' '}
        <Link href="/blog/common-json-errors">common JSON errors</Link> covers the usual causes.
      </p>

      <h2>Common questions</h2>

      <h3>Do I need to escape forward slashes in JSON?</h3>
      <p>
        No. <code>{`\\/`}</code> is allowed, and some tools write it. For example, PHP’s <code>json_encode</code> does
        this by default. But a plain <code>/</code> is just as valid.
      </p>

      <h3>Do single quotes need escaping in JSON?</h3>
      <p>
        No. A single quote can go inside a JSON string as it is. In fact, <code>{`\\'`}</code> is not valid JSON. It
        will cause an error.
      </p>

      <h3>How do I put a line break in a JSON string?</h3>
      <p>
        Write <code>{`\\n`}</code>. A real line break inside the quotes is not allowed. When the parser reads the string,
        it turns <code>{`\\n`}</code> into a real line break.
      </p>

      <h3>Why is my JSON full of {`\\"`} characters?</h3>
      <p>
        It has been turned into a string, often more than once. This happens when JSON is stored inside another JSON
        value, or written to a log. Unescape it once for each layer to get the original JSON back.
      </p>
    </>
  );
}
