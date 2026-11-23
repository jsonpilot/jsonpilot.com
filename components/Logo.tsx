import { useId } from 'react';
import { MARK } from '@/lib/brand';

/** The JSONPilot mark (blue tile with braces and a navigation arrow). */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  const id = `jp-g${useId().replace(/:/g, '')}`;
  return (
    <svg width={size} height={size} viewBox={MARK.viewBox} className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={MARK.gradient[0]} />
          <stop offset="1" stopColor={MARK.gradient[1]} />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill={`url(#${id})`} />
      <g fill="none" stroke="#fff" strokeWidth={MARK.braceWidth} strokeLinecap="round" strokeLinejoin="round">
        {MARK.braces.map((d) => <path key={d} d={d} />)}
      </g>
      <path d={MARK.arrow} fill="#fff" transform={MARK.arrowTransform} />
    </svg>
  );
}

/** Mark + wordmark. The wordmark is real text, so it is crisp at any size and follows the theme ("JSONPilot"). */
export function Logo({ height = 32 }: { height?: number }) {
  return (
    <span className="logo" style={{ fontSize: height * 0.66 }}>
      <LogoMark size={height} />
      <span className="logo-word">JSON<span className="logo-accent">Pilot</span></span>
    </span>
  );
}
