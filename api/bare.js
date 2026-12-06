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

  // JSやCSSなどの静的アセットはブラウザにキャッシュさせ、Vercel関数の再実行・パンクを防ぐ
  const bareUrlHeader = req.headers['x-bare-url'] || '';
  if (/\.(js|css|png|jpg|jpeg|webp|svg|ico)(\?|$)/i.test(bareUrlHeader)) {
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
  }

  if (bare.shouldRoute(req)) {
    bare.routeRequest(req, res);
  } else {
    res.status(404).end('Not Found');
  }
}
