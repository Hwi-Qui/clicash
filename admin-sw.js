/* Clicash Admin — Service Worker dédié (PWA Admin indépendant) */
const ADMIN_VERSION = 'clicash-admin-v3';
const ADMIN_CORE = [
  'admin.html',
  'admin.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(ADMIN_VERSION)
      .then(c => c.addAll(ADMIN_CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith('clicash-admin-') && k !== ADMIN_VERSION)
            .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' || url.pathname.endsWith('/admin.html')) {
    e.respondWith(
      fetch(req.url, { cache: 'no-cache' }).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(ADMIN_VERSION).then(c => c.put('admin.html', copy));
        }
        return res;
      }).catch(() => caches.match('admin.html'))
    );
    return;
  }
  if (url.origin === location.origin) {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(ADMIN_VERSION).then(c => c.put(req, copy));
        }
        return res;
      }))
    );
  }
});
