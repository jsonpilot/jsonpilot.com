import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'json-to-typescript-types',
  title: 'How to Create TypeScript Types from JSON?',
  description: 'How to create TypeScript types from JSON: interfaces, optional fields, unions and lists of objects. Plus why you still need checks when the app runs.',
  date: '2026-11-23',
  readingMinutes: 7,
  tags: ['TypeScript', 'Code Generation'],
  tools: ['json-to-typescript', 'json-schema-generator', 'json-validator'],
};

export default function Post() {
  return (
    <>
      <p>
        You got some JSON from an API. Now you want your editor to know what is inside it. That is what TypeScript
        types are for. A type describes the shape of your data. It says which keys exist, and what kind of value each
        key holds.
      </p>
      <p>
        This guide shows you how to write types for JSON by hand. It also shows how to deal with the tricky cases. And
        it shows how to make types in a few seconds with a tool.
      </p>

      <p>
        <strong>Quick answer:</strong> Write an <code>interface</code> that lists each key in your JSON and its type. Or
        paste a JSON sample into a generator that writes the interfaces for you. Types only help while you write code.
        So check real data while the app runs, with a schema or a validation library.
      </p>

      <h2>Why add types to JSON?</h2>
      <p>
        In TypeScript, <code>JSON.parse()</code> returns the type <code>any</code>. So does <code>response.json()</code>{' '}
        when you use <code>fetch</code>. The type <code>any</code> means “this can be anything”. So your editor can’t warn
        you about a typo like <code>user.nmae</code>. It also can’t suggest keys as you type.
      </p>
      <p>Once you give the data a proper type, you get:</p>
      <ul>
        <li>Autocomplete for every key, even deep inside nested objects (objects inside other objects).</li>
        <li>An error when you spell a key wrong or use a value the wrong way.</li>
        <li>
          Safer changes. When the API changes, you update the type. Then the compiler (the tool that checks and builds
          your code) shows every place that breaks.
        </li>
      </ul>

      <h2>How do you write a TypeScript type for JSON?</h2>
      <p>Start with a real sample of the data:</p>
      <pre><code>{`{
  "id": 42,
  "name": "Ada Lovelace",
  "active": true,
  "address": { "city": "London", "country": "UK" },
  "tags": ["admin", "beta"]
}`}</code></pre>
      <p>
        Each JSON value matches a TypeScript type. Strings become <code>string</code>, numbers become{' '}
        <code>number</code>, <code>true</code> and <code>false</code> become <code>boolean</code>, and{' '}
        <code>null</code> stays <code>null</code>. An array of strings is <code>string[]</code>. A nested object gets its
        own interface.
      </p>
      <pre><code>{`interface Address {
  city: string;
  country: string;
}

interface User {
  id: number;
  name: string;
  active: boolean;
  address: Address;
  tags: string[];
}`}</code></pre>
      <p>Now you can use it:</p>
      <pre><code>{`const user: User = await response.json();
console.log(user.address.city); // autocomplete works here`}</code></pre>
      <p>
        Be careful: this line does not check anything. You are telling TypeScript “trust me, the data looks like this”.
        We will come back to that below.
      </p>

      <h2>Should you use interface or type?</h2>
      <p>
        Both can describe a JSON object. For plain data, they work almost the same. You can grow an interface with{' '}
        <code>extends</code>. You can also declare it again to add more fields.
      </p>
      <p>
        A type alias is written like <code>{`type User = { … }`}</code>. It can also name things an interface can’t. One
        example is a union like <code>{`string | number`}</code>. For JSON, either is fine. Pick one style and use it in
        your whole project.
      </p>

      <h2>How do you handle optional fields?</h2>
      <p>
        Some keys are not always there. Put a <code>?</code> after the key name to mark it as optional. This is
        different from a key that is always there but can be <code>null</code>:
      </p>
      <pre><code>{`interface User {
  id: number;
  nickname?: string;        // the key may be missing
  deletedAt: string | null; // the key is always there, the value may be null
}`}</code></pre>
      <p>
        Real APIs sometimes do both. In that case write <code>{`nickname?: string | null`}</code>.
      </p>

      <h2>What if a field can hold different types?</h2>
      <p>
        Use a <strong>union type</strong>. A union means “one of these”. You write it with a <code>|</code> between the
        options:
      </p>
      <pre><code>{`interface Product {
  id: number | string;
  status: "active" | "paused" | "deleted";
}`}</code></pre>
      <p>
        The second line is a union of fixed text values. It is very useful, but a generator can’t guess it. It only sees
        the values in your sample, so it writes <code>string</code>. You add the list of allowed values yourself.
      </p>

      <h2>How do you type an array of objects?</h2>
      <p>Many APIs return a list at the top level:</p>
      <pre><code>{`[
  { "id": 1, "title": "Buy milk", "done": false },
  { "id": 2, "title": "Call Sam", "done": true, "note": "after 5pm" }
]`}</code></pre>
      <p>Write one interface for a single item. Then add <code>[]</code> to mean “a list of these”:</p>
      <pre><code>{`interface Todo {
  id: number;
  title: string;
  done: boolean;
  note?: string; // only some items have it
}

type TodoList = Todo[];`}</code></pre>
      <p>
        If an array holds mixed values, use a union inside brackets: <code>{`(string | number)[]`}</code>. What if the
        array is empty in your sample? Then nobody can tell what goes in it. You will need to fill in the item type
        yourself.
      </p>

      <h2>How to generate TypeScript types from JSON automatically</h2>
      <p>
        Writing types by hand is fine for small objects. For a big API response, let a tool do the boring part. With the{' '}
        <Link href="/json-to-typescript">JSON to TypeScript generator</Link>:
      </p>
      <ol>
        <li>Paste a sample that is typical of your data, such as a real API response.</li>
        <li>Set the name of the root type. Choose interfaces or type aliases.</li>
        <li>Copy the code or download it as a file.</li>
      </ol>
      <p>
        The tool works out nested types, arrays and optional fields for you. A key that only some array items have
        becomes optional. A field that holds different types in different items gets a union.
      </p>
      <p>
        Some keys are not valid names in code, such as <code>{`"user-name"`}</code>. The tool puts quotes around them, so
        they still work.
      </p>
      <p>
        If the tool can’t read your sample, the JSON probably has a syntax error. Paste it into the{' '}
        <Link href="/json-validator">JSON Validator</Link> to find the exact line. Or see{' '}
        <Link href="/blog/common-json-errors">the most common JSON errors</Link>.
      </p>

      <h2>Why generated types are only a starting point</h2>
      <p>A generator can only see the sample you give it. It can’t know:</p>
      <ul>
        <li>About fields that were missing from your sample.</li>
        <li>What type a field has when it happened to be <code>null</code> in every item.</li>
        <li>The allowed values of a field like <code>status</code>.</li>
        <li>
          That <code>{`"2026-11-23"`}</code> is a date. JSON has no date type, so it stays a <code>string</code>.
        </li>
        <li>
          That a very large ID may lose digits in JavaScript, whatever the type says. See{' '}
          <Link href="/blog/json-big-numbers">big numbers in JSON</Link>.
        </li>
      </ul>
      <p>
        So read the output. Give the types clear names. Make them stricter wherever you know more than the sample
        shows. A sample with several different items gives a much better result than a single one.
      </p>

      <h2>Types do not check your data at runtime</h2>
      <p>
        This is the part many people miss. “Runtime” means the time when your app is running. TypeScript types are
        removed when your code is turned into JavaScript. So when the app runs, the types are gone.
      </p>
      <p>
        If the API suddenly sends <code>{`"id": "42"`}</code> instead of <code>42</code>, nothing stops it. Your code
        just breaks later, somewhere else.
      </p>
      <p>To check data while the app runs, you need validation. Here are two common ways:</p>
      <ul>
        <li>
          <strong>JSON Schema.</strong> A schema is a JSON document that describes the rules your data must follow. You
          can make one from the same sample with the{' '}
          <Link href="/json-schema-generator">JSON Schema Generator</Link>. Then add your own rules, and check data
          against it in your app. Read <Link href="/blog/what-is-json-schema">what JSON Schema is</Link> to learn more.
        </li>
        <li>
          <strong>A validation library.</strong> Libraries such as Zod let you write the rules in TypeScript. You then
          get the type from those rules. So the rules and the type always match.
        </li>
      </ul>
      <p>
        A good habit is to check data where it enters your app: API responses, uploaded files and user input. After that
        check, you can trust your types.
      </p>

      <h2>Common questions</h2>

      <h3>Can TypeScript import a JSON file directly?</h3>
      <p>
        Yes. Turn on <code>resolveJsonModule</code> in <code>tsconfig.json</code>. Then{' '}
        <code>{`import data from "./data.json"`}</code> works, and the type is taken from the file. This only works for
        files you have when you build. It does not work for data you fetch later.
      </p>

      <h3>Does JSON.parse check my types?</h3>
      <p>
        No. It returns <code>any</code>. The type you write is only a promise you make to the compiler. Nothing is
        checked while the code runs.
      </p>

      <h3>Should I use unknown instead of any?</h3>
      <p>
        Yes, if you plan to validate the data. With <code>unknown</code>, TypeScript makes you check a value before you
        use it. That is exactly what you want for data from outside your app.
      </p>

      <h3>What is the difference between an optional field and null?</h3>
      <p>
        <code>{`name?: string`}</code> means the key may be missing. <code>{`name: string | null`}</code> means the key is
        always there, but its value may be <code>null</code>.
      </p>
    </>
  );
}
