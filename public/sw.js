importScripts('/bm/index.js');
importScripts('/uv/uv.bundle.js');
importScripts('/uv.config.js?v=4');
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
  'ads-twitter.com'
];

self.addEventListener('fetch', (event) => {
  const url = event.request.url;

  if (url.includes(__uv$config.prefix)) {
    const dest = event.request.destination;

    if (BLOCKED_DESTINATIONS.has(dest)) {
      event.respondWith(new Response('', { status: 204 }));
      return;
    }

    const encodedPart = url.split(__uv$config.prefix)[1];

    // ★ 相対パス（動的import等）が未暗号化のまま /service/ファイル名 で来た場合の自動救済
    if (encodedPart && !encodedPart.startsWith('hvtrs') && !encodedPart.startsWith('http')) {
      try {
        const ref = event.request.referrer;
        if (ref && ref.includes(__uv$config.prefix)) {
          const refEncoded = ref.split(__uv$config.prefix)[1];
          const refDecoded = __uv$config.decodeUrl(refEncoded);
          const resolvedUrl = new URL(encodedPart, refDecoded).href;
          const fixedProxyUrl = self.location.origin + __uv$config.prefix + __uv$config.encodeUrl(resolvedUrl);

          const fixedReq = new Request(fixedProxyUrl, {
            method: event.request.method,
            headers: event.request.headers,
            mode: 'cors',
            credentials: event.request.credentials,
            redirect: event.request.redirect
          });
          event.respondWith(sw.fetch({ request: fixedReq }));
          return;
        }
      } catch (e) {}
    }

    try {
      const decodedUrl = __uv$config.decodeUrl(encodedPart);
      if (BLOCKED_DOMAINS.some((domain) => decodedUrl.includes(domain))) {
        event.respondWith(new Response('', { status: 204 }));
        return;
      }
    } catch (e) {}
  }

  event.respondWith(sw.fetch(event));
});
