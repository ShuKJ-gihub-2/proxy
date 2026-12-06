importScripts('/bm/index.js');
importScripts('/uv/uv.bundle.js');
importScripts('/uv.config.js');
importScripts('/uv/uv.sw.js');

const sw = new UVServiceWorker();

// Service Worker自身から直接 /api/bare/ に接続設定を行う
const connection = new BareMux.BareMuxConnection('/bm/worker.js');
const bareUrl = self.location.origin + '/api/bare/';

async function ensureTransport() {
  if ((await connection.getTransport()) !== '/bareas/index.mjs') {
    await connection.setTransport('/bareas/index.mjs', [bareUrl]);
  }
}

self.addEventListener('fetch', (event) => {
  event.respondWith(
    (async () => {
      await ensureTransport();
      return sw.fetch(event);
    })()
  );
});
