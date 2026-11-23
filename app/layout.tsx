import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { Analytics } from '@/components/Analytics';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { ServiceWorker } from '@/components/ServiceWorker';
import { getTool, NAV_MENUS, TOOL_GROUPS, toolHref, type Tool } from '@/lib/tools';

// Only labels and links reach the client-side header, not the tools' page copy.
const menuTool = (t: Tool) => ({ href: toolHref(t.id), label: t.label, desc: t.desc });
const MENU_GROUPS = TOOL_GROUPS.map(({ group, tools }) => ({ group, tools: tools.map(menuTool) }));
const NAV_MENU_DATA = NAV_MENUS.map((m) => ({ label: m.label, tools: m.tools.map((id) => menuTool(getTool(id))) }));
import { themeInitScript } from '@/components/ThemeToggle';
import { ToastProvider } from '@/components/Toast';
import { SITE } from '@/lib/site';
import './globals.css';

// Self-hosted at build time — no request to Google Fonts at runtime.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `Free Online JSON Validator & Formatter | ${SITE.name}`, template: `%s | ${SITE.name}` },
  description: 'Validate, format, minify and explore JSON instantly. Runs entirely in your browser — fast, free and private.',
  applicationName: SITE.name,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icons/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/favicon-48x48.png', type: 'image/png', sizes: '48x48' },
      { url: '/icons/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/icons/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
    ],
    apple: { url: '/icons/apple-touch-icon-180x180.png', sizes: '180x180' },
  },
  other: { 'msapplication-config': '/browserconfig.xml' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: SITE.name,
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: SITE.brandColor };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-theme is set by the inline script before paint, so React must not complain about it.
    <html lang="en" data-theme="light" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <ToastProvider>
          <Header menus={NAV_MENU_DATA} groups={MENU_GROUPS} />
          <main id="main">{children}</main>
          <Footer />
        </ToastProvider>
        <Analytics />
        <ServiceWorker />
      </body>
    </html>
  );
}
