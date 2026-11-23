import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.name,
    description: 'Free, private JSON tools: validate, format, repair, convert, generate code and more — works offline.',
    id: '/',
    start_url: '/',
    scope: '/',
    categories: ['developer', 'productivity', 'utilities'],
    display: 'standalone',
    theme_color: SITE.brandColor,
    background_color: '#ffffff',
    icons: [
      { src: '/icons/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
    shortcuts: [
      { name: 'JSON Validator', url: '/json-validator' },
      { name: 'JSON Formatter', url: '/json-formatter' },
      { name: 'JSON Repair', url: '/json-repair' },
      { name: 'All tools', url: '/tools' },
    ],
  };
}
