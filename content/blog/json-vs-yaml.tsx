import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'json-vs-yaml',
  title: 'JSON vs YAML: Which One Should You Use?',
  description: 'JSON vs YAML with simple examples: comments, indentation, YAML traps like yes/no values, and which format to use for APIs and config files.',
  date: '2026-11-23',
  readingMinutes: 6,
  tags: ['Basics', 'YAML'],
  tools: ['json-to-yaml', 'yaml-to-json', 'jsonc-to-json'],
};

export default function Post() {
  return (
    <>
      <p>
        JSON and YAML both store data as plain text. You can write the same settings in either one. But you often see
        JSON in web APIs. And you see YAML in config files for tools like Kubernetes and GitHub Actions. Why?
      </p>
      <p>
        This guide compares the two with simple examples. It also shows the YAML mistakes that people often make. Then
        you can pick the right format and feel sure about it.
      </p>

      <p>
        <strong>Quick answer:</strong> Use JSON when programs send data to each other, such as in web APIs. It is strict
        and simple. Use YAML for config files that people edit by hand. It is easier to read and allows comments.
      </p>

      <h2>What is YAML?</h2>
      <p>
        YAML is a data format. It uses indentation (spaces at the start of a line) to show structure. The name is a
        joke: it stands for “YAML Ain’t Markup Language”.
      </p>
      <p>
        YAML and JSON can hold the same kinds of data. These are objects, lists, text, numbers, booleans (true or false)
        and null. In fact, YAML 1.2 was made so that almost any JSON file is also valid YAML. Want to learn more about
        JSON first? Read <Link href="/blog/what-is-json">What is JSON?</Link>
      </p>

      <h2>JSON vs YAML: a side-by-side example</h2>
      <p>Here are some app settings in JSON:</p>
      <pre><code>{`{
  "name": "my-app",
  "version": "1.10",
  "port": 8080,
  "debug": false,
  "features": ["login", "search"],
  "database": {
    "host": "localhost",
    "user": "admin"
  }
}`}</code></pre>
      <p>And here are the same settings in YAML:</p>
      <pre><code>{`# Settings for my app
name: my-app
version: "1.10"
port: 8080
debug: false
features:
  - login
  - search
database:
  host: localhost
  user: admin`}</code></pre>
      <p>The main differences:</p>
      <ul>
        <li>JSON uses curly braces and square brackets. YAML uses indentation instead.</li>
        <li>JSON needs double quotes around every key and string. In YAML, you usually don’t need quotes.</li>
        <li>YAML writes each list item on its own line. Each item starts with a dash.</li>
        <li>YAML allows comments that start with <code>#</code>. JSON does not.</li>
      </ul>

      <h2>Comments: YAML has them, JSON doesn’t</h2>
      <p>
        Comments are notes for people. Programs ignore them. They are very useful in config files. There, you can
        explain why a setting has a certain value. YAML allows comments. Standard JSON does not.
      </p>
      <p>
        Some tools use a format in between, called JSONC. It means “JSON with Comments”. Files like{' '}
        <code>tsconfig.json</code> and VS Code settings are JSONC.
      </p>
      <p>
        Do you need strict JSON from one of these files? The <Link href="/jsonc-to-json">JSONC to JSON converter</Link>{' '}
        removes the comments and the extra commas at the end for you. You can read more in{' '}
        <Link href="/blog/json-comments">JSON comments</Link>.
      </p>

      <h2>Indentation: YAML’s biggest strength and weakness</h2>
      <p>
        In YAML, the spaces at the start of a line decide where a value belongs. This keeps files clean. But small
        mistakes can change the meaning. Look at this:
      </p>
      <pre><code>{`database:
  host: localhost
user: admin`}</code></pre>
      <p>
        Here <code>user</code> is not indented, so it is no longer part of <code>database</code>. The file is still
        valid, so you see no error. Your app just reads the wrong setting.
      </p>
      <p>Two more rules to remember:</p>
      <ul>
        <li>YAML does not allow tabs for indentation. Use spaces only.</li>
        <li>Each level must use the same indentation. Most people use two spaces.</li>
      </ul>
      <p>
        JSON does not care about spaces at all. You can write a whole JSON file on one line. It still means the same
        thing.
      </p>

      <h2>YAML traps to watch out for</h2>
      <p>
        YAML does not need quotes. So it has to guess the type of each value. Sometimes it guesses wrong.
      </p>
      <h3>yes, no, on and off</h3>
      <p>
        Older YAML rules (version 1.1) treat <code>yes</code>, <code>no</code>, <code>on</code> and <code>off</code> as
        booleans. So a country code can turn into <code>false</code>:
      </p>
      <pre><code>{`country: NO     # may be read as false
country: "NO"   # always the text NO`}</code></pre>
      <p>
        YAML 1.2 fixed this. Now only <code>true</code> and <code>false</code> are booleans. But some popular libraries,
        such as PyYAML for Python, still follow the 1.1 rules. Putting quotes around the value is always safe.
      </p>
      <h3>Numbers that start with zero</h3>
      <p>
        In YAML 1.1, a number that starts with <code>0</code> can be read as an octal number (base 8). For example,{' '}
        <code>0755</code> becomes 493. A ZIP code like <code>01234</code> can lose its first zero or change value. Put
        quotes around codes and IDs.
      </p>
      <h3>Version numbers and decimals</h3>
      <p>
        YAML reads <code>version: 1.10</code> as the number 1.1, so the last zero is lost. Write{' '}
        <code>{`version: "1.10"`}</code> to keep it as text.
      </p>
      <h3>Values that look like dates or null</h3>
      <p>
        A <em>parser</em> is the part of a program that reads the file. Some parsers turn <code>2026-11-23</code> into a
        date. Some turn <code>~</code> or <code>null</code> into an empty value. Put quotes around them if you want plain
        text.
      </p>
      <p>
        You don’t have to remember all of this when you convert. The <Link href="/json-to-yaml">JSON to YAML
        converter</Link> adds quotes for you around strings like <code>yes</code>, <code>no</code>, <code>on</code>,{' '}
        <code>null</code> and <code>08</code>. So the YAML means exactly what your JSON meant.
      </p>

      <h2>Where each format is common</h2>
      <h3>JSON is common for</h3>
      <ul>
        <li>Web APIs and data sent between programs.</li>
        <li>
          Project files such as <code>package.json</code>.
        </li>
        <li>Data stored in browsers, logs and many databases.</li>
      </ul>
      <h3>YAML is common for</h3>
      <ul>
        <li>Kubernetes manifests (the files that say what to run in a cluster).</li>
        <li>Docker Compose files.</li>
        <li>
          GitHub Actions workflows, stored in <code>.github/workflows</code>.
        </li>
        <li>Ansible playbooks and many other build and deploy tools.</li>
        <li>OpenAPI specs, which can be written in either YAML or JSON.</li>
      </ul>

      <h2>Which one should you use?</h2>
      <ul>
        <li>
          <strong>Choose JSON</strong> when one program writes the data and another program reads it. It is strict, so
          there are fewer surprises.
        </li>
        <li>
          <strong>Choose YAML</strong> when people edit the file by hand and need comments. A config file is a good
          example.
        </li>
        <li>
          <strong>Follow your tools.</strong> If Kubernetes, Docker Compose or GitHub Actions expect YAML, use YAML. If an
          API expects JSON, send JSON.
        </li>
      </ul>

      <h2>How to convert between JSON and YAML</h2>
      <p>
        To change JSON into YAML, paste your JSON into the <Link href="/json-to-yaml">JSON to YAML converter</Link>. Pick
        a 2- or 4-space indent. Then copy or download the YAML.
      </p>
      <p>
        To go the other way, use the <Link href="/yaml-to-json">YAML to JSON converter</Link>. It follows YAML 1.2 rules,
        so <code>yes</code> and <code>no</code> stay text. It also expands anchors and aliases. These are YAML’s way to
        reuse a block.
      </p>
      <p>
        The converter shows errors with their line and column. A file with several documents split by{' '}
        <code>---</code> becomes a JSON array. Comments are lost, because JSON can’t store them.
      </p>

      <h2>Common questions</h2>
      <h3>Is YAML a superset of JSON?</h3>
      <p>
        Mostly, yes. A superset means YAML includes everything JSON has, and more. YAML 1.2 was made so that valid JSON
        is also valid YAML. The opposite is not true, because YAML has comments and other features JSON does not have.
      </p>
      <h3>Is YAML better than JSON?</h3>
      <p>
        Neither is better for everything. YAML is easier for people to read and edit. JSON is stricter and simpler for
        programs.
      </p>
      <h3>Can I use tabs in YAML?</h3>
      <p>No. YAML does not allow tabs for indentation. Use spaces, usually two for each level.</p>
      <h3>Why does my YAML value turn into true or false?</h3>
      <p>
        Your parser probably follows the older YAML 1.1 rules. There, <code>yes</code>, <code>no</code>, <code>on</code>{' '}
        and <code>off</code> are booleans. Put the value in quotes to keep it as text.
      </p>
    </>
  );
}
