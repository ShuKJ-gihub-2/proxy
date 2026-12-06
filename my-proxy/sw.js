importScripts('https://unpkg.com');
importScripts('/uv.config.js');
importScripts('https://unpkg.com');

const sw = new UVServiceWorker();

self.addEventListener('fetch', (event) => {
  event.respondWith(sw.fetch(event));
});
