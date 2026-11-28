// Service worker for the admin app only (scope /admin). Pages: network first. App files: cache first.
// Database requests go to another origin and are never cached.
const CACHE = 'elite-admin-v1';

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.add('/admin')).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));

const keep = (key, response) => { if (response.ok) { const copy = response.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); } return response; };

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (request.mode === 'navigate') {
    e.respondWith(fetch(request).then((r) => keep('/admin', r)).catch(() => caches.match('/admin')));
  } else if (/^\/(assets|brand|admin-icons)\//.test(url.pathname)) {
    e.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((r) => keep(request, r))));
  }
});
