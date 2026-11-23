import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'common-json-errors',
  title: 'How to Fix the 8 Most Common JSON Errors?',
  description: 'Fix the most common JSON errors: extra commas, single quotes, comments, curly quotes and more. See what each error means and how to fix it.',
  date: '2026-11-23',
  readingMinutes: 4,
  tags: ['Debugging', 'Syntax'],
  tools: ['json-validator', 'json-repair', 'json-error-analyzer'],
};

export default function Post() {
  return (
    <>
      <p>
        JSON looks like JavaScript, but its rules are much stricter. Many things that work in JavaScript, Python or YAML
        are not allowed in JSON.
      </p>
      <p>
        These small habits cause most “Unexpected token” errors. Here are the eight errors we see most often, and how to
        fix each one.
      </p>

      <p>
        <strong>Quick answer:</strong> Most JSON errors come from an extra comma at the end, single quotes, keys without
        quotes, or comments. Use double quotes for all keys and strings. Remove comments and the last comma in each list or
        object.
      </p>

      <h2>1. Extra comma at the end (trailing comma)</h2>
      <pre><code>{`{ "name": "Ada", "languages": ["en", "fr",], }`}</code></pre>
      <p>
        JavaScript and most modern languages let you put a comma after the last item. JSON does not.
      </p>
      <p>
        Remove the comma before every closing <code>]</code> and <code>{'}'}</code>. This is the most common JSON error
        of all. It often happens when you delete the last item from a list.
      </p>

      <h2>2. Single quotes</h2>
      <pre><code>{`{ 'name': 'Ada' }`}</code></pre>
      <p>
        Strings and key names must use double quotes: <code>{`{ "name": "Ada" }`}</code>.
      </p>
      <p>
        Single quotes often come from Python. This happens when you print a Python dictionary with{' '}
        <code>print(data)</code>. Use <code>json.dumps(data)</code> instead.
      </p>

      <h2>3. Key names without quotes</h2>
      <pre><code>{`{ name: "Ada" }`}</code></pre>
      <p>
        This works in a JavaScript object, but not in JSON. Every key must be a string in double quotes.
      </p>
      <p>
        Are you copying from JavaScript code? Then <code>JSON.stringify(obj, null, 2)</code> gives you real JSON.
      </p>

      <h2>4. Comments</h2>
      <pre><code>{`{
  // timeout in seconds
  "timeout": 30
}`}</code></pre>
      <p>
        JSON has no comments. Some files, like <code>tsconfig.json</code> and VS Code settings, use “JSON with Comments”
        (JSONC). Their own tools accept it, but standard JSON readers do not.
      </p>
      <p>
        Remove the comments. Or change the file with a <Link href="/jsonc-to-json">JSONC to JSON converter</Link>.
      </p>

      <h2>5. Missing commas</h2>
      <pre><code>{`{
  "name": "Ada"
  "born": 1815
}`}</code></pre>
      <p>
        You need a comma between each pair in an object, and between each item in a list.
      </p>
      <p>
        The error message points to the <em>next</em> item, here <code>"born"</code>. It does not point to the end of the
        line before it. So look one line up to find the missing comma.
      </p>

      <h2>6. Curly quotes (smart quotes)</h2>
      <pre><code>{`{ “name”: “Ada” }`}</code></pre>
      <p>
        Word processors, chat apps and some note apps change straight quotes (<code>"</code>) into curly ones (
        <code>“ ”</code>). They look almost the same, but they are different characters. JSON only accepts the straight
        kind.
      </p>
      <p>
        Paste JSON into a code editor or a plain-text box. Never paste it into a rich-text box that adds formatting.
      </p>

      <h2>7. undefined, NaN and Infinity</h2>
      <pre><code>{`{ "score": NaN, "limit": Infinity, "note": undefined }`}</code></pre>
      <p>
        None of these exist in JSON. Use <code>null</code> for missing values. For special numbers, choose clearly how to
        store them, for example as <code>null</code> or as a string.
      </p>
      <p>
        Be careful: <code>JSON.stringify</code> changes <code>NaN</code> and <code>Infinity</code> to <code>null</code>{' '}
        without any warning. It also removes keys whose value is <code>undefined</code>.
      </p>

      <h2>8. Special characters inside strings that are not escaped</h2>
      <pre><code>{`{ "path": "C:\\new\\folder", "text": "line one
line two" }`}</code></pre>
      <p>
        A backslash starts an <em>escape</em>, a short code for a special character. So <code>"C:\new"</code> has a new
        line in it (<code>\n</code>). And <code> \f</code> is a form feed, another hidden character.
      </p>
      <p>
        Real line breaks and tabs inside a string are not allowed at all. Write{' '}
        <code>{`"C:\\\\new\\\\folder"`}</code> and <code>{`"line one\\nline two"`}</code>. Or let a{' '}
        <Link href="/json-escape">JSON escape tool</Link> do it for you.
      </p>

      <h2>Two problems that pass the check but still cause bugs</h2>
      <ul>
        <li>
          <strong>The same key twice.</strong> Most JSON readers accept <code>{`{"id": 1, "id": 2}`}</code>. They keep
          the last value without any warning. Different languages may keep different values. This causes bugs that are
          hard to find.
        </li>
        <li>
          <strong>A byte-order mark (BOM).</strong> Some Windows editors add a hidden character at the start of the file.
          Many JSON readers then fail on the very first character. The error message can be confusing.
        </li>
      </ul>

      <h2>How to read the error message</h2>
      <p>
        Browsers show messages like <code>Unexpected token in JSON at position 312</code>. The number counts characters
        from the start. In a large file, that does not help much.
      </p>
      <p>Free tools can help:</p>
      <ul>
        <li>
          The <Link href="/json-validator">JSON Validator</Link> shows the exact line and column, with a plain-English
          explanation.
        </li>
        <li>
          The <Link href="/json-error-analyzer">Error Analyzer</Link> gives a full report. It also finds the hidden
          problems above.
        </li>
        <li>
          <Link href="/json-repair">JSON Repair</Link> fixes the common errors for you. It lists every change it makes.
        </li>
      </ul>

      <h2>Common questions</h2>

      <h3>What does “Unexpected token” mean in JSON?</h3>
      <p>
        It means the JSON reader found a character it did not expect. Often this is an extra comma, a single quote or a
        comment. Check the spot the message points to, and the line before it.
      </p>

      <h3>Can JSON have a comma after the last item?</h3>
      <p>
        No. JSON does not allow a comma after the last item in a list or object. Remove it.
      </p>

      <h3>Can I use single quotes in JSON?</h3>
      <p>
        No. All keys and strings must use double quotes. <code>{`{ 'name': 'Ada' }`}</code> is not valid JSON.
      </p>

      <h3>How can I fix broken JSON quickly?</h3>
      <p>
        Paste it into <Link href="/json-repair">JSON Repair</Link>. It fixes common errors, like extra commas and single
        quotes, and shows what it changed.
      </p>
    </>
  );
}
