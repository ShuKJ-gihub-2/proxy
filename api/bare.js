export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const subPath = urlObj.searchParams.get('path') || '';

  // 1. マニフェスト（/api/bare/）へのアクセスにはJSONを即答
  if (subPath === '' || subPath === '/') {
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

    // 送信先ヘッダーの組み立て
    let forwardHeaders = {};
    if (req.headers['x-bare-headers']) {
      try {
        forwardHeaders = JSON.parse(req.headers['x-bare-headers']);
      } catch (e) {}
    }
    delete forwardHeaders['accept-encoding']; // 文字化け・二重圧縮防止

    try {
      const response = await fetch(targetUrl, {
        method: req.method,
        headers: forwardHeaders,
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : req,
        duplex: 'half',
        redirect: 'manual',
        signal: AbortSignal.timeout(15000), // 15秒で確実に切り上げ
      });

      // 相手サイトのヘッダーをBare v3形式でパッケージ化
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

      res.setHeader('x-bare-status', response.status);
      res.setHeader('x-bare-status-text', response.statusText || 'OK');
      res.setHeader('x-bare-headers', JSON.stringify(rawHeaders));
      res.setHeader('Content-Type', 'application/octet-stream');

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
