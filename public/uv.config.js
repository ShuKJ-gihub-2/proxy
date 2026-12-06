self.__uv$config = {
  prefix: '/service/',
  encodeUrl: Ultraviolet.codec.xor.encode,
  decodeUrl: Ultraviolet.codec.xor.decode,
  handler: '/uv/uv.handler.js',
  bundle: '/uv/uv.bundle.js',
  config: '/uv.config.js',
  sw: '/uv/uv.sw.js',
};

// 2回目以降やリロード時でも、すべてのページで確実に接続先を維持する
if (typeof window !== 'undefined' && typeof BareMux !== 'undefined') {
  (async () => {
    try {
      const connection = new BareMux.BareMuxConnection('/bm/worker.js');
      const bareUrl = location.origin + '/api/bare/';
      if ((await connection.getTransport()) !== '/bareas/index.mjs') {
        await connection.setTransport('/bareas/index.mjs', [bareUrl]);
      }
    } catch (e) {}
  })();
}
