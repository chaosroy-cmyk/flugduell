/* Offline-Speicher: Beim ersten Besuch wird alles gespeichert, danach läuft das Spiel ohne Internet.
   Mit Netz wird kurz nach einer neuen Version gesehen; hängt das Netz (Flugzeug-WLAN), nach 3 s der Speicher. */
const C = 'flugduell-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const fromCache = () => caches.match(req, {ignoreSearch: true})
    .then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
  const fromNet = fetch(req).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(req, cp)); }
    return r;
  });
  const timeout = new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 3000));
  e.respondWith(Promise.race([fromNet, timeout]).catch(() => fromCache().then(r => r || fromNet)));
});
