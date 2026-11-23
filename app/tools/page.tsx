import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ToolDirectory } from '@/components/ToolDirectory';
import { pageMeta } from '@/lib/metadata';
import { SITE } from '@/lib/site';
import { TOOLS, toolHref } from '@/lib/tools';

export const metadata = pageMeta({
  title: `All ${TOOLS.length} Free JSON Tools`,
  description: `All ${TOOLS.length} free JSON tools: validate, format, repair, view, query, convert to CSV, Excel, YAML or SQL, and generate code — all in your browser.`,
  path: '/tools',
});

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: `${SITE.name} JSON tools`,
  numberOfItems: TOOLS.length,
  itemListElement: TOOLS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.label, url: `${SITE.url}${toolHref(t.id)}` })),
};

export default function ToolsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <section className="hero hero-tool">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Tools', href: '/tools' }]} />
          <h1>All JSON Tools</h1>
          <p className="lead">
            {TOOLS.length} free tools for working with JSON. Every one runs locally in your browser — your data is never uploaded.
          </p>
        </div>
      </section>
      <section className="section section-tight">
        <div className="container">
          <ToolDirectory headingLevel={2} />
        </div>
      </section>
    </>
  );
}
