import type { MetadataRoute } from 'next';
import { PAGES, SITE } from '@/lib/site';
import { POSTS, postHref } from '@/lib/blog';
import { TOOLS, toolHref } from '@/lib/tools';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const pages = PAGES.map((p) => ({
    url: `${SITE.url}${p.path}`,
    lastModified,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));
  const tools = TOOLS.map((t) => ({
    url: `${SITE.url}${toolHref(t.id)}`,
    lastModified,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));
  const posts = POSTS.map(({ meta }) => ({
    url: `${SITE.url}${postHref(meta.slug)}`,
    lastModified: new Date(`${meta.updated ?? meta.date}T00:00:00Z`),
    changeFrequency: 'yearly' as const,
    priority: 0.6,
  }));
  // Keep the home page first, then tools, then the rest, then articles.
  return [pages[0], ...tools, ...pages.slice(1), ...posts];
}
