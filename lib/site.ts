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

/** Social profiles (@jsonpilot everywhere), shown in the footer, on the contact page and in the home page's Organization data. */
export const SOCIAL_LINKS: { label: string; name: string; icon: 'x' | 'github' | 'linkedin' | 'facebook'; href: string }[] = [
  { label: 'JSONPilot on X', name: 'X', icon: 'x', href: 'https://x.com/jsonpilot' },
  { label: 'JSONPilot on GitHub', name: 'GitHub', icon: 'github', href: 'https://github.com/jsonpilot' },
  { label: 'JSONPilot on LinkedIn', name: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/company/jsonpilot' },
  { label: 'JSONPilot on Facebook', name: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/jsonpilot' },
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
