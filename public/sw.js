importScripts('/bm/index.js');
importScripts('/uv/uv.bundle.js');
importScripts('/uv.config.js?v=2');
importScripts('/uv/uv.sw.js');

const sw = new UVServiceWorker();

// 通信量を激減させるためのブロック対象リソース種別
// ※画像も表示したい場合は 'image' をこのリストから消してください
const BLOCKED_DESTINATIONS = new Set(['image', 'font', 'media', 'manifest']);

// 広告・アクセス解析・トラッカーのキーワード一覧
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

  // プロキシ対象（/service/）のリクエストのみフィルタリング
  if (url.includes(__uv$config.prefix)) {
    const dest = event.request.destination;

    // 1. 画像・フォント・動画などの重いデータをRenderに送らず即遮断
    if (BLOCKED_DESTINATIONS.has(dest)) {
      event.respondWith(new Response('', { status: 204 }));
      return;
    }

    // 2. 広告・トラッカー系ドメインへの通信を遮断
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
