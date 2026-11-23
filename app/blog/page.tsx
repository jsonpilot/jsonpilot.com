import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { formatDate, POSTS, postHref } from '@/lib/blog';
import { pageMeta } from '@/lib/metadata';
import { SITE } from '@/lib/site';

export const metadata = {
  ...pageMeta({
    title: 'Blog – JSON Guides & Tips',
    description: 'Practical guides on working with JSON: fixing syntax errors, keeping numbers exact, cleaning up LLM output and converting to CSV and Excel.',
    path: '/blog',
  }),
  alternates: { canonical: '/blog', types: { 'application/rss+xml': `${SITE.url}/blog/feed.xml` } },
};

export default function BlogIndex() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${SITE.name} Blog`,
    url: `${SITE.url}/blog`,
    blogPost: POSTS.map(({ meta }) => ({
      '@type': 'BlogPosting',
      headline: meta.title,
      url: `${SITE.url}${postHref(meta.slug)}`,
      datePublished: meta.date,
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <section className="hero hero-tool">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Blog', href: '/blog' }]} />
          <h1>JSON Guides &amp; Tips</h1>
          <p className="lead">Practical, no-fluff articles on working with JSON — from fixing errors to shipping clean data.</p>
        </div>
      </section>
      <section className="section section-tight">
        <div className="container container-narrow">
          <ul className="post-list">
            {POSTS.map(({ meta }) => (
              <li key={meta.slug}>
                <article className="post-card">
                  <p className="post-meta">
                    <time dateTime={meta.date}>{formatDate(meta.date)}</time> · {meta.readingMinutes} min read
                  </p>
                  <h2><Link href={postHref(meta.slug)}>{meta.title}</Link></h2>
                  <p className="post-desc">{meta.description}</p>
                  <ul className="post-tags" aria-label="Topics">
                    {meta.tags.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </article>
              </li>
            ))}
          </ul>
          <p className="post-feed"><a href="/blog/feed.xml">Subscribe via RSS</a></p>
        </div>
      </section>
    </>
  );
}
