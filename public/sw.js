/* JSONPilot service worker — makes visited tools work offline.
 * - Pages: network first (always fresh when online), cached copy when offline.
 * - /_next/static: content-hashed, so cache first.
 * - Other same-origin files (icons, fonts, navigation data): stale-while-revalidate.
 * Only same-origin GET requests are handled; analytics and the contact form go straight to the network. */
const VERSION = 'v1';
const PAGES = `jp-pages-${VERSION}`;
const ASSETS = `jp-assets-${VERSION}`;
const PRECACHE = ['/', '/tools', '/json-validator', '/json-formatter'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PAGES).then((cache) => cache.addAll(PRECACHE)).catch(() => { /* offline install: pages are cached on visit */ }),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([PAGES, ASSETS]);
    for (const key of await caches.keys()) if (key.startsWith('jp-') && !keep.has(key)) await caches.delete(key);
    await self.clients.claim();
  })());
});

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (err) {
    const cached = (await cache.match(request, { ignoreSearch: true })) || (fallbackUrl && (await cache.match(fallbackUrl)));
    if (cached) return cached;
    throw err;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request, { ignoreSearch: true });
  const fresh = fetch(request).then((response) => {
    if (response.ok) cache.put(request, response.clone());
    return response;
  });
  if (cached) { fresh.catch(() => {}); return cached; }
  return fresh;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname === '/sw.js') return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, PAGES, '/'));
  } else if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(cacheFirst(request));
  } else if (url.searchParams.has('_rsc') || url.pathname.endsWith('.txt')) {
    // Client-side navigation payloads: fresh when online, cached when offline.
    event.respondWith(networkFirst(request, PAGES));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});
