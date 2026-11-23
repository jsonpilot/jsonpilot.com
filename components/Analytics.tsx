'use client';

import Link from 'next/link';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { CONSENT_EVENT, CONSENT_OPEN_EVENT, getConsent, setConsent, type Consent } from '@/lib/consent';
import { SITE } from '@/lib/site';

declare global {
  interface Window { gtag?: (...args: unknown[]) => void; [key: `ga-disable-${string}`]: boolean | undefined }
}

/** Remove Google Analytics cookies (_ga, _ga_XXXX) for this domain and its parent. */
function clearGaCookies() {
  const host = window.location.hostname;
  const domains = ['', host, `.${host.replace(/^www\./, '')}`];
  for (const c of document.cookie.split(';')) {
    const name = c.split('=')[0].trim();
    if (!/^_ga/.test(name)) continue;
    for (const d of domains) document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ''}`;
  }
}

const subscribeConsent = (onChange: () => void) => {
  window.addEventListener(CONSENT_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_EVENT, onChange);
};
const noSubscribe = () => () => {};
const isLiveHost = () => window.location.hostname === new URL(SITE.url).hostname;

/**
 * Google Analytics, loaded only on the live domain and only after the visitor accepts.
 * JSON entered into the tools is never sent anywhere — analytics only sees page views.
 */
export function Analytics() {
  // Browser-only facts, read through useSyncExternalStore so server HTML and hydration agree.
  const live = useSyncExternalStore(noSubscribe, isLiveHost, () => false);
  const consent = useSyncExternalStore(subscribeConsent, getConsent, () => undefined);
  const [reopened, setReopened] = useState(false);
  const pathname = usePathname();
  const firstPath = useRef(pathname);

  // "Cookie settings" in the footer reopens the banner.
  useEffect(() => {
    const onOpen = () => setReopened(true);
    window.addEventListener(CONSENT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, onOpen);
  }, []);

  // Shown on the live site (and in development so it can be tested) until the visitor chooses.
  const bannerOpen = reopened || (consent === null && (live || process.env.NODE_ENV !== 'production'));

  const enabled = live && consent === 'granted';

  // Withdrawing consent stops GA immediately (if it was loaded) and removes its cookies.
  useEffect(() => {
    window[`ga-disable-${SITE.gaId}`] = !enabled;
    if (consent === 'denied') clearGaCookies();
  }, [enabled, consent]);

  // The first page view is sent by gtag('config'); client-side navigations are reported here.
  useEffect(() => {
    if (!enabled || pathname === firstPath.current) return;
    firstPath.current = '';
    window.gtag?.('event', 'page_view', { page_path: pathname, page_location: window.location.href });
  }, [enabled, pathname]);

  const choose = (c: Consent) => { setConsent(c); setReopened(false); };

  return (
    <>
      {enabled && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${SITE.gaId}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${SITE.gaId}');`}
          </Script>
        </>
      )}
      {bannerOpen && (
        <div className="consent" role="dialog" aria-live="polite" aria-label="Analytics cookies">
          <p>
            May we use Google Analytics cookies to count visits and see which tools are used? The JSON you work with is
            never sent anywhere either way. <Link href="/privacy-policy#analytics">Privacy policy</Link>
          </p>
          <div className="consent-actions">
            <button type="button" className="btn btn-sm" onClick={() => choose('denied')}>No thanks</button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => choose('granted')}>Allow analytics</button>
          </div>
        </div>
      )}
    </>
  );
}
