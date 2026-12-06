self.__uv$config = {
  prefix: '/service/',
  // ↓ ここにあなたのバックエンド（Bareサーバー）のURLを入れる（末尾に / をつける）
  bare: 'https://shukj.onrender.com/',
  encodeUrl: Ultraviolet.codec.xor.encode,
  decodeUrl: Ultraviolet.codec.xor.decode,
  handler: 'https://unpkg.com',
  bundle: 'https://unpkg.com',
  config: '/uv.config.js',
  sw: 'https://unpkg.com',
};
