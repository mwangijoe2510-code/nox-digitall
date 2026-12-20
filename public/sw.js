// NOX Digital: small offline/speed cache. Hashed build files are cached for good; photos refresh in the background; pages are always fetched fresh first.
const V = 'nox-v14'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V) await caches.delete(k)
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', (e) => {
  const r = e.request
  if (r.method !== 'GET') return
  const u = new URL(r.url)
  if (u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname.startsWith('/downloads/') || u.pathname === '/sw.js') return
  if (u.pathname.startsWith('/assets/')) {
    e.respondWith(caches.open(V).then(async (c) => {
      const hit = await c.match(r)
      if (hit) return hit
      const res = await fetch(r)
      if (res.ok && res.type === 'basic') c.put(r, res.clone())
      return res
    }))
  } else if (/^\/(merch|brand|work)\//.test(u.pathname) || /\.(woff2|webp|png|jpg|jpeg|svg|ico)$/.test(u.pathname)) {
    e.respondWith(caches.open(V).then(async (c) => {
      const hit = await c.match(r)
      const net = fetch(r).then((res) => { if (res.ok && res.type === 'basic') c.put(r, res.clone()); return res }).catch(() => hit)
      return hit || net
    }))
  } else if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put('/', cp)) } return res }).catch(() => caches.match('/')))
  }
})
