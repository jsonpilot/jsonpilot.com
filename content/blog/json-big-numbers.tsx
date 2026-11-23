import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'json-big-numbers',
  title: 'Why Does JSON.parse Change Big Numbers?',
  description: 'JSON.parse rounds whole numbers above 2^53 and drops trailing zeros without any warning. Learn why, and how to keep IDs and decimals exact.',
  date: '2026-11-23',
  readingMinutes: 5,
  tags: ['JavaScript', 'Numbers', 'APIs'],
  tools: ['json-validator', 'json-formatter', 'json-viewer'],
};

export default function Post() {
  return (
    <>
      <p>
        Paste this into your browser console. Then look closely at the result:
      </p>
      <pre><code>{`JSON.parse('{"id": 12345678901234567890}').id
// → 12345678901234567000`}</code></pre>
      <p>
        The last three digits changed, and nothing warned you. What if that number is an order ID, a database key or a
        social media post ID? Now your code points at the wrong record.
      </p>
      <p>
        This article explains why this happens. It also shows other ways numbers can change without any warning. And it
        shows you how to keep them exact.
      </p>

      <p>
        <strong>Quick answer:</strong> In JavaScript, every number uses the same format. That format can only hold whole
        numbers exactly up to <code>2^53 − 1</code>. <code>JSON.parse</code> rounds bigger whole numbers while it reads
        them. To keep big IDs exact, send them as strings, or use a parser that keeps the original text.
      </p>

      <h2>Why it happens: JavaScript has one number type</h2>
      <p>
        JSON itself has no limit on how big or how exact a number can be. JavaScript does have a limit.
      </p>
      <p>
        In JavaScript, every <code>number</code> is a 64-bit floating-point value. The official name for this format is
        IEEE 754 double precision. It keeps about 15 to 17 significant digits (the digits that carry meaning). It can only
        store whole numbers exactly up to <code>2^53 − 1</code>:
      </p>
      <pre><code>{`Number.MAX_SAFE_INTEGER // 9007199254740991`}</code></pre>
      <p>
        Any integer (a whole number) bigger than that gets rounded. It becomes the nearest value the format can hold.
      </p>
      <p>
        <code>JSON.parse</code> reads JSON text and turns it into JavaScript values. It has to give you a{' '}
        <code>number</code>, so the rounding happens while it reads. Your code never sees the first value.
      </p>
      <p>
        Then you may turn the data back into text with <code>JSON.stringify</code>. It writes out the rounded number. The
        original number is lost forever.
      </p>

      <h2>It is not only big whole numbers</h2>
      <ul>
        <li><strong>Trailing zeros disappear.</strong> <code>1.10</code> becomes <code>1.1</code>. This matters for prices, version numbers and anything you compare as text.</li>
        <li><strong>Exponents are rewritten.</strong> <code>1E3</code> comes back as <code>1000</code>.</li>
        <li><strong>Numbers that are too big turn into null.</strong> <code>1e400</code> becomes <code>Infinity</code> when it is read. Then <code>JSON.stringify(Infinity)</code> writes <code>null</code>.</li>
        <li><strong>Long decimals get shorter.</strong> <code>0.1000000000000000055511151231257827</code> becomes <code>0.1</code>.</li>
      </ul>
      <p>
        Many online JSON formatters and viewers use <code>JSON.parse</code> inside. So just “beautifying” your data (making
        it neat) in one of them can change it.
      </p>
      <p>
        Here is a good test. Format <code>{`{"id": 12345678901234567890, "price": 1.10}`}</code> and check that both values
        stay the same.
      </p>

      <h2>The best fix: send big IDs as strings</h2>
      <p>
        If you control the API, send IDs as strings: <code>{`{"id": "12345678901234567890"}`}</code>.
      </p>
      <p>
        IDs are labels, not amounts. You never add them together. So a string is the right type for them anyway.
      </p>
      <p>
        Twitter’s API is a well-known example. It added an <code>id_str</code> field next to every number{' '}
        <code>id</code> for this exact reason.
      </p>
      <p>
        The same goes for money. Send amounts as strings (<code>"19.90"</code>). Or send them as whole numbers in the
        smallest unit (<code>1990</code> cents).
      </p>

      <h2>When you can’t change the API</h2>
      <h3>Use a parser that keeps the original text</h3>
      <p>
        Libraries such as <code>lossless-json</code> and <code>json-bigint</code> don’t turn numbers into plain numbers.
        They read them into special objects or <code>BigInt</code> values instead, so nothing is lost.{' '}
        <code>BigInt</code> is a JavaScript type for very big whole numbers.
      </p>
      <p>
        These libraries are slower than the built-in parser. So use them only where it matters. This is usually the place
        where data first comes into your app.
      </p>
      <h3>Read the source text in a reviver</h3>
      <p>
        A reviver is a function you can pass to <code>JSON.parse</code>. It gets called for every value. Newer JavaScript
        engines pass it a third argument called <code>context</code>. This argument holds the original text of each value.
      </p>
      <p>
        This feature comes from the “JSON.parse source text access” proposal. Where it works, you can turn unsafe whole
        numbers into <code>BigInt</code>:
      </p>
      <pre><code>{`const data = JSON.parse(text, (key, value, context) =>
  typeof value === 'number' &&
  !Number.isSafeInteger(value) &&
  /^-?\\d+$/.test(context?.source ?? '')
    ? BigInt(context.source)
    : value,
);`}</code></pre>
      <p>
        Before you rely on it, check that every browser and runtime you use supports it. Older browsers don’t pass{' '}
        <code>context</code>. In that case, the code above leaves the value as it is.
      </p>

      <h2>Other languages have the same problem</h2>
      <ul>
        <li><strong>Python</strong> keeps whole numbers exact, but decimals become floats (decimal numbers that are not always exact). For money, use <code>json.loads(text, parse_float=decimal.Decimal)</code>.</li>
        <li><strong>Go</strong> reads numbers as <code>float64</code> when the target is <code>interface{'{}'}</code>. Call <code>decoder.UseNumber()</code> to keep them as <code>json.Number</code> strings.</li>
        <li><strong>Java (Jackson)</strong> can use <code>BigDecimal</code> for decimal values. Turn on <code>DeserializationFeature.USE_BIG_DECIMAL_FOR_FLOATS</code> to do this.</li>
        <li><strong>Databases and spreadsheets</strong> have their own limits. Excel, for example, keeps only 15 significant digits.</li>
      </ul>

      <h2>Checklist</h2>
      <ul>
        <li>In APIs you design, send IDs and money as strings (or as whole cents).</li>
        <li>For JSON from other systems, use a lossless parser where exact numbers matter. A lossless parser loses nothing.</li>
        <li>Test your whole data flow with values like <code>12345678901234567890</code> and <code>1.10</code>.</li>
        <li>
          Use tools that don’t round numbers. Every tool on JSONPilot keeps numbers exactly as written. This includes the{' '}
          <Link href="/json-formatter">formatter</Link>, <Link href="/json-validator">validator</Link>,{' '}
          <Link href="/json-viewer">viewer</Link> and converters.
        </li>
      </ul>

      <h2>Common questions</h2>
      <h3>What is the biggest safe whole number in JavaScript?</h3>
      <p>
        It is <code>Number.MAX_SAFE_INTEGER</code>, which is <code>9007199254740991</code> (<code>2^53 − 1</code>). Whole
        numbers above this may be rounded.
      </p>
      <h3>Is the number wrong in the JSON file itself?</h3>
      <p>
        No. JSON has no size limit for numbers, so the file is fine. The change happens when <code>JSON.parse</code> reads
        it.
      </p>
      <h3>Should I send IDs as numbers or strings?</h3>
      <p>
        Send big IDs as strings. You never do math with IDs, and a string keeps every digit exact.
      </p>
      <h3>Why does 1.10 become 1.1?</h3>
      <p>
        JavaScript stores the number, not the text you wrote. <code>1.10</code> and <code>1.1</code> are the same number, so
        the extra zero is lost. If the zero matters, send the value as a string.
      </p>
    </>
  );
}
