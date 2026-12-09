#!/usr/bin/env node
// printProbe.mjs: PAGE CHECK GALLERY, reading 5 (the print). Does the list's painting print? On a configured build
// (the proof tool's `build` output) under print media at 1440 and 390, every element AND its ::before and ::after
// whose computed background-image is not `none`, and every <img>/<svg>/<canvas>/<video> that would print
// (visible, with a box), each with its selector-like name. The backend is the lane's fixed one.
//   node .../printProbe.mjs --dist <work>/configured --tree <checkout> --out <file.json>
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../../../..');
const { answerGallery, makeSettlement } = await import(join(ROOT, 'docs/chair/2026-12-08/seventeenth/site-pages/gallery/tools/lib/backend.mjs'));
const { prepare } = await import(join(ROOT, 'e2e/support/pageProof.js'));
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const DIST = resolve(arg('--dist')); const TREE = resolve(arg('--tree')); const OUT = resolve(arg('--out'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); let file = null;
  for (const t of [p, `${p}.html`, join(p, 'index.html')]) { const abs = join(DIST, t); if (abs.startsWith(DIST) && existsSync(abs) && statSync(abs).isFile()) { file = abs; break; } }
  if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(DIST, 'index.html'); }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }); createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const BASE = `http://127.0.0.1:${server.address().port}`;
const st = await makeSettlement(TREE);
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const out = {};
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await prepare(page, { server: 'configured' }, st, 'print');
  await answerGallery(page, st);
  await page.goto(`${BASE}/gallery`); await page.waitForLoadState('networkidle'); await page.waitForTimeout(500);
  await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(200);
  out[w] = await page.evaluate(() => {
    const name = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${typeof el.className === 'string' && el.className ? `.${el.className.trim().split(/\s+/).join('.')}` : ''}`;
    const painted = [];
    for (const el of document.querySelectorAll('*')) {
      for (const pseudo of [null, '::before', '::after']) {
        const cs = getComputedStyle(el, pseudo);
        if (pseudo && (cs.content === 'none' || cs.content === 'normal')) continue;
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        if (cs.backgroundImage && cs.backgroundImage !== 'none') painted.push(`${name(el)}${pseudo || ''}: ${cs.backgroundImage.slice(0, 90)}`);
      }
    }
    const media = [...document.querySelectorAll('img,svg,canvas,video')].filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; }).map((e) => `${name(e)} ${e.getAttribute('src') ? e.getAttribute('src').slice(0, 60) : ''}`);
    return { painted, media };
  });
  await ctx.close();
}
writeFileSync(OUT, JSON.stringify(out, null, 1));
await browser.close(); server.close();
