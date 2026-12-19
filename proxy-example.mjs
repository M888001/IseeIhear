// 仅用于你自己拥有或已获授权的合法 JSON 数据源。
// 运行：node proxy-example.mjs
// 代理地址：http://localhost:8787/?url=https%3A%2F%2Fexample.com%2Flist.json
import { createServer } from 'node:http';

const DEFAULT_ALLOWED_HOSTS = new Set(['ofind.cn', 'localhost', '127.0.0.1']);
const ENV_ALLOWED_HOSTS = (process.env.ALLOWED_HOSTS || '')
  .split(',')
  .map(host => host.trim().toLowerCase().replace(/^\*\./, ''))
  .filter(Boolean);
const ALLOWED_HOSTS = new Set([...DEFAULT_ALLOWED_HOSTS, ...ENV_ALLOWED_HOSTS]);
const PORT = Number(process.env.PORT || 8787);

function hostAllowed(hostname) {
  const host = String(hostname || '').toLowerCase();
  for (const allowed of ALLOWED_HOSTS) {
    if (host === allowed || host.endsWith(`.${allowed}`)) return true;
  }
  return false;
}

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

  if (!['http:', 'https:'].includes(targetUrl.protocol) || !hostAllowed(targetUrl.hostname)) {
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
