import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Icon } from '@/components/Icon';
import { ToolCards } from '@/components/ToolCards';
import { formatDate, getPost, POSTS, postHref, relatedPosts } from '@/lib/blog';
import { pageMeta } from '@/lib/metadata';
import { SITE } from '@/lib/site';
import { getTool } from '@/lib/tools';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.meta.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const { meta } = post;
  const base = pageMeta({ title: meta.title, description: meta.description, path: postHref(meta.slug), absoluteTitle: true, ownImage: true });
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: 'article',
      publishedTime: meta.date,
      modifiedTime: meta.updated ?? meta.date,
      authors: [`${SITE.name} Team`],
      tags: meta.tags,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const { meta, Content } = post;
  const url = `${SITE.url}${postHref(meta.slug)}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: meta.title,
    description: meta.description,
    url,
    mainEntityOfPage: url,
    image: `${url}/opengraph-image`,
    datePublished: meta.date,
    dateModified: meta.updated ?? meta.date,
    keywords: meta.tags.join(', '),
    author: { '@type': 'Organization', name: `${SITE.name} Team`, url: SITE.url },
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url, logo: { '@type': 'ImageObject', url: `${SITE.url}/img/jsonpilot-logo.png` } },
  };
  const more = relatedPosts(meta.slug, 4);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <article>
        <header className="hero hero-tool post-hero">
          <div className="container container-narrow">
            <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Blog', href: '/blog' }, { label: meta.title, href: postHref(meta.slug) }]} />
            <h1>{meta.title}</h1>
            <p className="post-meta">
              By {SITE.name} Team · <time dateTime={meta.date}>{formatDate(meta.date)}</time> · {meta.readingMinutes} min read
            </p>
          </div>
        </header>
        <div className="container container-narrow prose post-body">
          <Content />
        </div>
      </article>

      <section className="section section-tight">
        <div className="container container-narrow">
          <div className="post-cta">
            <h2>Try it yourself</h2>
            <p>Free tools mentioned in this article — they run in your browser, so your data never leaves your device.</p>
            <ToolCards tools={meta.tools.map(getTool)} />
          </div>

          {more.length > 0 && (
            <div className="post-more">
              <h2>Related articles</h2>
              <ul className="post-more-list">
                {more.map(({ meta: m }) => (
                  <li key={m.slug}>
                    <Link href={postHref(m.slug)}>{m.title}</Link>
                    <span className="post-meta">{m.readingMinutes} min read</span>
                  </li>
                ))}
              </ul>
              <Link href="/blog" className="btn btn-sm">All articles <Icon name="arrow-right" /></Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
