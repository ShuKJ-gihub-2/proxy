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

let adblockEnabled = true;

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
  'pubfig.min.js',
  'popads.net',
  'popcash.net',
  'exoclick.com',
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
        if (adblockEnabled) {
          const decodedUrl = decodeURIComponent(event.request.url).toLowerCase();
          if (AD_KEYWORDS.some((kw) => decodedUrl.includes(kw))) {
            // ★ 第1引数を '' から null に修正（TypeErrorの根絶）
            return new Response(null, { status: 204, statusText: 'Blocked by AdBlock' });
          }
        }
        return scramjet.fetch(event);
      }
      return fetch(event.request);
    })()
  );
});
