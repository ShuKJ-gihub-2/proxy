importScripts('/scram/scramjet.all.js');

const { ScramjetServiceWorker } = $scramjetLoadWorker();
const scramjet = new ScramjetServiceWorker();

// ヘッダー値から ISO-8859-1 範囲外（日本語などの全角文字）を除去する関数
function sanitizeHeaders(headers) {
  const clean = new Headers();
  for (const [key, value] of headers.entries()) {
    // 0x00〜0xFF 以外の文字が含まれていたら除去
    const safeValue = value.replace(/[^\x00-\xFF]/g, '');
    try {
      clean.set(key, safeValue);
    } catch (e) {}
  }
  return clean;
}

self.addEventListener('fetch', (event) => {
  event.respondWith(
    (async () => {
      await scramjet.loadConfig();
      if (scramjet.route(event)) {
        // ヘッダーに非ISO-8859-1文字が含まれているかチェック
        let hasNonLatin1 = false;
        for (const [, value] of event.request.headers.entries()) {
          if (/[^\x00-\xFF]/.test(value)) {
            hasNonLatin1 = true;
            break;
          }
        }

        if (hasNonLatin1) {
          const cleanReq = new Request(event.request.url, {
            method: event.request.method,
            headers: sanitizeHeaders(event.request.headers),
            body: ['GET', 'HEAD'].includes(event.request.method) ? null : await event.request.clone().arrayBuffer(),
            mode: event.request.mode === 'navigate' ? 'same-origin' : event.request.mode,
            credentials: event.request.credentials,
            cache: event.request.cache,
            redirect: event.request.redirect,
            referrer: event.request.referrer,
          });
          return scramjet.fetch({ request: cleanReq });
        }

        return scramjet.fetch(event);
      }
      return fetch(event.request);
    })()
  );
});
