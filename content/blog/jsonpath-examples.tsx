import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'jsonpath-examples',
  title: 'What Is JSONPath and How Do You Use It?',
  description: 'JSONPath explained with easy examples: $, dot notation, [*], search at any depth with .. and filters. Each one is shown with its result.',
  date: '2026-11-23',
  readingMinutes: 5,
  tags: ['Queries', 'JSONPath'],
  tools: ['json-path', 'json-search', 'json-viewer'],
};

export default function Post() {
  return (
    <>
      <p>
        Big JSON documents are hard to read. Often you only need one value. Or you need one field from every item in a
        list. Scrolling through hundreds of lines to find it is slow, and it is easy to make mistakes.
      </p>
      <p>
        JSONPath helps with this. It is a short way to point at the values you want. This guide uses one small sample
        document. It shows many queries and what each one returns.
      </p>

      <p>
        <strong>Quick answer:</strong> JSONPath is a query language for JSON. You write a short expression, like{' '}
        <code>$.items[*].name</code>. It returns the matching values from a document. <code>$</code> is the whole
        document. <code>.key</code> picks a field. <code>[0]</code> picks one list item, and <code>[*]</code> picks all
        of them.
      </p>

      <h2>What is JSONPath?</h2>
      <p>
        A <strong>query language</strong> is a small language for asking questions about data. JSONPath does this for
        JSON. A <strong>query</strong> or <strong>expression</strong> is one question you write in it.
      </p>
      <p>
        JSONPath started as an idea in a 2007 blog post by Stefan Goessner. In 2024 it became an official standard, RFC
        9535.
      </p>
      <p>
        Many tools were made before the standard existed. So small details can be different from tool to tool. The
        basics in this guide work almost everywhere.
      </p>

      <h2>The sample document</h2>
      <p>All the examples below use this JSON:</p>
      <pre><code>{`{
  "shop": "Corner Store",
  "items": [
    { "name": "Pen", "price": 2, "tags": ["office"] },
    { "name": "Notebook", "price": 12, "tags": ["office", "paper"] },
    { "name": "Backpack", "price": 45, "stock": 0 }
  ],
  "owner": { "name": "Sam", "email": "sam@example.com" }
}`}</code></pre>

      <h2>JSONPath syntax: the basic parts</h2>
      <ul>
        <li><code>$</code> — the root. This means the whole document. Every expression starts here.</li>
        <li><code>.key</code> — the value of a key, like <code>.shop</code>.</li>
        <li>
          <code>['key']</code> — the same thing in bracket form. Use it when a key has spaces or dashes, like{' '}
          <code>['first name']</code>.
        </li>
        <li><code>[0]</code> — one item in a list (array). Counting starts at 0.</li>
        <li><code>[*]</code> — every item in a list, or every value in an object. This is called a wildcard.</li>
        <li><code>[0:2]</code> — a slice (a part of a list): items 0 and 1. The end number is not included.</li>
        <li><code>..</code> — search at every level. This is called recursive descent.</li>
        <li><code>{`[?( … )]`}</code> — a filter. It keeps only the items that pass a test.</li>
        <li><code>@</code> — inside a filter, the item being tested right now.</li>
      </ul>

      <h2>JSONPath examples with results</h2>

      <h3>Picking single values</h3>
      <pre><code>{`$.shop                 →  "Corner Store"
$.owner.email          →  "sam@example.com"
$['owner']['email']    →  "sam@example.com"
$.items[0].name        →  "Pen"
$.items[2].price       →  45`}</code></pre>
      <p>
        <code>$.items[0]</code> on its own returns the whole first item:{' '}
        <code>{`{ "name": "Pen", "price": 2, "tags": ["office"] }`}</code>.
      </p>
      <p>
        The standard also allows <code>[-1]</code> for the last item. But some older tools don’t support it.
      </p>

      <h3>Picking many values with [*] and slices</h3>
      <pre><code>{`$.items[*].name        →  "Pen", "Notebook", "Backpack"
$.items[*].price       →  2, 12, 45
$.items[0:2].name      →  "Pen", "Notebook"
$.owner.*              →  "Sam", "sam@example.com"`}</code></pre>
      <p>
        Look at <code>$.items[*].price</code>. It returns one price for each item. This is a quick way to get one column
        from a list.
      </p>

      <h3>Searching at every level with ..</h3>
      <pre><code>{`$..name                →  "Pen", "Notebook", "Backpack", "Sam"
$..price               →  2, 12, 45
$..tags[0]             →  "office", "office"`}</code></pre>
      <p>
        <code>$..name</code> finds every <code>name</code> key, wherever it is. That includes the owner’s name, not just
        the items.
      </p>
      <p>
        This is useful when you don’t know exactly where a field is. The order of the results can be a little different
        between tools.
      </p>

      <h3>Filtering with [?(@...)]</h3>
      <pre><code>{`$.items[?(@.price > 10)].name     →  "Notebook", "Backpack"
$.items[?(@.price <= 10)].name    →  "Pen"
$.items[?(@.stock == 0)].name     →  "Backpack"`}</code></pre>
      <p>
        Read <code>{`[?(@.price > 10)]`}</code> as “keep each item where the price is more than 10”.
      </p>
      <p>
        You can compare with <code>==</code>, <code>!=</code>, <code>{`<`}</code>, <code>{`<=`}</code>,{' '}
        <code>{`>`}</code> and <code>{`>=`}</code>. The standard also lets you join tests with <code>{`&&`}</code> (and)
        and <code>{`||`}</code> (or).
      </p>
      <p>
        The third filter only matches the backpack. The pen and the notebook have no <code>stock</code> key. So the test
        is false for them.
      </p>
      <p>
        You may also see filters without the round brackets, like <code>{`[?@.price > 10]`}</code>. RFC 9535 uses this
        form. Many older tools need the round brackets, and the standard still accepts them.
      </p>

      <h2>How to test JSONPath expressions</h2>
      <p>
        The fastest way to learn is to try queries on your own data. Paste your JSON into the{' '}
        <Link href="/json-path">JSONPath Tester</Link> and type an expression.
      </p>
      <p>
        The matches change as you type. You can show the values, the paths, or both. Filters run in a safe, closed space,
        not as JavaScript. So an expression you copied from somewhere else can’t run harmful code.
      </p>
      <p>Two other tools help you write the expression in the first place:</p>
      <ul>
        <li>
          <Link href="/json-search">JSON Search</Link> finds a key or value. It shows the full path to each match, like{' '}
          <code>$.owner.email</code>. You can paste that path into the tester and build from it.
        </li>
        <li>
          The <Link href="/json-viewer">JSON Viewer</Link> shows the document as a tree you can open and close. Then you
          can see the shape of the data before you write a query.
        </li>
      </ul>

      <h2>Where is JSONPath used?</h2>
      <ul>
        <li>
          <strong>API testing.</strong> Many tools for testing and watching APIs use JSONPath. You write a path to pick a
          value from a response and check it.
        </li>
        <li>
          <strong>Kubernetes.</strong> The <code>kubectl</code> command can print fields with a JSONPath template:
          <pre><code>{`kubectl get pods -o jsonpath='{.items[*].metadata.name}'`}</code></pre>
          Note that kubectl puts the expression inside curly braces. The <code>$</code> at the start is optional there.
        </li>
        <li>
          <strong>Code.</strong> Most programming languages have JSONPath libraries.
        </li>
      </ul>

      <h3>JSONPath vs JMESPath</h3>
      <p>
        Be careful with AWS. The AWS CLI’s <code>--query</code> option uses <strong>JMESPath</strong>, not JSONPath.
        The two look alike, but they are different languages.
      </p>
      <p>
        For example, JMESPath expressions don’t start with <code>$</code>, and filters are written in a different way.
        A JSONPath expression often won’t work where JMESPath is expected.
      </p>
      <p>
        Some other AWS services, such as Step Functions, use JSONPath-style paths like <code>$.detail</code>. Always
        check which language a tool expects.
      </p>

      <h2>Common questions</h2>

      <h3>What does $ mean in JSONPath?</h3>
      <p>
        <code>$</code> is the root: the whole JSON document. Every JSONPath expression starts from it.
      </p>

      <h3>What does .. mean in JSONPath?</h3>
      <p>
        <code>..</code> searches at every level of the document. <code>$..price</code> finds every <code>price</code>{' '}
        key, no matter how deep it is.
      </p>

      <h3>What is the difference between JSONPath and JMESPath?</h3>
      <p>
        They are two separate query languages for JSON. JSONPath starts with <code>$</code> and is used by tools like
        kubectl. The AWS CLI uses JMESPath. An expression for one usually needs changes to work in the other.
      </p>

      <h3>Is JSONPath a standard?</h3>
      <p>
        Yes. Since 2024 it has an official standard, RFC 9535. Older tools may follow earlier rules that are a little
        different. So test your expression in the tool you plan to use.
      </p>
    </>
  );
}
