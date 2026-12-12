/* AMRID PUBLIC SCHOOL — Lightweight PWA Service Worker */
const CACHE_NAME = 'aps-shell-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Never intercept or cache API calls
  if (url.pathname.startsWith('/api')) return;

  // Network-first passthrough so site & admin updates always show fresh content
  event.respondWith(
    fetch(request).catch(() => caches.match(request))
  );
});
