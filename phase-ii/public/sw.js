const CACHE = 'olu-shell-v2'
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
self.addEventListener('push', event => {
  let payload = { title: 'Our Little Universe', body: 'Something new is waiting.', url: '/' }
  try { payload = { ...payload, ...event.data.json() } } catch {}
  event.waitUntil(self.registration.showNotification(payload.title, {
    body: payload.body, icon: '/mark.svg', badge: '/mark.svg', data: { url: payload.url || '/' }
  }))
})
self.addEventListener('notificationclick', event => {
  event.notification.close()
  const url = event.notification.data?.url || '/'
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windows => {
    const open = windows.find(client => 'focus' in client)
    if (open) return open.navigate(url).then(client => client && client.focus())
    return self.clients.openWindow(url)
  }))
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
