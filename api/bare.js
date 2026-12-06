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
  const targetUrl = 'https://shukj.onrender.com/' + subPath + (queryString ? '?' + queryString : '');

  const headers = { ...req.headers };
  delete headers.host;
  delete headers.connection;
  delete headers['accept-encoding']; // 二重圧縮・文字化け防止

  const randomIp = `${Math.floor(Math.random() * 223) + 1}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 254) + 1}`;
  headers['x-forwarded-for'] = randomIp;
  headers['x-real-ip'] = randomIp;

  try {
    const response = await fetch(targetUrl, {
      method: req.method,
      headers: headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : req,
      duplex: 'half',
    });

    res.status(response.status);
    response.headers.forEach((value, key) => {
      const k = key.toLowerCase();
      if (k === 'content-encoding' || k === 'transfer-encoding' || k === 'content-length') {
        return;
      }
      // ★ Bareプロトコルが運ぶ元のサイト側のヘッダー（x-bare-headers）内の文字コードもUTF-8に補正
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
    res.status(500).json({ error: err.message });
  }
}
