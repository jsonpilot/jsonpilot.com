import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'what-is-json-schema',
  title: 'What Is JSON Schema?',
  description: 'What is JSON Schema? An easy guide for beginners: what it does, a simple example, how to check data with it, and how to make one.',
  date: '2026-11-23',
  readingMinutes: 6,
  tags: ['Basics', 'Schema'],
  tools: ['json-schema-validator', 'json-schema-generator', 'json-validator'],
};

export default function Post() {
  return (
    <>
      <p>
        JSON lets you write data in almost any shape. That freedom is handy, but it also causes bugs. A field goes
        missing. A number arrives as text. A list shows up where you expected one value.
      </p>
      <p>
        JSON Schema is a way to write down the shape your data should have. A program can then check real data against
        it. This guide explains how it works, with a small example you can try.
      </p>

      <p>
        <strong>Quick answer:</strong> JSON Schema is a standard way to describe what JSON data should look like. It
        says which fields the data must have, what type each field is, and which values are allowed. A validator then
        checks your data against it. It lists anything that doesn’t match.
      </p>

      <h2>What problem does JSON Schema solve?</h2>
      <p>Say your app expects a user like this:</p>
      <pre><code>{`{ "name": "Ada", "age": 36 }`}</code></pre>
      <p>But one day it receives this:</p>
      <pre><code>{`{ "age": "thirty-six" }`}</code></pre>
      <p>
        This is valid JSON. The syntax is fine, so a normal parser (a program that reads JSON) accepts it. But the data is wrong: the name
        is missing, and the age is text instead of a number. Your app may crash later, far away from the real cause.
      </p>
      <p>
        There are two different checks here. A <Link href="/json-validator">JSON validator</Link> checks the{' '}
        <em>syntax</em>: commas, quotes and brackets. JSON Schema checks the <em>content</em>: the right fields, with the
        right types and values. You can read more about both in{' '}
        <Link href="/blog/how-to-validate-json">how to validate JSON</Link>.
      </p>

      <h2>A simple JSON Schema example</h2>
      <p>A schema is itself written in JSON. Here is one for a user:</p>
      <pre><code>{`{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "name": { "type": "string", "minLength": 1 },
    "age": { "type": "integer", "minimum": 0 },
    "email": { "type": "string", "format": "email" },
    "tags": {
      "type": "array",
      "items": { "type": "string" }
    }
  },
  "required": ["name", "email"]
}`}</code></pre>
      <p>
        In plain words, this says: “The data must be an object. <code>name</code> is text with at least one character.{' '}
        <code>age</code> is a whole number, zero or more. <code>email</code> is text that looks like an email address.{' '}
        <code>tags</code> is a list of text values. <code>name</code> and <code>email</code> must always be there.”
      </p>

      <h2>The main keywords, explained</h2>
      <p>The words in a schema, like <code>type</code> and <code>required</code>, are called <em>keywords</em>. These are the ones you will use most:</p>
      <ul>
        <li>
          <strong>$schema</strong> says which version of JSON Schema the file uses.
        </li>
        <li>
          <strong>type</strong> sets the kind of value: <code>string</code>, <code>number</code>, <code>integer</code>,{' '}
          <code>boolean</code>, <code>object</code>, <code>array</code> or <code>null</code>.
        </li>
        <li>
          <strong>properties</strong> lists the fields of an object and gives each one its own rules.
        </li>
        <li>
          <strong>required</strong> lists the fields that must be present.
        </li>
        <li>
          <strong>items</strong> sets the rules for every item in an array.
        </li>
        <li>
          <strong>minimum</strong> and <strong>maximum</strong> limit numbers. <strong>minLength</strong> and{' '}
          <strong>maxLength</strong> limit the length of text.
        </li>
        <li>
          <strong>enum</strong> lists the only values allowed, such as <code>{`["small", "medium", "large"]`}</code>.
        </li>
        <li>
          <strong>format</strong> checks common text patterns, such as <code>email</code>, <code>date</code> or{' '}
          <code>uuid</code>.
        </li>
        <li>
          <strong>additionalProperties</strong> set to <code>false</code> rejects any field you didn’t list.
        </li>
      </ul>
      <p>
        Two rules surprise many beginners. First, listing a field under <code>properties</code> does not make it
        required. Only <code>required</code> does that. Second, extra fields are allowed by default. Add{' '}
        <code>{`"additionalProperties": false`}</code> if you want to block them.
      </p>

      <h2>How to validate JSON against a schema</h2>
      <p>Let’s check this data against the schema above:</p>
      <pre><code>{`{
  "name": "Ada",
  "age": -5,
  "tags": ["admin", 42]
}`}</code></pre>
      <p>A validator would report three problems:</p>
      <ul>
        <li>
          <code>age</code> is below the minimum of 0.
        </li>
        <li>
          The second item in <code>tags</code> is a number, not a string.
        </li>
        <li>
          <code>email</code> is missing, but it is required.
        </li>
      </ul>
      <p>
        To try it yourself, open the <Link href="/json-schema-validator">JSON Schema Validator</Link>. Paste your data on
        the left and your schema on the right. It checks as you type. Each error shows the path to the wrong value and
        what was expected.
      </p>
      <p>
        It also catches a problem that is easy to miss. Say you spell a keyword wrong, such as “requred”. Validators just
        ignore it, so the rule stops working without any warning. JSONPilot shows unknown keywords as warnings, so you
        can find and fix these typos.
      </p>
      <p>
        In your own code, you use a validator library. In JavaScript, Ajv is the most widely used one. In Python, the{' '}
        <code>jsonschema</code> package works like this:
      </p>
      <pre><code>{`from jsonschema import validate, ValidationError

try:
    validate(instance=data, schema=schema)
    print("Valid!")
except ValidationError as e:
    print("Invalid:", e.message)`}</code></pre>
      <p>
        Note that some libraries skip <code>format</code> checks unless you turn them on. Check your library’s docs if
        bad emails get through.
      </p>

      <h2>What are JSON Schema drafts?</h2>
      <p>
        JSON Schema has had several versions, called <em>drafts</em>. The <code>$schema</code> line tells the validator
        which one your schema uses. You will see draft-07 and 2020-12 most often. The JSONPilot validator
        supports draft-04, 06, 07, 2019-09 and 2020-12. If a schema has no <code>$schema</code> line, it uses draft-07.
      </p>

      <h2>How to generate a schema from sample data</h2>
      <p>
        Writing a schema by hand takes time. A faster way is to start from an example. Paste a sample into the{' '}
        <Link href="/json-schema-generator">JSON Schema Generator</Link>. It works out the types and required fields for
        you. It also handles nested objects, arrays and common formats.
      </p>
      <p>
        For arrays of objects, it looks at every item. A key found in all items becomes required. A key found in only some
        items becomes optional. You can choose 2020-12 or draft-07, and whether to allow extra fields.
      </p>
      <p>
        A generated schema is a starting point. It can’t know the special rules of your app. Add things like <code>enum</code>,{' '}
        <code>minimum</code> and descriptions afterwards. Then test it with the validator.
      </p>

      <h2>Where is JSON Schema used?</h2>
      <ul>
        <li>
          <strong>APIs.</strong> OpenAPI, a popular way to document APIs, describes request and response data with JSON
          Schema.
        </li>
        <li>
          <strong>Code editors.</strong> VS Code uses schemas to give autocomplete and warnings in files like{' '}
          <code>package.json</code>.
        </li>
        <li>
          <strong>AI tools.</strong> Many AI APIs accept a JSON Schema that describes the output you want back. Even so,
          you should still check the result. See <Link href="/blog/fix-llm-json">how to fix JSON from an LLM</Link>.
        </li>
        <li>
          <strong>Config files.</strong> A schema can check a config file before your app starts.
        </li>
      </ul>

      <h2>Common questions</h2>
      <h3>Is JSON Schema the same as JSON?</h3>
      <p>
        No. JSON is the data format. A JSON Schema is a JSON document that describes what other JSON data should look
        like.
      </p>
      <h3>Does JSON Schema check for syntax errors?</h3>
      <p>
        No. Your data must be valid JSON before a schema can check it. Fix syntax problems first with a JSON validator.
      </p>
      <h3>Which JSON Schema draft should I use?</h3>
      <p>
        For a new project, use 2020-12 if your tools support it. If they don’t, draft-07 is a safe and widely supported
        choice.
      </p>
      <h3>Can I create a JSON Schema automatically?</h3>
      <p>
        Yes. A schema generator can build one from sample data. Review it and add your own rules before you rely on it.
      </p>
    </>
  );
}
