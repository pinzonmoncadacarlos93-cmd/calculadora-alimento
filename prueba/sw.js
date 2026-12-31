/* Guarda la app (no los datos) en el teléfono para que abra sin internet */
const PRE = 'prueba-seg-', CACHE = PRE + 'v12';
const FILES = ['./', './index.html', './config.js?v=2', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png',
  './lib/jspdf.umd.min.js', './fonts/inter-latin-400-normal.woff2', './fonts/inter-latin-500-normal.woff2', './fonts/inter-latin-600-normal.woff2',
  './fonts/space-grotesk-latin-500-normal.woff2', './fonts/space-grotesk-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith(PRE) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* Con internet toma la versión nueva; sin internet usa la guardada */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(e.request, c))); }
    return r;
  }).catch(() => caches.open(CACHE).then(k => k.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? k.match('./index.html') : Response.error())))));
});
