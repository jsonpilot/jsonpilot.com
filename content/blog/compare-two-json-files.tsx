import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'compare-two-json-files',
  title: 'How to Compare Two JSON Files?',
  description: 'How to compare two JSON files and ignore key order and spacing. Compare by path, handle arrays, sort keys and use jq on the command line.',
  date: '2026-11-23',
  readingMinutes: 6,
  tags: ['Compare', 'Diff'],
  tools: ['json-diff', 'json-sort', 'json-merge'],
};

export default function Post() {
  return (
    <>
      <p>
        You have two JSON files and you want to know what changed. Maybe one is an old API response and one is new. Maybe
        it is a config file before and after an update.
      </p>
      <p>
        The first thing most people try is a text diff. That is the line-by-line compare you see in Git and in most
        editors. With JSON, it often shows lots of red and green lines, even when almost nothing changed. This guide
        explains why. It also shows you how to get a short list of the real changes.
      </p>

      <p>
        <strong>Quick answer:</strong> To compare two JSON files, compare their data, not their text. A JSON diff tool
        reads both files. It lists every value that was added, removed or changed, together with its path. Key order and
        spacing don’t show up as false changes.
      </p>

      <h2>Why a normal text diff is noisy for JSON</h2>
      <p>
        A text diff compares lines of characters. It has no idea what the JSON means. So two files can hold exactly the
        same data and still look completely different to it. Look at these two files:
      </p>
      <pre><code>{`// old.json
{ "name": "Ada", "age": 36 }

// new.json
{
  "age": 36,
  "name": "Ada"
}`}</code></pre>
      <p>The data is the same. A text diff still marks every line as changed. There are three common reasons:</p>
      <ul>
        <li>
          <strong>Key order.</strong> In a JSON object, the order of the keys has no meaning. Many programs write keys in
          a different order each time they save.
        </li>
        <li>
          <strong>Formatting.</strong> Spaces, tabs and line breaks don’t change the data. One file may be minified (all on
          one line) while the other is indented.
        </li>
        <li>
          <strong>Number style.</strong> Most programs read <code>1</code> and <code>1.0</code> as the same number, but the
          text is different.
        </li>
      </ul>

      <h2>How to compare JSON by path</h2>
      <p>
        A better way is to compare the JSON as data. To do that, you need paths. A <strong>path</strong> is the address
        of one value inside the document:
      </p>
      <ul>
        <li><code>$</code> means the whole document.</li>
        <li><code>$.user.email</code> means the <code>email</code> key inside the <code>user</code> object.</li>
        <li><code>$.roles[2]</code> means the third item in the <code>roles</code> list. Counting starts at 0.</li>
      </ul>
      <p>
        A structural diff compares the data, not the text. It goes through both documents and compares the value at each
        path. Every difference is put into one of three groups:
      </p>
      <ul>
        <li><strong>Added</strong> — the path exists only in the new file.</li>
        <li><strong>Removed</strong> — the path exists only in the old file.</li>
        <li><strong>Changed</strong> — the path exists in both files, but the value is different.</li>
      </ul>
      <p>Here is an example:</p>
      <pre><code>{`// old.json
{
  "user": { "name": "Ada", "email": "ada@old.example" },
  "roles": ["admin", "editor"],
  "active": true
}

// new.json
{
  "active": true,
  "user": { "email": "ada@new.example", "name": "Ada" },
  "roles": ["admin", "editor", "viewer"],
  "plan": "pro"
}`}</code></pre>
      <p>A structural diff reports just three things:</p>
      <pre><code>{`Changed  $.user.email  "ada@old.example" → "ada@new.example"
Added    $.roles[2]    "viewer"
Added    $.plan        "pro"`}</code></pre>
      <p>
        The keys moved around, but that is not listed, because it doesn’t change the data. The{' '}
        <Link href="/json-diff">JSON Diff</Link> tool works this way. Paste the original JSON on the left and the new JSON
        on the right. The differences appear below, grouped as added, removed or changed. Each one shows its path and the
        old and new values. It runs in your browser, so your files are not sent anywhere.
      </p>

      <h2>Comparing arrays: in order or ignoring order?</h2>
      <p>
        Arrays (lists) need extra thought. By default, a JSON diff compares them position by position. It compares item 0
        with item 0, item 1 with item 1, and so on. So <code>["a", "b"]</code> and <code>["b", "a"]</code> show two
        changes.
      </p>
      <p>
        That is usually right. In many lists, the order matters. Think of steps in a process, or search results ranked
        from best to worst.
      </p>
      <p>
        But sometimes the order means nothing. A list of tags or permission names is a good example. Then you want
        to ignore the order. In JSON Diff, turn on <strong>Ignore array order</strong>. Items are then matched by their
        content, wherever they sit in the list.
      </p>
      <p>
        Watch out for one thing. If one item is added at the start of a list, every item after it moves by one place. A
        position-by-position compare then reports a change at almost every position. If you see that, check whether
        ignoring order makes sense for that list.
      </p>

      <h2>Tip: sort the keys first if you need a text diff</h2>
      <p>
        Sometimes you have to use a text diff, for example in a code review or a Git history. You can still make it much
        cleaner. Give both files the same key order and the same formatting first.
      </p>
      <ol>
        <li>
          Run both files through <Link href="/json-sort">Sort JSON Keys</Link>. It orders every object’s keys from A to Z,
          at every level. Arrays keep their order, and no values change.
        </li>
        <li>Format both files with the same indentation, for example 2 spaces.</li>
        <li>Now compare them. The text diff shows only real changes.</li>
      </ol>
      <p>
        If you save JSON files in Git, sorting keys before each commit keeps future diffs small and easy to read.
      </p>

      <h2>How to compare JSON on the command line with jq</h2>
      <p>
        <strong>jq</strong> is a free command-line tool for reading and changing JSON. Its <code>-S</code> option sorts
        object keys, and the <code>.</code> means “the whole input”. jq also prints the result with the same indentation
        every time. So it works well together with the normal <code>diff</code> command:
      </p>
      <pre><code>{`diff <(jq -S . old.json) <(jq -S . new.json)`}</code></pre>
      <p>
        The <code>{`<( … )`}</code> part is a shell feature in bash and zsh. It passes jq’s output to <code>diff</code> as if
        it were a file. If your shell doesn’t support it, save sorted copies first:
      </p>
      <pre><code>{`jq -S . old.json > old.sorted.json
jq -S . new.json > new.sorted.json
diff old.sorted.json new.sorted.json`}</code></pre>
      <p>
        Keep two limits in mind. <code>jq -S</code> sorts keys, but it does not sort arrays. And the result is still a
        line diff, so you see changed lines, not paths.
      </p>

      <h2>After the diff: combining two versions</h2>
      <p>
        Sometimes you don’t just want to see the changes. You want to bring two files together. A common case is a
        default config plus a smaller file of overrides. <Link href="/json-merge">JSON Merge</Link> does a deep merge.
        This means objects are merged key by key, at every level. You choose how arrays are combined. You also choose
        which side wins when both files have a different value at the same place.
      </p>

      <h2>Common questions</h2>

      <h3>Does key order matter when comparing JSON?</h3>
      <p>
        No. Key order in a JSON object has no meaning. A JSON diff tool ignores it. Only a plain text diff treats it as a
        change.
      </p>

      <h3>Why does my diff show changes when the data looks the same?</h3>
      <p>
        Usually it is formatting, key order or a list in a different order. Also check for hidden differences, like a
        trailing space inside a string, or <code>1</code> versus <code>"1"</code>. One is a number and the other is a
        string, so they are not equal. Our guide to <Link href="/blog/json-data-types">JSON data types</Link> explains
        the difference.
      </p>

      <h3>Can I compare JSON files online without uploading them?</h3>
      <p>
        Yes. JSONPilot’s JSON Diff runs in your browser. The files you paste stay on your computer and are not sent to a
        server.
      </p>

      <h3>How do I compare JSON when the arrays are in a different order?</h3>
      <p>
        Use a diff that can ignore array order, such as JSON Diff with “Ignore array order” turned on. Sorting keys alone
        won’t help, because sorting only changes object keys, not array items.
      </p>
    </>
  );
}
