import type { Metadata } from 'next';
import { SITE } from './site';
import { getTool, toolHref, type ToolId } from './tools';

const DEFAULT_OG = { url: '/opengraph-image', width: 1200, height: 630, type: 'image/png', alt: `${SITE.name} – free online JSON tools` };

/**
 * Full per-page metadata. A page's openGraph object replaces the layout's, so the default share image
 * (app/opengraph-image.tsx) is set explicitly here. Tool pages pass `ownImage` because their
 * app/[tool]/opengraph-image.tsx must not be overridden.
 * `title` is the page part only; the layout template appends " | JSONPilot".
 */
export function pageMeta({ title, description, path, absoluteTitle = false, ownImage = false }: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  ownImage?: boolean;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: SITE.name,
      url: path,
      title: fullTitle,
      description,
      ...(!ownImage && { images: [DEFAULT_OG] }),
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, ...(!ownImage && { images: [DEFAULT_OG.url] }) },
  };
}

/** Metadata for a tool page, from the registry in lib/tools.ts. */
export function toolMeta(id: ToolId): Metadata {
  const tool = getTool(id);
  return pageMeta({ title: tool.page!.metaTitle, description: tool.page!.metaDescription, path: toolHref(id), ownImage: true });
}
