import { createBareServer } from '@tomphttp/bare-server-node';

const bare = createBareServer('/api/bare/');

export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(req, res) {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const subPath = urlObj.searchParams.get('path') || '';
  urlObj.searchParams.delete('path');
  const queryString = urlObj.searchParams.toString();
  req.url = '/api/bare/' + subPath + (queryString ? '?' + queryString : '');

  try {
    if (bare.shouldRoute(req)) {
      bare.routeRequest(req, res);
    } else {
      res.status(404).end('Not Found');
    }
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    }
  }
}
