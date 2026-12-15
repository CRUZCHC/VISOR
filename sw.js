const CACHE = 'visor-gpkg-v2';
const SHELL = ['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png',
  'vendor/leaflet.js','vendor/leaflet.css','vendor/proj4.js','vendor/sql-wasm.js','vendor/sql-wasm.wasm'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;
  const isPage = e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html');
  const save = res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return res; };
  if (isPage) {
    // la página: red primero (así llegan las actualizaciones), caché si no hay conexión
    e.respondWith(fetch(e.request).then(save).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(save)));
  }
});
