export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const subPath = urlObj.searchParams.get('path') || '';
  urlObj.searchParams.delete('path');

  const queryString = urlObj.searchParams.toString();
  const targetUrl = 'https://' + 'https://onrender.com' + subPath + (queryString ? '?' + queryString : '');

  const headers = { ...req.headers };
  delete headers.host;
  delete headers.connection;
  delete headers['accept-encoding'];

  const randomIp = `${Math.floor(Math.random() * 223) + 1}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 254) + 1}`;
  headers['x-forwarded-for'] = randomIp;
  headers['x-real-ip'] = randomIp;

  try {
    const response = await fetch(targetUrl, {
      method: req.method,
      headers: headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : req,
      duplex: 'half',
      signal: AbortSignal.timeout(8000), // ★ 8秒以上詰まった通信は切り捨てて次のページを優先する
    });

    res.status(response.status);
    response.headers.forEach((value, key) => {
      const k = key.toLowerCase();
      if (k === 'content-encoding' || k === 'transfer-encoding' || k === 'content-length') {
        return;
      }
      if (k === 'x-bare-headers') {
        try {
          const bareHeaders = JSON.parse(value);
          for (const hk of Object.keys(bareHeaders)) {
            if (hk.toLowerCase() === 'content-type' && bareHeaders[hk].includes('text/html') && !bareHeaders[hk].toLowerCase().includes('charset')) {
              bareHeaders[hk] += '; charset=utf-8';
            }
          }
          res.setHeader(key, JSON.stringify(bareHeaders));
          return;
        } catch (e) {}
      }
      res.setHeader(key, value);
    });

    const buffer = Buffer.from(await response.arrayBuffer());
    res.send(buffer);
  } catch (err) {
    res.status(504).json({ error: 'Timeout or fetch error' });
  }
}
