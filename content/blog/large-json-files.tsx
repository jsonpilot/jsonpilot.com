import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'large-json-files',
  title: 'How to Open Large JSON Files?',
  description: 'Large JSON files can freeze your editor or browser. Learn how to open them: check the size, use a tree view, minify, split into JSON Lines or stream.',
  date: '2026-11-23',
  readingMinutes: 7,
  tags: ['Performance', 'Large Files'],
  tools: ['json-viewer', 'json-size-analyzer', 'json-table-viewer'],
};

export default function Post() {
  return (
    <>
      <p>
        You double-click a JSON file and your editor freezes. Or the browser tab goes white and says the page is not
        responding. This happens a lot with big files, like database exports, logs and API dumps.
      </p>
      <p>
        The good news: you almost never need to load the whole file at once. This guide shows simple ways to look inside
        a large JSON file and work with it. You can use a browser tool or the command line.
      </p>

      <p>
        <strong>Quick answer:</strong> First check the file size. Then open it in a tree viewer that only shows the
        parts you open. For very large files, split them into JSON Lines (one record per line). Or read them with a
        streaming tool such as <code>jq</code> or Python’s <code>ijson</code>.
      </p>

      <h2>Why do large JSON files slow everything down?</h2>
      <p>A few things happen at once when you open a big JSON file:</p>
      <ul>
        <li>
          <strong>The whole file goes into memory.</strong> A normal JSON parser (the code that reads JSON) must read
          everything before it gives you anything back.
        </li>
        <li>
          <strong>The data takes more space than the file.</strong> Every object, key and string becomes a separate item
          in memory. This can need several times the size of the file.
        </li>
        <li>
          <strong>Editors do extra work.</strong> They add colours, fold sections, check for errors and wrap lines. They
          do this for the whole text. A minified file is one huge line, and it is often the slowest of all.
        </li>
        <li>
          <strong>Browsers draw every item.</strong> Some pages turn a large file into thousands of screen items at once.
          Those pages freeze.
        </li>
      </ul>
      <p>
        So the fix is the same everywhere: load less, or show less.
      </p>

      <h2>Step 1: Check how big the file is</h2>
      <p>
        Before you open the file, look at its size. On Mac or Linux, run <code>ls -lh big.json</code>. On Windows,
        right-click the file and choose Properties.
      </p>
      <p>
        To see the first part of the file without opening it, run <code>head -c 1000 big.json</code>.
      </p>
      <p>
        If the file is a few megabytes, most tools can handle it. For a closer look, paste it into the{' '}
        <Link href="/json-size-analyzer">JSON Size Analyzer</Link>. It shows the raw size, the minified size and the
        gzipped (compressed) size.
      </p>
      <p>
        It also shows the largest branches, the keys that repeat most and how deep the nesting goes. So you can see what
        takes up the space. It runs in your browser, so your data is not uploaded.
      </p>
      <p>
        Is the file hundreds of megabytes or more? Then skip to the streaming section below. Any tool that loads the
        whole file will have trouble, in a browser or not.
      </p>

      <h2>Step 2: Open it in a tree viewer</h2>
      <p>
        A <strong>tree viewer</strong> shows JSON like a list of folders. You can open and close each one. The best
        tree viewers only build the parts you open. So the size of the file matters much less.
      </p>
      <p>
        The <Link href="/json-viewer">JSON Viewer</Link> works this way. It only draws the children of a node when you
        open it. Big arrays load 300 items at a time.
      </p>
      <p>
        Each node shows how many keys or items it holds. So you can see where most of the data is before you open it.
      </p>
      <p>
        Is your file a list of records? Then a table is often easier to read than a tree. The{' '}
        <Link href="/json-table-viewer">JSON Table Viewer</Link> shows an array of objects as rows and columns.
      </p>
      <p>
        You can sort by any column and filter the rows. Rows are shown page by page, so long arrays stay fast.
      </p>

      <h2>Step 3: Make the file smaller</h2>
      <h3>Minify it</h3>
      <p>
        <strong>Minifying</strong> removes the spaces and line breaks that only help people read JSON. The data stays
        exactly the same. If the file has a lot of indentation, this can save a good part of the size.
      </p>
      <p>
        Learn more in <Link href="/blog/minify-json">how to minify JSON</Link>. But remember: minifying does not remove
        any records. A parser still has the same amount of work to do.
      </p>
      <h3>Remove what you don’t need</h3>
      <p>
        The Size Analyzer often shows that one branch is most of the file. For example, images stored inside the JSON,
        or debug data. If you don’t need it, remove it at the source, before you export the file.
      </p>

      <h2>What is JSON Lines (NDJSON)?</h2>
      <p>
        <strong>JSON Lines</strong> is a simple way to store many records. It is also called <strong>NDJSON</strong>{' '}
        (newline-delimited JSON). You don’t use one big array. You put one full JSON object on each line:
      </p>
      <pre><code>{`{"id": 1, "event": "login", "user": "ada"}
{"id": 2, "event": "upload", "user": "sam"}
{"id": 3, "event": "logout", "user": "ada"}`}</code></pre>
      <p>Each line is valid JSON by itself. This helps you in some big ways:</p>
      <ul>
        <li>A program can read one line, use it and forget it. So it uses little memory.</li>
        <li>You can split the file with normal tools, like <code>split -l 100000 big.jsonl</code>.</li>
        <li>You can add new records to the end without writing the whole file again.</li>
      </ul>
      <p>
        But the file as a whole is not valid JSON. There is no outer array, and there are no commas between lines. So
        your tools must know they are reading JSON Lines.
      </p>
      <p>Reading it in Python takes only a few lines:</p>
      <pre><code>{`import json

with open("big.jsonl") as f:
    for line in f:
        record = json.loads(line)
        print(record["event"])`}</code></pre>

      <h2>How to stream a large JSON file</h2>
      <p>
        A <strong>streaming parser</strong> reads the file a little at a time. It gives you each item as soon as it
        finds it. It never holds the whole file in memory. This is how you work with files that are bigger than your
        computer’s memory.
      </p>

      <h3>On the command line with jq</h3>
      <p>
        <code>jq</code> is a free command-line tool for reading and filtering JSON. Here are a few useful commands:
      </p>
      <pre><code>{`jq 'length' big.json              # how many items in the top-level array
jq '.[0]' big.json                 # show the first item
jq '.[] | select(.status == "failed") | .id' big.json
jq -c '.[]' big.json > big.jsonl   # turn an array into JSON Lines`}</code></pre>
      <p>
        These commands still load the whole file first. For files that are too big for that, jq has a streaming mode.
        This command turns a huge top-level array into JSON Lines without loading it all:
      </p>
      <pre><code>{`jq -cn --stream 'fromstream(1|truncate_stream(inputs))' big.json > big.jsonl`}</code></pre>

      <h3>In Python with ijson</h3>
      <p>
        <code>ijson</code> is a Python library that streams JSON. Install it with <code>pip install ijson</code>. This
        code reads the items of a top-level array one by one:
      </p>
      <pre><code>{`import ijson

with open("big.json", "rb") as f:
    for item in ijson.items(f, "item"):
        print(item["id"])`}</code></pre>
      <p>
        The <code>{`"item"`}</code> part means “each item of the top-level array”. Sometimes the array is under a key,
        like <code>{`{"data": [...]}`}</code>. Then use <code>{`"data.item"`}</code> instead.
      </p>

      <h2>A simple plan for any large JSON file</h2>
      <ol>
        <li>Check the size. Look at the start of the file to see its shape.</li>
        <li>For small and medium files, use a tree or table viewer that only draws what you open.</li>
        <li>Find what takes up the space. Remove it or minify it if you can.</li>
        <li>For huge files, change them to JSON Lines or use a streaming tool.</li>
        <li>If you create the data yourself, write JSON Lines from the start.</li>
      </ol>

      <h2>Common questions</h2>

      <h3>Is there a maximum size for a JSON file?</h3>
      <p>
        The JSON standard has no size limit. The real limits come from your computer’s memory and your tools. Some
        parsers also set their own limit.
      </p>

      <h3>What is the difference between JSON Lines and NDJSON?</h3>
      <p>
        In practice, they are the same idea with two names. Each line holds one JSON value. Most tools that read one can
        read the other.
      </p>

      <h3>Why is my JSON file one long line?</h3>
      <p>
        It was minified. This is normal for API responses and exports. A formatter or tree viewer will show it with
        indentation again. The data does not change.
      </p>

      <h3>Can I open a large JSON file in Excel?</h3>
      <p>
        Only if it is an array of flat records. Even then, Excel has a limit on the number of rows. See{' '}
        <Link href="/blog/convert-json-to-excel">how to convert JSON to Excel</Link> for the details.
      </p>
    </>
  );
}
