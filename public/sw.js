// Keeps the pages you have opened available offline.
// Pages: network first, cached copy when offline. Built assets: cache first. Audio is left to the browser (Safari needs range requests).
const V = 'svadhyaya-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((res) => { const c = res.clone(); caches.open(V).then((k) => k.put(r, c)); return res; })
      .catch(() => caches.match(r).then((m) => m || caches.match('/'))));
    return;
  }
  if (u.pathname.startsWith('/_astro/') || /\.(woff2?|png|svg)$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => {
      if (res.ok && res.status === 200) { const c = res.clone(); caches.open(V).then((k) => k.put(r, c)); }
      return res;
    })));
  }
});
