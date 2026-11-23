/* JSONPilot mark: JSON braces around a navigation arrow on a blue tile (48×48 grid).
 * Shared by the header logo, the Open Graph images and public/icons/icon.svg. */
export const MARK = {
  viewBox: '0 0 48 48',
  gradient: ['#4d8dff', '#1f5cf0'] as const,
  braces: [
    'M16.5 12.5c-3.4 0-4.3 1.6-4.3 4.6v3.4c0 2.2-1 3.5-3.2 3.5 2.2 0 3.2 1.3 3.2 3.5v3.4c0 3 .9 4.6 4.3 4.6',
    'M31.5 12.5c3.4 0 4.3 1.6 4.3 4.6v3.4c0 2.2 1 3.5 3.2 3.5-2.2 0-3.2 1.3-3.2 3.5v3.4c0 3-.9 4.6-4.3 4.6',
  ],
  braceWidth: 3.4,
  arrow: 'M24 15.5l6.2 15.2-6.2-3.4-6.2 3.4z',
  arrowTransform: 'rotate(45 24 24)',
} as const;
