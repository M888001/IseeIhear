// 仅用于你自己拥有或已获授权的合法 JSON 数据源。
// 运行：node proxy-example.mjs
// 代理地址：http://localhost:8787/?url=https%3A%2F%2Fexample.com%2Flist.json
import { createServer } from 'node:http';

const ALLOWED_HOSTS = new Set(['example.com', 'api.example.com']);
const PORT = Number(process.env.PORT || 8787);

createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method !== 'GET') {
    res.writeHead(405);
    res.end('method not allowed');
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const target = url.searchParams.get('url');
  let targetUrl;

  try {
    targetUrl = new URL(target || '');
  } catch {
    res.writeHead(400);
    res.end('invalid url');
    return;
  }

  if (!['http:', 'https:'].includes(targetUrl.protocol) || !ALLOWED_HOSTS.has(targetUrl.host)) {
    res.writeHead(403);
    res.end('host not allowed');
    return;
  }

  try {
    const upstream = await fetch(targetUrl, {
      headers: { Accept: 'application/json' }
    });
    const body = await upstream.text();
    res.writeHead(upstream.status, {
      'Content-Type': upstream.headers.get('content-type') || 'application/json'
    });
    res.end(body);
  } catch (error) {
    res.writeHead(502);
    res.end(`proxy error: ${error.message}`);
  }
}).listen(PORT, () => {
  console.log(`legal source proxy listening on http://localhost:${PORT}`);
});
