const APP_CACHE = 'space-explorer-app-v1';
const API_CACHE = 'space-explorer-api-v1';
const appShellFiles = [
  './',
  'index.html',
  'style.css',
  'manifest.json',
  'js/dateRange.js',
  'js/script.js',
  'img/nasa-worm-logo.png',
  'img/space-explorer-icon.svg'
];
const appShellUrls = appShellFiles.map((file) => new URL(file, self.registration.scope).href);
const apodUrl = new URL('https://science.nasa.gov/wp-json/wp/v2/apod-basic');

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_CACHE)
      .then((cache) => cache.addAll(appShellUrls))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) =>
            cacheName.startsWith('space-explorer-') &&
            cacheName !== APP_CACHE &&
            cacheName !== API_CACHE
          )
          .map((cacheName) => caches.delete(cacheName))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') {
    return;
  }

  const requestUrl = new URL(request.url);
  if (requestUrl.origin === apodUrl.origin && requestUrl.pathname === apodUrl.pathname) {
    event.respondWith(fetchApodRequest(request));
    return;
  }

  if (requestUrl.origin === self.location.origin) {
    event.respondWith(fetchAppShellRequest(request));
  }
});

async function fetchAppShellRequest(request) {
  const cache = await caches.open(APP_CACHE);
  const cachedResponse = await cache.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  return fetch(request);
}

async function fetchApodRequest(request) {
  let networkResponse;
  try {
    networkResponse = await fetch(request);
  } catch (error) {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }

    console.error('NASA APOD request failed and no cached response was found:', error);
    return new Response('NASA APOD is unavailable offline and no saved response exists.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain' }
    });
  }

  if (networkResponse.ok) {
    try {
      const cache = await caches.open(API_CACHE);
      await cache.put(request, networkResponse.clone());
    } catch (error) {
      console.error('Unable to cache the NASA APOD response:', error);
    }
  }

  return networkResponse;
}
