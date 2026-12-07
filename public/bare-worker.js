const origSet = Headers.prototype.set;
Headers.prototype.set = function(name, value) {
  return origSet.call(this, name, String(value).replace(/[^\x00-\xFF]/g, ''));
};

const origAppend = Headers.prototype.append;
Headers.prototype.append = function(name, value) {
  return origAppend.call(this, name, String(value).replace(/[^\x00-\xFF]/g, ''));
};

// ★ WebSocket（ゲームのLiveサーバー等）の接続時だけ、Cloudflare Workers へ転送
const OrigWebSocket = self.WebSocket;
self.WebSocket = function(url, protocols) {
  let target = String(url);
  if (target.includes('/api/bare/')) {
    const cfHost = 'https://cloud.shukj20252.workers.dev/';
    target = target.replace(/^wss?:\/\/[^/]+\/api\/bare\//, 'wss://' + cfHost);
  }
  return protocols ? new OrigWebSocket(target, protocols) : new OrigWebSocket(target);
};
self.WebSocket.prototype = OrigWebSocket.prototype;

importScripts('/bm/worker.js');
