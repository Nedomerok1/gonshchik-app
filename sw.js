// Офлайн-режим сайта: после первого захода игра открывается и без интернета.
// Игра (index.html) — сначала из сети (чтобы всегда была новая версия), без сети — из кэша.
// three.js, иконки, manifest — из кэша.
const CACHE = 'gonshchik-v2';
const CORE = ['index.html', 'three.min.js', 'manifest.webmanifest', 'favicon.ico',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gonshchik-v') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
function fromNet(req, key) {
  return fetch(req, { cache: 'no-cache' }).then(r => {
    if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(key || req, cp)); }
    return r;
  });
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // сервер игры (wss) и прочее — мимо
  // Build checks always use the network. Don't retain timestamped manifests.
  if (url.pathname.endsWith('/version.json')) return;
  // A gallery or other document must not replace the offline game.
  const base = new URL(self.registration.scope).pathname;
  const isPage = url.pathname === base || url.pathname === base + 'index.html';
  if (!isPage && req.mode === 'navigate') return;
  if (isPage) {
    const key = 'index.html';
    // сеть, но если она молчит дольше 5 с — отдаём сохранённую версию
    e.respondWith(new Promise(resolve => {
      let done = false;
      const fallback = () => caches.match(key).then(c => { if (!done && c) { done = true; resolve(c); } });
      const t = setTimeout(fallback, url.searchParams.has('_gbuild') ? 30000 : 5000);
      fromNet(req, key).then(r => { clearTimeout(t); if (!done) { done = true; resolve(r.ok ? r : caches.match(key).then(c => c || r)); } })
        .catch(() => { clearTimeout(t); caches.match(key).then(c => { if (!done) { done = true; resolve(c || Response.error()); } }); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(c => c || fromNet(req)));
});
