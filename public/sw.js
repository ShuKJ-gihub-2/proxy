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

    // ★ 未暗号化のチャンクJS/CSS（MiniStream-xxx.js 等）が来たら /assets/ 補完＋正規URLへ302リダイレクト
    if (encodedPart && !encodedPart.startsWith('hvtrs') && !encodedPart.startsWith('http')) {
      try {
        const ref = event.request.referrer;
        if (ref && ref.includes(__uv$config.prefix)) {
          const refEncoded = ref.split(__uv$config.prefix)[1];
          const refDecoded = __uv$config.decodeUrl(refEncoded);
          const originUrl = new URL(refDecoded).origin;

          // すでにパスが含まれていればそのまま、ファイル名のみなら /assets/ を補完
          const targetPath = encodedPart.includes('/') ? '/' + encodedPart : '/assets/' + encodedPart;
          const resolvedUrl = originUrl + targetPath;
          const fixedProxyUrl = self.location.origin + __uv$config.prefix + __uv$config.encodeUrl(resolvedUrl);

          event.respondWith(Response.redirect(fixedProxyUrl, 302));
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
