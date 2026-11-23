import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'how-to-validate-json',
  title: 'How to Check if JSON Is Valid?',
  description: 'How to check if JSON is valid: what valid JSON means, how to use a free online JSON validator, and how to check JSON in JavaScript and Python.',
  date: '2026-11-23',
  readingMinutes: 5,
  tags: ['Validation', 'Debugging'],
  tools: ['json-validator', 'json-error-analyzer', 'json-schema-validator'],
};

export default function Post() {
  return (
    <>
      <p>
        You paste some JSON into your app and get an error like <code>Unexpected token</code>. Or an API rejects your
        request with “invalid JSON”. Somewhere in the text is a mistake. But where?
      </p>
      <p>
        This guide explains what “valid JSON” means. Then it shows simple ways to check it: online, in JavaScript, in
        Python and from the command line.
      </p>

      <p>
        <strong>Quick answer:</strong> To check if JSON is valid, paste it into a JSON validator. It tells you if the text
        follows the JSON rules. If not, it shows the line and column of the error. In code, try to read it with{' '}
        <code>JSON.parse()</code> or Python’s <code>json.loads()</code> and catch the error.
      </p>

      <h2>What does “valid JSON” mean?</h2>
      <p>
        Valid JSON is text that follows the JSON standard exactly. A program called a <em>parser</em> reads the text and
        turns it into data. If the text breaks even one rule, the parser stops and reports an error.
      </p>
      <p>The main rules are:</p>
      <ul>
        <li>
          Keys and strings use double quotes, like <code>{`"name": "Ada"`}</code>.
        </li>
        <li>Items are separated by commas, with no comma after the last item.</li>
        <li>
          Every <code>{'{'}</code> and <code>[</code> has a matching <code>{'}'}</code> and <code>]</code>.
        </li>
        <li>
          Values can only be strings, numbers, <code>true</code>, <code>false</code>, <code>null</code>, objects or
          arrays.
        </li>
        <li>
          There are no comments, and no <code>undefined</code>, <code>NaN</code> or <code>Infinity</code>.
        </li>
      </ul>
      <p>Here is some invalid JSON with three mistakes:</p>
      <pre><code>{`{
  'name': 'Ada',
  "age": 36
  "skills": ["math", "poetry",]
}`}</code></pre>
      <p>
        It uses single quotes. It is missing a comma after <code>36</code>. And it has a comma after the last item in the
        list. Here is the fixed version:
      </p>
      <pre><code>{`{
  "name": "Ada",
  "age": 36,
  "skills": ["math", "poetry"]
}`}</code></pre>
      <p>
        For more examples, see <Link href="/blog/common-json-errors">the most common JSON errors and how to fix them</Link>.
      </p>

      <h2>How to validate JSON online</h2>
      <ol>
        <li>
          Open the <Link href="/json-validator">JSON Validator</Link>.
        </li>
        <li>Paste your JSON, upload a file, or drag one onto the editor.</li>
        <li>
          The status bar turns green if the JSON is valid. If not, it shows the line, the column and the cause of the
          first error.
        </li>
        <li>Click “Go to error”, fix the problem and keep typing. The check updates as you type.</li>
      </ol>
      <p>
        The messages are in plain English, such as “Trailing comma before {'}'} is not allowed”. That is much easier to
        act on than a message like “Unexpected token at position 312”.
      </p>
      <p>
        For a deeper check, use the <Link href="/json-error-analyzer">JSON Error Analyzer</Link>. It explains the likely
        cause of an error and how to fix it. It also warns about problems that cause bugs later, even when the JSON
        reads without errors. Examples are the same key used twice, or numbers too large for JavaScript.
      </p>

      <h2>How to check if JSON is valid in JavaScript</h2>
      <p>
        <code>JSON.parse()</code> throws an error when the text is not valid JSON. Put it inside{' '}
        <code>try</code>/<code>catch</code> to check it safely:
      </p>
      <pre><code>{`function isValidJson(text) {
  try {
    JSON.parse(text);
    return true;
  } catch (error) {
    console.log(error.message);
    return false;
  }
}

isValidJson('{"name": "Ada"}');  // true
isValidJson("{'name': 'Ada'}");  // false`}</code></pre>
      <p>
        The error message is different in each browser, and some don’t say where the error is. If you need the exact line
        and column, paste the text into a validator.
      </p>
      <p>
        Note that <code>{`JSON.parse("42")`}</code> and <code>{`JSON.parse('"hello"')`}</code> also work. A single number
        or string is valid JSON on its own. If you expect an object, check the type after parsing.
      </p>

      <h2>How to validate JSON in Python</h2>
      <p>
        In Python, <code>json.loads()</code> gives a <code>json.JSONDecodeError</code> for invalid JSON. The error
        tells you the line and column:
      </p>
      <pre><code>{`import json

def is_valid_json(text):
    try:
        json.loads(text)
        return True
    except json.JSONDecodeError as e:
        print(f"Line {e.lineno}, column {e.colno}: {e.msg}")
        return False`}</code></pre>
      <p>
        To check a file, use <code>json.load()</code> with an open file instead. One thing to know: by default, Python
        accepts <code>NaN</code> and <code>Infinity</code>. These are not valid JSON. So a file that passes in Python can
        still fail in other languages.
      </p>

      <h2>How to validate a JSON file from the command line</h2>
      <pre><code>{`python -m json.tool data.json`}</code></pre>
      <p>
        If the file is valid, this prints it formatted. If not, it prints an error such as{' '}
        <code>{`Expecting ',' delimiter: line 4 column 3`}</code>. On some systems, type <code>python3</code> instead of{' '}
        <code>python</code>.
      </p>

      <h2>Valid JSON is not always correct JSON</h2>
      <p>
        A validator checks the <em>syntax</em>, which means the grammar of the text. It does not check whether the data
        makes sense. This JSON is perfectly valid:
      </p>
      <pre><code>{`{ "name": "", "age": "thirty-six", "email": 42 }`}</code></pre>
      <p>
        But your app probably expects a name that is not empty. It expects an age that is a number, and an email that is
        text. To check that, you need a <em>JSON Schema</em>. A schema is a separate JSON document that describes what your data
        should look like:
      </p>
      <pre><code>{`{
  "type": "object",
  "required": ["name", "age", "email"],
  "properties": {
    "name": { "type": "string", "minLength": 1 },
    "age": { "type": "integer", "minimum": 0 },
    "email": { "type": "string", "format": "email" }
  }
}`}</code></pre>
      <p>
        Paste your data and the schema into the <Link href="/json-schema-validator">JSON Schema Validator</Link>. It lists
        every problem with its path and a clear explanation. New to schemas? Read{' '}
        <Link href="/blog/what-is-json-schema">What Is JSON Schema?</Link>
      </p>

      <h2>Common questions</h2>

      <h3>How do I know if my JSON is valid?</h3>
      <p>
        Paste it into a JSON validator. If it reads without errors, it is valid. If not, the validator shows where the
        first error is.
      </p>

      <h3>Why does my JSON say “Unexpected token”?</h3>
      <p>
        The parser found a character it did not expect at that spot. Common causes are single quotes, an extra comma at
        the end, a missing comma or a comment. The real mistake is often just before the position in the message.
      </p>

      <h3>Can I fix invalid JSON automatically?</h3>
      <p>
        Often, yes. <Link href="/json-repair">JSON Repair</Link> fixes common problems like single quotes, extra commas
        and missing brackets. It also lists every change. Check the result, because a repair is a best guess.
      </p>

      <h3>Is JSON with comments valid?</h3>
      <p>
        No. Standard JSON does not allow comments. Some files, like VS Code settings, use JSONC. It is a version of JSON
        that does allow them. See{' '}
        <Link href="/blog/json-comments">JSON and comments</Link> to learn more.
      </p>
    </>
  );
}
