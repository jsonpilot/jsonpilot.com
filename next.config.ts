import type { NextConfig } from 'next';

/*
 * Two deployment targets, one codebase:
 * - Vercel (VERCEL=1 is set by Vercel's build): Next.js runs natively, so the headers and redirects
 *   below are applied by Vercel. HTTPS and www → apex are handled in the Vercel dashboard (Domains).
 * - Anywhere else (local `npm run build`, Apache): a static export to `out/`. Headers and redirects
 *   aren't supported by static exports, so public/.htaccess provides them instead.
 * Keep the security headers here and in public/.htaccess in sync.
 */
const onVercel = !!process.env.VERCEL;

/**
 * - 'unsafe-inline' scripts: Next.js inlines its bootstrap scripts.
 * - 'unsafe-eval': Ajv compiles each JSON Schema to a function (the Schema Validator needs it).
 * - Google Tag Manager / Analytics are only contacted after the visitor allows analytics.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com",
  "font-src 'self'",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
].join('; ');

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CSP },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

const vercelConfig: NextConfig = {
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      // The service worker must be revalidated on every load so updates roll out.
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
    ];
  },
  async redirects() {
    // Old PHP URLs keep working (bookmarks, search results, backlinks).
    return [
      { source: '/index.:ext(php|html)', destination: '/', permanent: true },
      { source: '/:page(about|contact|terms|privacy-policy).php', destination: '/:page', permanent: true },
      { source: '/site.webmanifest', destination: '/manifest.webmanifest', permanent: true },
    ];
  },
};

const nextConfig: NextConfig = {
  ...(onVercel ? vercelConfig : { output: 'export' }),
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
