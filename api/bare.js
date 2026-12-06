import { createBareServer } from '@tomphttp/bare-server-node';

const bare = createBareServer('/api/bare/');

export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(req, res) {
  // vercel.json の rewrite によって変わった URL を /api/bare/... の形に復元する
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const subPath = urlObj.searchParams.get('path') || '';
  urlObj.searchParams.delete('path');
  const queryString = urlObj.searchParams.toString();
  req.url = '/api/bare/' + subPath + (queryString ? '?' + queryString : '');

  if (bare.shouldRoute(req)) {
    bare.routeRequest(req, res);
  } else {
    res.status(404).end('Not Found');
  }
}
