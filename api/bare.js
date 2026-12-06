export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  const subPath = req.url.replace(/^\/api\/bare\/?/, '');
  const targetUrl = 'https://shukj.onrender.com/' + subPath;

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
      if (key.toLowerCase() !== 'content-encoding' && key.toLowerCase() !== 'transfer-encoding') {
        res.setHeader(key, value);
      }
    });

    const buffer = Buffer.from(await response.arrayBuffer());
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
