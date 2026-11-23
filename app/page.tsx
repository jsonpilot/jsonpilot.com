import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { Shortcuts } from '@/components/Shortcuts';
import { ToolDirectory } from '@/components/ToolDirectory';
import { JsonTool } from '@/components/json-tool/JsonTool';
import { FAQS, FEATURES } from '@/lib/content';
import { pageMeta } from '@/lib/metadata';
import { SITE, SOCIAL_LINKS } from '@/lib/site';
import { TOOLS } from '@/lib/tools';

export const metadata = pageMeta({
  title: `Free Online JSON Validator & Formatter | ${SITE.name}`,
  absoluteTitle: true,
  description: 'Validate, format, repair and convert JSON online. Errors pinpointed by line and column, plus CSV, Excel and YAML converters. Free and private.',
  path: '/',
});

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE.url}/#organization`,
    name: SITE.name,
    url: `${SITE.url}/`,
    logo: `${SITE.url}/img/jsonpilot-logo.png`,
    ...(SOCIAL_LINKS.some((s) => s.href.startsWith('http')) && { sameAs: SOCIAL_LINKS.filter((s) => s.href.startsWith('http')).map((s) => s.href) }),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,
    name: SITE.name,
    url: `${SITE.url}/`,
    publisher: { '@id': `${SITE.url}/#organization` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE.name,
    url: `${SITE.url}/`,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  },
];

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <section className="hero">
        <div className="container">
          <span className="eyebrow"><Icon name="sparkles" size={14} /> Free · No sign-up · Runs in your browser</span>
          <h1>JSON Validator &amp; Formatter</h1>
          <p className="lead">
            Paste your JSON to validate it as you type, then format, minify, sort or explore it as a tree.
            Errors are pinpointed by line and column.
          </p>
        </div>
      </section>

      <section className="tool-section" id="tool" aria-label="JSON editor">
        <div className="container">
          <JsonTool />
          <Shortcuts />
        </div>
      </section>

      <section className="section" id="tools">
        <div className="container">
          <div className="section-head">
            <h2>{TOOLS.length} free JSON tools</h2>
            <p>Repair, convert, query, compare and generate code — every tool runs locally in your browser.</p>
          </div>
          <ToolDirectory />
        </div>
      </section>

      <section className="section" id="features">
        <div className="container">
          <div className="section-head">
            <h2>Everything you need to tame JSON</h2>
            <p>Built for developers, testers and data folks who want answers fast, without pop-ups or sign-ups.</p>
          </div>
          <div className="features">
            {FEATURES.map(([icon, title, text]) => (
              <article className="feature" key={title}>
                <div className="feature-icon"><Icon name={icon} size={20} /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container">
          <div className="section-head">
            <h2>Frequently asked questions</h2>
            <p>Can’t find what you’re looking for? <Link href="/contact">Get in touch</Link>.</p>
          </div>
          <div className="faq">
            {FAQS.map(([q, a], i) => (
              <details key={q} open={i === 0}>
                <summary>{q}</summary>
                <div className="answer"><p>{a}</p></div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
