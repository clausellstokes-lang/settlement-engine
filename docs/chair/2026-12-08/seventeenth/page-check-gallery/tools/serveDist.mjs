#!/usr/bin/env node
// serveDist.mjs: PAGE CHECK GALLERY. A static server for a built tree (the proof tool's serve, SPA fallback), so the
// site-ground tools (offPaper.mjs, printMeasure.mjs, scrollCost.mjs) can read it:
//   node serveDist.mjs <work>/configured 4185 &
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const DIST = resolve(process.argv[2]);
const PORT = Number(process.argv[3] || 4185);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.ico': 'image/x-icon' };
createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); let file = null;
  for (const t of [p, `${p}.html`, join(p, 'index.html')]) { const abs = join(DIST, t); if (abs.startsWith(DIST) && existsSync(abs) && statSync(abs).isFile()) { file = abs; break; } }
  if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(DIST, 'index.html'); }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(file).pipe(res);
}).listen(PORT, '127.0.0.1', () => process.stderr.write(`serving ${DIST} on http://localhost:${PORT}\n`));
