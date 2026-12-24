// Keeps a copy of the app on the device so it opens without signal. Saved data is handled by Firestore.
const V = 'stamp-card-6';
const FILES = ['./', 'store.js', 'manifest.webmanifest', 'logo-192.png', 'logo-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('stamp-card-') && x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  const own = u.origin === location.origin && u.pathname.startsWith(new URL(self.registration.scope).pathname);
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || !(own || font)) return;
  const save = (r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then((x) => x.put(e.request, c))); } return r; };
  const kept = () => caches.match(e.request, { ignoreSearch: own }).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  if (font) { e.respondWith(kept().then((r) => r || fetch(e.request).then(save))); return; }
  // Newest version first, the kept copy when the network is slow or gone.
  e.respondWith(new Promise((done, fail) => {
    const t = setTimeout(() => kept().then((r) => r && done(r)), 2500);
    fetch(e.request.url, { cache: 'no-cache' }).then((r) => { clearTimeout(t); done(save(r)); }, (x) => { clearTimeout(t); kept().then((r) => (r ? done(r) : fail(x))); });
  }));
});
