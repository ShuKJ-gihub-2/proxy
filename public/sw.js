const OriginalRequest = self.Request;
self.Request = function(input, init) {
  if (init && init.headers) {
    const cleanHeaders = {};
    if (init.headers instanceof Headers) {
      for (const [k, v] of init.headers.entries()) {
        cleanHeaders[k] = String(v).replace(/[^\x00-\xFF]/g, '');
      }
    } else if (Array.isArray(init.headers)) {
      for (const [k, v] of init.headers) {
        cleanHeaders[k] = String(v).replace(/[^\x00-\xFF]/g, '');
      }
    } else if (typeof init.headers === 'object') {
      for (const [k, v] of Object.entries(init.headers)) {
        cleanHeaders[k] = String(v).replace(/[^\x00-\xFF]/g, '');
      }
    }
    init = { ...init, headers: cleanHeaders };
  }
  return new OriginalRequest(input, init);
};
self.Request.prototype = OriginalRequest.prototype;

importScripts('/scram/scramjet.all.js');

const { ScramjetServiceWorker } = $scramjetLoadWorker();
const scramjet = new ScramjetServiceWorker();

// ★ 広告ブロックの初期状態（初期は true = オン）
let adblockEnabled = true;

// ブロック対象の広告・トラッカーキーワード一覧
const AD_KEYWORDS = [
  'doubleclick.net',
  'googlesyndication.com',
  'googleadservices.com',
  'google-analytics.com',
  'googletagmanager.com',
  'adservice.google',
  'pagead2.googlesyndication',
  'amazon-adsystem.com',
  'criteo.com',
  'criteo.net',
  'outbrain.com',
  'taboola.com',
  'rubiconproject.com',
  'pubmatic.com',
  'openx.net',
  'adnxs.com',
  'scorecardresearch.com',
  'ads-twitter.com',
  'https://facebook.com',
  'connect.facebook.net',
  'ad-delivery',
  'popads.net',
  'popcash.net',
  'exoclick.com',
  'juicyads.com',
  'trafficjunky.com',
  'microad.jp',
  'i-mobile.co.jp',
  'nend.net',
  'geniee.jp',
  'adingo.jp',
  'fluct.jp',
  'gmossp-sp.jp',
  'logly.co.jp',
  'popin.cc',
  'uzou.jp'
];

// index.html からの ON/OFF 切り替えメッセージを受け取る
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SET_ADBLOCK') {
    adblockEnabled = Boolean(event.data.enabled);
  }
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    (async () => {
      await scramjet.loadConfig();
      if (scramjet.route(event)) {
        // 広告ブロックが ON の場合、URLに広告ドメインが含まれていれば即遮断
        if (adblockEnabled) {
          const decodedUrl = decodeURIComponent(event.request.url).toLowerCase();
          if (AD_KEYWORDS.some((kw) => decodedUrl.includes(kw))) {
            return new Response('', { status: 204, statusText: 'Blocked by AdBlock' });
          }
        }
        return scramjet.fetch(event);
      }
      return fetch(event.request);
    })()
  );
});
