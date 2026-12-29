// Prices come from the network when there is one, and from the last saved copy otherwise.
const PREFIX = 'daasepriser-', CACHE = PREFIX + 'v2', PAGE = './', WAIT = 4000;
const FILES = [PAGE, 'app.css', 'app.js', 'finder.js', 'stores.json', 'outfit.woff2', 'manifest.webmanifest', 'icon-192.png', 'icon-180.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const page = r.mode === 'navigate';
  if (page && url.pathname !== new URL(self.registration.scope).pathname && !url.pathname.endsWith('/index.html')) return;
  const key = page ? PAGE : r;
  const fresh = fetch(r.url, { cache: 'no-cache' }).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(key, res.clone());
    return res;
  });
  const saved = () => caches.open(CACHE).then(c => c.match(key));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const late = new Promise(ok => setTimeout(ok, WAIT));
    const res = await Promise.race([fresh.catch(() => {}), late]);
    if (res && res.ok) return res;
    return (await saved()) || fresh;
  })());
});
