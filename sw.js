// Minimal control service worker (only registered when the page is loaded with
// ?sw=1). Caches the shell so we can compare a cold network launch vs a
// SW-cached launch. Intentionally tiny.
const CACHE = 'pwalab-v1';
const SHELL = ['./', './index.html', './manifest.json'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL).catch(() => {})));
});
self.addEventListener('activate', (e) => {
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate') {
    // stale-while-revalidate the shell
    e.respondWith(
      caches.open(CACHE).then(async (c) => {
        const cached = await c.match('./');
        const net = fetch(e.request).then((r) => { c.put('./', r.clone()); return r; }).catch(() => null);
        return cached || net || new Response('offline', { status: 503 });
      })
    );
  }
});
