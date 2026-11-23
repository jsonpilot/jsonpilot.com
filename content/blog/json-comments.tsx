import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'json-comments',
  title: 'Can JSON Have Comments?',
  description: 'Can JSON have comments? No. Learn why, how JSONC and JSON5 differ, the downsides of a “_comment” key, and how to turn JSONC into plain JSON.',
  date: '2026-11-23',
  readingMinutes: 5,
  tags: ['Syntax', 'Config Files'],
  tools: ['jsonc-to-json', 'json-validator', 'json-repair'],
};

export default function Post() {
  return (
    <>
      <p>
        You open a config file, add a short note to explain a setting, and save it. Then your program refuses to start
        with an error like “Unexpected token”. The note is the problem.
      </p>
      <p>
        Comments feel like they should be allowed everywhere. In JSON they are not. This guide explains why, which
        JSON-like formats do allow them, and what to do instead.
      </p>

      <p>
        <strong>Quick answer:</strong> No. Standard JSON does not allow comments of any kind. Files such as{' '}
        <code>tsconfig.json</code> and VS Code settings use JSONC (“JSON with Comments”), which only some tools accept. To
        use such a file anywhere else, remove the comments first.
      </p>

      <h2>Why doesn’t JSON allow comments?</h2>
      <p>
        The JSON standard (RFC 8259) simply has no way to write comments. A parser is the code that reads JSON. A strict
        parser, like JavaScript’s <code>JSON.parse()</code> or Python’s <code>json.loads()</code>, fails as soon as it
        sees a comment.
      </p>
      <p>
        This was done on purpose. Douglas Crockford created JSON. He has said he left comments out for a reason. People
        were starting to use comments to hold instructions for parsers.
      </p>
      <p>
        That would have meant different tools could read the same file in different ways. When JSON holds only plain
        data, it stays the same everywhere.
      </p>
      <p>So this is invalid JSON:</p>
      <pre><code>{`{
  // how long to wait, in seconds
  "timeout": 30,
  /* retry settings */
  "retries": 3
}`}</code></pre>

      <h2>What is JSONC?</h2>
      <p>
        <strong>JSONC</strong> means “JSON with Comments”. It is JSON plus two kinds of comments:{' '}
        <code>{'//'}</code> for the rest of a line, and <code>{'/* … */'}</code> for a block. Many JSONC tools also accept a
        trailing comma after the last item.
      </p>
      <p>You have probably used JSONC already. Common examples:</p>
      <ul>
        <li>VS Code settings files, such as <code>settings.json</code>.</li>
        <li>
          <code>tsconfig.json</code>, the TypeScript config file.
        </li>
        <li>
          <code>devcontainer.json</code>, used for development containers.
        </li>
      </ul>
      <p>
        But there is a problem. These files only work because the tools that read them use a JSONC parser. If you load
        the same file with <code>JSON.parse()</code>, it fails. Also, not every <code>.json</code> config is JSONC.{' '}
        <code>package.json</code>, for example, must be strict JSON.
      </p>

      <h2>What is JSON5?</h2>
      <p>
        <strong>JSON5</strong> goes further than JSONC. It is a separate format that aims to be easier for people to write.
        Besides comments and trailing commas, it allows:
      </p>
      <ul>
        <li>Keys without quotes.</li>
        <li>Strings in single quotes.</li>
        <li>Hexadecimal (base 16) numbers, and numbers like <code>.5</code>, <code>5.</code> or <code>+1</code>.</li>
        <li>
          <code>Infinity</code> and <code>NaN</code>.
        </li>
        <li>Strings that continue over several lines.</li>
      </ul>
      <pre><code>{`{
  // JSON5 example
  name: 'my-app',
  port: 0x1F90,
  ratio: .5,
}`}</code></pre>
      <p>
        Like JSONC, JSON5 needs its own parser. A normal JSON parser rejects all of the above.
      </p>

      <h2>Can you use a “_comment” key instead?</h2>
      <p>A common trick is to put the note in a normal key that your program ignores:</p>
      <pre><code>{`{
  "_comment": "timeout is in seconds",
  "timeout": 30
}`}</code></pre>
      <p>This is valid JSON, and it works when you have no other choice. But it has real downsides:</p>
      <ul>
        <li>
          <strong>It is data, not a comment.</strong> Every program that reads the file sees it, stores it and sends it
          on.
        </li>
        <li>
          <strong>Strict programs may reject it.</strong> Some apps and schemas refuse keys they don’t know about.
        </li>
        <li>
          <strong>You can’t repeat it.</strong> Two <code>{`"_comment"`}</code> keys in one object are duplicate keys.
          Most parsers keep only the last one, without any warning.
        </li>
        <li>
          <strong>It doesn’t fit everywhere.</strong> You can’t put a key inside an array of numbers or next to a single
          value.
        </li>
      </ul>
      <p>
        There are better options. If you control the format, explain it in a README or in a JSON Schema. A JSON Schema has
        a <code>description</code> field for exactly this. Do people edit the file by hand all the time? Then a format with
        real comments, such as YAML, may suit you better. See <Link href="/blog/json-vs-yaml">JSON vs YAML</Link>.
      </p>

      <h2>How to convert JSONC to plain JSON</h2>
      <p>
        Sometimes you need a file with comments as strict JSON. For example, you may want to send it to an API or read it
        with <code>JSON.parse()</code>. To do that, you have to remove the comments and any trailing commas.
      </p>

      <h3>Why not just use find and replace?</h3>
      <p>
        It is tempting to delete everything after <code>{'//'}</code> with a quick search. Don’t. The characters{' '}
        <code>{'//'}</code> also appear inside normal strings:
      </p>
      <pre><code>{`{ "homepage": "https://example.com" }`}</code></pre>
      <p>
        A simple search would cut that URL in half. A proper converter reads the file the way a parser does. So it knows
        which <code>{'//'}</code> is inside a string and which one starts a comment.
      </p>

      <h3>Use a converter</h3>
      <p>
        Paste the file into the <Link href="/jsonc-to-json">JSONC to JSON converter</Link>. It removes{' '}
        <code>{'//'}</code> and <code>{'/* */'}</code> comments and trailing commas, and leaves everything else as you
        wrote it. You can keep your formatting or indent the output again.
      </p>
      <p>
        Turn on “Allow JSON5 syntax” to handle JSON5 too. Then it puts quotes around keys, converts single-quoted strings
        and fixes number formats. <code>Infinity</code> and <code>NaN</code> have no JSON version. So they become{' '}
        <code>null</code> and are listed as changes.
      </p>
      <p>
        Does the file have other problems too, such as single quotes or Python’s <code>True</code> and <code>None</code>?
        Then use <Link href="/json-repair">JSON Repair</Link>. It removes comments and fixes those problems as well. It
        lists every change, so check the list before you trust the result.
      </p>

      <h3>Check the result</h3>
      <p>
        Finally, paste the output into the <Link href="/json-validator">JSON Validator</Link>. It follows the strict
        standard, so if it passes there, any JSON parser will accept it. For other errors you might see, read{' '}
        <Link href="/blog/common-json-errors">the most common JSON errors</Link>.
      </p>

      <h2>Common questions</h2>

      <h3>Does package.json allow comments?</h3>
      <p>
        No. <code>package.json</code> must be strict JSON, so a comment will break it. Some people use a{' '}
        <code>{`"//"`}</code> key as a note, but it is still data with the downsides listed above.
      </p>

      <h3>Why does tsconfig.json allow comments?</h3>
      <p>
        Because TypeScript reads it with its own forgiving parser, not a strict JSON parser. That is also why another tool
        reading <code>tsconfig.json</code> with <code>JSON.parse()</code> can fail on it.
      </p>

      <h3>What is the difference between JSONC and JSON5?</h3>
      <p>
        JSONC is JSON plus comments and, usually, trailing commas. JSON5 also allows unquoted keys, single quotes, extra
        number formats and multi-line strings.
      </p>

      <h3>Will JSON ever support comments?</h3>
      <p>
        There is no sign of it. The standard is meant to stay the same. If you need comments, use JSONC, JSON5 or YAML with
        a parser that supports them.
      </p>
    </>
  );
}
