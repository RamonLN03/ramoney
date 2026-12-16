const V = 'ramoney-v17';
const SHELL = ['./', 'index.html', 'styles.css?v=17', 'i18n.js?v=17', 'app.js?v=17', 'luna/normal.webp', 'luna/cara.webp', 'luna/saluda.webp', 'luna/celebra.webp', 'luna/juguetona.webp', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/favicon-32.png', 'ramon/cara.webp', 'ramon/saluda.webp', 'ramon/pensativo.webp', 'ramon/celebrando.webp', 'ramon/preocupado.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Red primero para tener siempre la última versión; caché si no hay conexión.
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (er) { d = {body: e.data && e.data.text()}; }
  e.waitUntil(self.registration.showNotification(d.title || 'RaMoney', {body: d.body || 'Tienes algo pendiente en RaMoney.', icon: 'icons/icon-192.png', badge: 'icons/favicon-32.png', tag: d.tag || 'ramoney', renotify: true, data: {url: d.url || './#revision'}}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(ws => { for (const w of ws) { if (w.url.startsWith(self.registration.scope)) { w.navigate(url); return w.focus(); } } return clients.openWindow(url); }));
});
