const CACHE = 'olu-shell-v1'
const SAFE = new Set(['/', '/index.html', '/manifest.webmanifest', '/mark.svg'])
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...SAFE])).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))),
    self.clients.claim()
  ]))
})
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (url.origin !== self.location.origin || event.request.method !== 'GET' ||
      url.pathname.startsWith('/api/') || url.pathname.startsWith('/socket.io') ||
      url.pathname.startsWith('/world')) return
  const staticAsset = /^\/assets\/[^/]+\.(?:js|css|svg)$/.test(url.pathname)
  if (!SAFE.has(url.pathname) && !staticAsset) return
  event.respondWith(caches.open(CACHE).then(async cache => {
    if (staticAsset) {
      const hit = await cache.match(event.request)
      if (hit) return hit
      const response = await fetch(event.request)
      if (response.ok) await cache.put(event.request, response.clone())
      return response
    }
    try {
      const response = await fetch(event.request)
      if (response.ok) await cache.put(event.request, response.clone())
      return response
    } catch {
      return await cache.match(event.request) || Response.error()
    }
  }))
})
