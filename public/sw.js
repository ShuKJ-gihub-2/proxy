// ★ scramjet.all.js が読み込まれる前に、グローバルの Request をラップして全角文字を自動除去する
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

self.addEventListener('fetch', (event) => {
  event.respondWith(
    (async () => {
      await scramjet.loadConfig();
      if (scramjet.route(event)) {
        return scramjet.fetch(event);
      }
      return fetch(event.request);
    })()
  );
});
