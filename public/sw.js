// NOX Digital: small offline/speed cache. Hashed build files are cached for good; photos refresh in the background; pages are always fetched fresh first.
const V = 'nox-v16'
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
    e.respondWith((async () => {
      try {
        const c = await caches.open(V)
        const hit = await c.match(r)
        if (hit) return hit
        const res = await fetch(r)
        if (res.ok && res.type === 'basic') c.put(r, res.clone()).catch(() => {})
        return res
      } catch (err) {
        return fetch(r)
      }
    })())
  } else if (/^\/(merch|brand|work|covers)\//.test(u.pathname) || /\.(woff2|webp|png|jpg|jpeg|svg|ico)$/.test(u.pathname)) {
    // photos: show the saved copy instantly and refresh it in the background; if nothing is saved, go to the network, and if the SW itself hiccups, never block the picture
    e.respondWith((async () => {
      try {
        const c = await caches.open(V)
        const hit = await c.match(r)
        const net = fetch(r).then((res) => { if (res.ok && res.type === 'basic') c.put(r, res.clone()).catch(() => {}); return res })
        if (hit) { net.catch(() => {}); return hit }
        return await net
      } catch (err) {
        return fetch(r)
      }
    })())
  } else if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put('/', cp)) } return res }).catch(() => caches.match('/')))
  }
})
