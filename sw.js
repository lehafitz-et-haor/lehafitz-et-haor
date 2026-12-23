// Generated at build time. Do not edit. Version = hash of index.html.
const PREFIX = 'lhaot-';
const CACHE = PREFIX + 'd0900e82c5';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(CORE.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Pages (navigations / index.html): network-first (never from the HTTP cache, 5s timeout) so a newly uploaded index.html shows up on the next open;
// the fresh copy replaces the cached one. Offline / slow / failing network: cached copy. Everything else: cache-first, refreshed in background.
function isPage(req, url) {
  return req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('.mp4')) return;   // promo videos: network only (Safari needs Range requests; the SW would break them)

  if (isPage(req, url)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const key = new URL('./index.html', self.registration.scope).href;
      try {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 5000);
        const res = await fetch(key, { cache: 'no-store', signal: ctl.signal });
        clearTimeout(t);
        if (res && res.ok) { cache.put(key, res.clone()); return res; }
        throw new Error('bad status');
      } catch (e) {
        const hit = await cache.match(key);
        if (hit) return hit;
        return fetch(req);
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req, { cache: 'no-store' }).then((res) => { if (res && res.ok) cache.put(req, res.clone()); return res; });
    if (hit) { net.catch(() => {}); return hit; }
    return net;
  })());
});
