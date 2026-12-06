self.__uv$config = {
  prefix: '/service/',
  encodeUrl: Ultraviolet.codec.xor.encode,
  decodeUrl: Ultraviolet.codec.xor.decode,
  handler: '/uv/uv.handler.js',
  bundle: '/uv/uv.bundle.js',
  config: '/uv.config.js?v=4',
  sw: '/uv/uv.sw.js',
  inject: [
    {
      host: /.*/,
      injectTo: 'head',
      html: '<script src="/bm/index.js"><\/script><script>(async()=>{try{const c=new BareMux.BareMuxConnection("/bm/worker.js"),u=location.origin+"/api/bare/";if((await c.getTransport())!=="/bclient/index.mjs")await c.setTransport("/bclient/index.mjs",[u])}catch(e){}})()<\/script>'
    }
  ]
};
