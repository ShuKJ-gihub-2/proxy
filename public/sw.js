importScripts('/bm/index.js');
importScripts('/uv/uv.bundle.js');
importScripts('/uv.config.js?v=3');
importScripts('/uv/uv.sw.js');

const sw = new UVServiceWorker();

const BLOCKED_DESTINATIONS = new Set(['font', 'media', 'manifest']);

const BLOCKED_DOMAINS = [
  'doubleclick.net',
  'googlesyndication.com',
  'google-analytics.com',
  'googletagmanager.com',
  'adservice.google',
  'facebook.net',
  'scorecardresearch.com',
  'criteo.com',
  'amazon-adsystem.com',
  'ads-twitter.com',
  'sentry.io',
  '/science',
  '/track'
];

self.addEventListener('fetch', (event) => {
  const url = event.request.url;

  if (url.includes(__uv$config.prefix)) {
    const dest = event.request.destination;

    if (BLOCKED_DESTINATIONS.has(dest)) {
      event.respondWith(new Response('', { status: 204 }));
      return;
    }

    try {
      const encoded = url.split(__uv$config.prefix)[1];
      const decodedUrl = __uv$config.decodeUrl(encoded);
      if (BLOCKED_DOMAINS.some((domain) => decodedUrl.includes(domain))) {
        event.respondWith(new Response('', { status: 204 }));
        return;
      }
    } catch (e) {}
  }

  event.respondWith(sw.fetch(event));
});
