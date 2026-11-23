import type { ReactNode } from 'react';
import { SITE } from '@/lib/site';
import Link from 'next/link';
import { getTool, groupSlug, TOOLS, toolHref, type ToolId } from '@/lib/tools';
import { Breadcrumbs } from './Breadcrumbs';
import { Icon } from './Icon';
import { ToolCards } from './ToolCards';

/** Shared layout for every tool page: breadcrumbs, hero, the tool, how-to/notes, related tools. */
export function ToolPage({ id, children }: { id: ToolId; children: ReactNode }) {
  const tool = getTool(id);
  const page = tool.page!;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: page.title,
    url: `${SITE.url}${toolHref(id)}`,
    description: page.metaDescription,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE.url },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };

  const related = TOOLS.filter((t) => t.group === tool.group && t.id !== id);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <section className="hero hero-tool">
        <div className="container">
          <Breadcrumbs items={[
            { label: 'Home', href: '/' },
            { label: 'Tools', href: '/tools' },
            { label: tool.group, href: `/tools#${groupSlug(tool.group)}` },
            { label: tool.label, href: toolHref(id) },
          ]} />
          <span className="eyebrow"><Icon name="shield" size={14} /> {tool.group} · Runs in your browser</span>
          <h1>{page.title}</h1>
          <p className="lead">{page.lead}</p>
        </div>
      </section>

      <section className="tool-section" aria-label={page.title}>
        <div className="container">{children}</div>
      </section>

      <section className="section">
        <div className="container howto">
          <div>
            <h2>How to use it</h2>
            <ol className="steps">
              {page.howTo.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </div>
          <div className="notes">
            {page.notes.map((n) => (
              <div className="note" key={n.heading}>
                <h3>{n.heading}</h3>
                <p>{n.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>More {tool.group.toLowerCase()} tools</h2>
            <p>All free, all private, all running locally in your browser.</p>
          </div>
          <ToolCards tools={related} />
          <p className="section-more">
            <Link href="/tools" className="btn btn-sm">Browse all {TOOLS.length} JSON tools <Icon name="arrow-right" /></Link>
          </p>
        </div>
      </section>
    </>
  );
}
