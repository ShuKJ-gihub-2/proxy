self.__uv$config = {
  prefix: '/service/',
  encodeUrl: Ultraviolet.codec.xor.encode,
  decodeUrl: Ultraviolet.codec.xor.decode,
  handler: '/uv/uv.handler.js',
  bundle: '/uv/uv.bundle.js',
  config: '/uv.config.js',
  sw: '/uv/uv.sw.js',
  inject: [
    {
      host: /.*/,
      injectTo: 'head',
      html: `<script src="/bm/index.js"></script><script>
        (async () => {
          const conn = new BareMux.BareMuxConnection('/bm/worker.js');
          const url = location.origin + '/api/bare/';
          if ((await conn.getTransport()) !== '/bareas/index.mjs') {
            await conn.setTransport('/bareas/index.mjs', [url]);
          }
        })();
      </script>`
    }
  ]
};
