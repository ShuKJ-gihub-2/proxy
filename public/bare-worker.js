// Headers.prototype.set に日本語（非ISO-8859-1文字）が渡されてもエラーにならないよう自動除去
const origSet = Headers.prototype.set;
Headers.prototype.set = function(name, value) {
  return origSet.call(this, name, String(value).replace(/[^\x00-\xFF]/g, ''));
};

const origAppend = Headers.prototype.append;
Headers.prototype.append = function(name, value) {
  return origAppend.call(this, name, String(value).replace(/[^\x00-\xFF]/g, ''));
};

// 本物の bare-mux ワーカーを読み込む
importScripts('/bm/worker.js');
