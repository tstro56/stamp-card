// Keeps a whole copy of the app on the device, so it opens fast and without signal.
// Raise the number when any file changes. The new copy is fetched complete before it replaces the old one.
// Saved data is handled by Firestore, not here.
const V = 'stamp-card-13';
const FILES = ['./', 'classic.html', 'store.js', 'manifest.webmanifest', 'logo-192.png', 'logo-512.png', 'fonts/caprasimo.woff2', 'fonts/instrument-sans.woff2', 'fonts/big-shoulders.woff2', 'fonts/barlow-500.woff2', 'fonts/barlow-700.woff2', 'fonts/jost.woff2'];
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(V);
  await Promise.all(FILES.map(async (f) => {
    const r = await fetch(`${f}?v=${V}`, { cache: 'reload' });
    if (!r.ok) throw new Error(`${f}: ${r.status}`);
    await c.put(f, r);
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('stamp-card-') && k !== V && k !== 'stamp-card-fonts') await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  const own = u.origin === location.origin && u.pathname.startsWith(new URL(self.registration.scope).pathname);
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || !(own || font)) return;
  e.respondWith((async () => {
    if (own) {
      const c = await caches.open(V);
      return (await c.match(e.request.mode === 'navigate' ? (u.pathname.endsWith('/classic.html') ? 'classic.html' : './') : e.request, { ignoreSearch: true })) || fetch(e.request);
    }
    const c = await caches.open('stamp-card-fonts');
    const kept = await c.match(e.request);
    if (kept) return kept;
    const r = await fetch(e.request);
    if (r.ok) await c.put(e.request, r.clone());
    return r;
  })());
});
