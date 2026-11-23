/* Shared 1200×630 Open Graph card, rendered at build time by next/og. */
import { ImageResponse } from 'next/og';
import { MARK } from './brand';
import { SITE } from './site';

export const OG_SIZE = { width: 1200, height: 630 };

export function ogCard({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          padding: '64px 72px', background: 'linear-gradient(135deg, #0b1220 0%, #111a33 55%, #16245a 100%)', color: '#fff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <svg width="68" height="68" viewBox={MARK.viewBox}>
            <defs>
              <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={MARK.gradient[0]} />
                <stop offset="1" stopColor={MARK.gradient[1]} />
              </linearGradient>
            </defs>
            <rect width="48" height="48" rx="12" fill="url(#g)" />
            <path d={MARK.braces[0]} fill="none" stroke="#fff" strokeWidth={MARK.braceWidth} strokeLinecap="round" strokeLinejoin="round" />
            <path d={MARK.braces[1]} fill="none" stroke="#fff" strokeWidth={MARK.braceWidth} strokeLinecap="round" strokeLinejoin="round" />
            <path d={MARK.arrow} fill="#fff" transform={MARK.arrowTransform} />
          </svg>
          <div style={{ display: 'flex', fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>
            JSON<span style={{ color: '#6b9dff' }}>Pilot</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', fontSize: 26, color: '#8fb0ff', letterSpacing: 2, textTransform: 'uppercase' }}>{eyebrow}</div>
          <div style={{ display: 'flex', fontSize: title.length > 28 ? 68 : 80, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
          <div style={{ display: 'flex', fontSize: 30, color: '#b7c3dc', lineHeight: 1.35, maxWidth: 980 }}>{subtitle}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, color: '#8a97b3' }}>
          <span>Free · No sign-up · Runs in your browser</span>
          <span>{new URL(SITE.url).hostname}</span>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
