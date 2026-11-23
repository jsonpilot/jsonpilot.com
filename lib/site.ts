export const SITE = {
  url: 'https://jsonpilot.com',
  name: 'JSONPilot',
  email: 'contact@jsonpilot.com',
  gaId: 'G-3V0WS27ZFM',
  brandColor: '#3075ff',
} as const;

export const NAV_LINKS = [
  { href: '/', label: 'Validator' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const;

/**
 * Social profiles shown in the footer. TODO: replace the "#" placeholders with the real profile URLs
 * (an entry with an empty href is hidden).
 */
export const SOCIAL_LINKS: { label: string; icon: 'x' | 'github' | 'linkedin' | 'facebook'; href: string }[] = [
  { label: 'JSONPilot on X', icon: 'x', href: '#' },
  { label: 'JSONPilot on GitHub', icon: 'github', href: '#' },
  { label: 'JSONPilot on LinkedIn', icon: 'linkedin', href: '#' },
  { label: 'JSONPilot on Facebook', icon: 'facebook', href: '#' },
];

export const FOOTER_LINKS = [
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
  { href: '/terms', label: 'Terms of Use' },
  { href: '/privacy-policy', label: 'Privacy Policy' },
] as const;

/** Static pages listed in sitemap.xml (tool pages are added from lib/tools.ts). */
export const PAGES = [
  { path: '/', priority: 1.0, changeFrequency: 'weekly' },
  { path: '/tools', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/blog', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/privacy-policy', priority: 0.3, changeFrequency: 'yearly' },
] as const;
