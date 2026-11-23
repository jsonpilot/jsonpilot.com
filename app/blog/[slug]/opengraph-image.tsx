import { getPost, POSTS } from '@/lib/blog';
import { ogCard, OG_SIZE } from '@/lib/og';

export const alt = 'JSONPilot blog article';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const dynamic = 'force-static';

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.meta.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  return ogCard({
    eyebrow: `Blog · ${post?.meta.readingMinutes ?? 5} min read`,
    title: post?.meta.title ?? 'JSONPilot Blog',
    subtitle: post?.meta.description ?? 'Guides on working with JSON.',
  });
}
