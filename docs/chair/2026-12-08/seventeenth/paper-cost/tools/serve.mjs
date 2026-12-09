#!/usr/bin/env node
// serve.mjs <dist> <port> (PAPER COST 1): a static server for a built tree with the app's fallback (any path without an
// extension serves index.html), the same as site-ground/tools/paperSize.mjs serves its pages. Measure only.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
const [distArg, port] = process.argv.slice(2);
const dist = resolve(distArg);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml' };
createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const candidates = [join(dist, path), join(dist, path, 'index.html')];
  let file = candidates.find((f) => f.startsWith(dist) && existsSync(f) && statSync(f).isFile());
  if (!file && !extname(path)) file = join(dist, 'index.html');
  if (!file) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(+port, '127.0.0.1', () => console.log(`serving ${dist} at http://localhost:${port}`));
