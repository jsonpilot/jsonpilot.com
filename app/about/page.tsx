import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { PageHeader } from '@/components/PageHeader';
import { pageMeta } from '@/lib/metadata';
import { SITE } from '@/lib/site';

export const metadata = pageMeta({
  title: 'About JSONPilot – Free, Private JSON Tools',
  description: 'JSONPilot is a free, private toolkit to validate, format, repair and convert JSON and generate code. Everything runs in your browser.',
  absoluteTitle: true,
  path: '/about',
});

const OFFERS = [
  ['Validate, format & repair', 'Spot invalid JSON as you type with the exact line and column, beautify or minify it, sort keys, and automatically repair broken or LLM-generated JSON.'],
  ['View & query', 'Explore documents as a tree or a sortable table, run JSONPath queries, search keys and values, and measure size and LLM token counts.'],
  ['Convert', 'Convert JSON to and from CSV, Excel, YAML, XML and SQL, create Markdown tables, and flatten nested data.'],
  ['Generate code & schemas', 'Turn a JSON sample into TypeScript, Python, Java, C#, Go, Kotlin, Swift, Rust or PHP types, or a JSON Schema.'],
  ['Compare & validate', 'Diff two documents by path, deep-merge them, and validate data against JSON Schema drafts 04 to 2020-12.'],
  ['Encode & decode', 'Escape and unescape strings, Base64-encode JSON, and decode JWTs — without sending tokens to a server.'],
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About JSONPilot"
        lead="Your co-pilot for working with JSON, so you can focus on building instead of debugging."
      />
      <div className="container container-narrow prose">
        <p>
          JSONPilot helps you quickly validate, format and explore JSON. If you’ve ever struggled with messy brackets
          or confusing error messages, JSONPilot makes things easier: paste your JSON and it tells you exactly what’s
          wrong and where, so you can fix it fast.
        </p>

        <h2>Our mission</h2>
        <p>
          Our mission is to take the frustration out of working with raw JSON. We build tools that are clean,
          efficient and intuitive, so developers, analysts and students can work with structured data confidently.
        </p>

        <h2>What we offer</h2>
        <ul className="checklist">
          {OFFERS.map(([title, text]) => (
            <li key={title}>
              <Icon name="check-circle" size={20} />
              <span><strong>{title}.</strong> {text}</span>
            </li>
          ))}
        </ul>

        <h2>Private by design</h2>
        <p>Everything runs in your browser. Your JSON is never uploaded to our servers, and there’s nothing to sign up for.</p>

        <h2>Our commitment</h2>
        <p>
          We’re committed to keeping JSONPilot fast, reliable and easy to use. We improve it continually based on
          your feedback, so you can trust it in any workflow.
        </p>

        <h2>Contact us</h2>
        <p>
          Have a question, an idea or a bug to report? Email us at <a href={`mailto:${SITE.email}`}>{SITE.email}</a> — see the{' '}
          <Link href="/contact">contact page</Link> for what to include.
        </p>
      </div>
    </>
  );
}
