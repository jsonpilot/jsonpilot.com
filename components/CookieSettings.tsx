'use client';

import { CONSENT_OPEN_EVENT } from '@/lib/consent';

/** Footer link that reopens the analytics consent banner. */
export function CookieSettings() {
  return (
    <button type="button" className="footer-link-btn" onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}>
      Cookie settings
    </button>
  );
}
