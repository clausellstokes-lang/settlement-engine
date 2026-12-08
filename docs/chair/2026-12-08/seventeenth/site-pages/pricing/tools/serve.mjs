// serve.mjs <dist> <port>: a dist folder as the host serves it (a file, else index.html for an address without an extension).
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
const [dist, port] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); let file = null;
  for (const t of [p, `${p}.html`, join(p, 'index.html')]) { const a = join(dist, t); if (existsSync(a) && statSync(a).isFile()) { file = a; break; } }
  if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
  res.writeHead(200, { 'content-type': T[extname(file)] || 'application/octet-stream' }); createReadStream(file).pipe(res);
}).listen(Number(port), '127.0.0.1');
