const CACHE_PREFIX = 'harpcoach-v2-vibe-'
const CACHE_NAME = `${CACHE_PREFIX}__CACHE_VERSION__`
const BASE = '/Harp-coach/v2/'
const PRECACHE = __PRECACHE__

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return

  event.respondWith((async () => {
    const cached = await caches.match(request)
    try {
      const response = await fetch(request)
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME)
        await cache.put(request, response.clone())
      }
      return response
    } catch {
      if (cached) return cached
      if (request.mode === 'navigate') {
        const fallback = await caches.match(`${BASE}index.html`)
        if (fallback) return fallback
      }
      return Response.error()
    }
  })())
})
