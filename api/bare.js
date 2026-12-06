export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  // クエリパラメータで渡されたパス、またはURLから /api/bare を除いたパスを取得
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const subPath = urlObj.pathname.replace(/^\/api\/bare\/?/, '');
  const targetUrl = 'https://shukj.onrender.com/' + subPath + urlObj.search;

  const headers = { ...req.headers };
  delete headers.host;
  delete headers.connection;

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
      if (k !== 'content-encoding' && k !== 'transfer-encoding' && k !== 'content-length') {
        res.setHeader(key, value);
      }
    });

    const buffer = Buffer.from(await response.arrayBuffer());
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
