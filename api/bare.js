export const config = {
  api: {
    bodyParser: false,
  },
};

async function getRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const subPath = urlObj.searchParams.get('path') || '';

  // 1. マニフェスト（/api/bare/）へのアクセスにはJSONを即答
  if (subPath === '' || subPath === '/') {
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
    return res.status(200).json({
      versions: ['v1', 'v2', 'v3'],
      language: 'NodeJS',
      project: {
        name: 'vercel-native-bare',
        version: '1.0.0',
      },
    });
  }

  // 2. Bare v3 リクエスト（/api/bare/v3/）を標準fetchで高速処理
  if (subPath.startsWith('v3')) {
    const targetUrl = req.headers['x-bare-url'];
    if (!targetUrl) {
      return res.status(400).json({ error: 'Missing x-bare-url header' });
    }

    let forwardHeaders = {};
    if (req.headers['x-bare-headers']) {
      try {
        forwardHeaders = JSON.parse(req.headers['x-bare-headers']);
      } catch (e) {}
    }
    delete forwardHeaders['accept-encoding'];
    delete forwardHeaders['content-length'];

    try {
      const hasBody = !['GET', 'HEAD'].includes(req.method);
      const bodyBuffer = hasBody ? await getRawBody(req) : undefined;

      const response = await fetch(targetUrl, {
        method: req.method,
        headers: forwardHeaders,
        body: bodyBuffer && bodyBuffer.length > 0 ? bodyBuffer : undefined,
        redirect: 'manual',
        signal: AbortSignal.timeout(15000),
      });

      const rawHeaders = {};
      response.headers.forEach((value, key) => {
        const k = key.toLowerCase();
        if (k === 'content-encoding' || k === 'transfer-encoding' || k === 'content-length') return;
        if (k === 'content-type' && value.includes('text/html') && !value.toLowerCase().includes('charset')) {
          rawHeaders[key] = value + '; charset=utf-8';
        } else {
          rawHeaders[key] = value;
        }
      });

      const safeStatusText = (response.statusText || 'OK').replace(/[^\x20-\x7E]/g, '');

      res.setHeader('x-bare-status', String(response.status));
      res.setHeader('x-bare-status-text', safeStatusText || 'OK');
      res.setHeader('x-bare-headers', JSON.stringify(rawHeaders));
      res.setHeader('Content-Type', 'application/octet-stream');

      // ★ JS・CSS・画像などの静的ファイルはブラウザとVercel CDNに1日キャッシュさせて超高速化
      if (req.method === 'GET' && response.status === 200 && /\.(js|css|png|jpg|jpeg|webp|svg|ico|wasm)(\?|$)/i.test(targetUrl)) {
        res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      return res.status(200).send(buffer);
    } catch (err) {
      return res.status(502).json({
        code: 'UNKNOWN',
        id: 'error.FetchError',
        message: err.message,
      });
    }
  }

  return res.status(404).end('Not Found');
}
