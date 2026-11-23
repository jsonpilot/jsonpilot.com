/* Analytics consent, remembered per browser. Google Analytics is only loaded after "granted". */
export type Consent = 'granted' | 'denied';

const KEY = 'jp.consent';
export const CONSENT_EVENT = 'jp:consent';
/** Fired to reopen the banner (footer "Cookie settings"). */
export const CONSENT_OPEN_EVENT = 'jp:consent-open';

/** Fallback for this page view when storage is blocked, so the banner can still be dismissed. */
let memory: Consent | null = null;

export function getConsent(): Consent | null {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'granted' || v === 'denied') return v;
  } catch { /* storage blocked */ }
  return memory;
}

export function setConsent(v: Consent) {
  memory = v;
  try { localStorage.setItem(KEY, v); } catch { /* private mode: applies to this page view only */ }
  window.dispatchEvent(new CustomEvent<Consent>(CONSENT_EVENT, { detail: v }));
}
