export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const subPath = urlObj.pathname.replace(/^\/api\/bare\/?/, '');
  const targetUrl = 'https://shukj.onrender.com/' + subPath + urlObj.search;

  // ★ URLに ?debug=1 がついていたら、転送せずに中身を画面に表示して検証する
  if (urlObj.searchParams.get('debug') === '1') {
    return res.status(200).json({
      received_req_url: req.url,
      parsed_pathname: urlObj.pathname,
      extracted_subPath: subPath,
      final_targetUrl: targetUrl,
    });
  }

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
    res.status(500).json({
      error: err.message,
      failed_targetUrl: targetUrl,
    });
  }
}
