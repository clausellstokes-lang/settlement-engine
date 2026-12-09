#!/usr/bin/env node
/**
 * serveDist.mjs: serves a production build's folder on a fixed port as the host serves it (vercel.json: a file
 * that exists, `<path>.html`, `<path>/index.html`, else the root `index.html`; an address with an extension that
 * is not there is a 404), the same rule as `rebuild-guard/tools/proofPages.mjs`'s own server. For tools that take
 * a base URL (`site-ground/tools/offPaper.mjs`).
 *
 *   node serveDist.mjs --dist <work>/e2e --port 4311
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const a = {};
for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const dist = resolve(a.dist);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };
createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = null;
  for (const t of [p, `${p}.html`, join(p, 'index.html')]) {
    const abs = join(dist, t);
    if (abs.startsWith(dist) && existsSync(abs) && statSync(abs).isFile()) { file = abs; break; }
  }
  if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(file).pipe(res);
}).listen(Number(a.port), '127.0.0.1', () => console.log(`serving ${dist} on http://127.0.0.1:${a.port}`));
