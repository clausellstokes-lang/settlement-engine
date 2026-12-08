/**
 * type-floor/tools/pictures.mjs — the sample's pictures for the owner (ruling 5 of T-41):
 * the Compendium entry and the hub at 1440 x 900, one VIEWPORT each (its top 820 px; never a whole page),
 * JPEG quality 70, from a production build the proof tool made (`proofPages.mjs build`).
 *
 *   node docs/chair/2026-12-08/seventeenth/type-floor/tools/pictures.mjs \
 *     --dist <work>/e2e --label base|tip --out <dir> [--chromium /opt/pw-browsers/chromium]
 *
 * Shots: hub-top, hub-grid (the tiles with their kickers and the launch chip), entry-top, entry-ladders (a screen of
 * the band ladders' rows), entry-archetypes (a screen of the archetypes' cards with their
 * category chips). Prints each file's name and size.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const dist = resolve(arg('dist'));
const label = arg('label');
const out = resolve(arg('out'));
const exe = arg('chromium', '/opt/pw-browsers/chromium');
mkdirSync(out, { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
const server = createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = null;
  for (const t of [p, `${p}.html`, join(p, 'index.html')]) {
    const abs = join(dist, t);
    if (abs.startsWith(dist) && existsSync(abs) && statSync(abs).isFile()) { file = abs; break; }
  }
  if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;

const SHOTS = [
  { name: 'hub-top', path: '/compendium', at: null },
  { name: 'hub-grid', path: '/compendium', at: '[data-compendium-grid]' },
  { name: 'entry-top', path: '/compendium/arch-merchant-republic', at: null },
  { name: 'entry-ladders', path: '/compendium/arch-merchant-republic', at: '[data-filter-entry]' },
  { name: 'entry-archetypes', path: '/compendium/arch-merchant-republic', at: '#archetypes' },
];

const browser = await chromium.launch({ executablePath: exe });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce' });
for (const s of SHOTS) {
  const page = await ctx.newPage();
  await page.goto(base + s.path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  if (s.at) {
    await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) throw new Error(`no ${sel}`);
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 140);
    }, s.at);
    await page.waitForTimeout(300);
  } else {
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  const file = join(out, `${s.name}-${label}.jpg`);
  // The viewport's top 820 px: each file stays under 200 KB at quality 70 (the archetypes' screen ran to 209 KB whole).
  await page.screenshot({ path: file, type: 'jpeg', quality: 70, animations: 'disabled', caret: 'hide', clip: { x: 0, y: 0, width: 1440, height: 820 } });
  console.log(`${s.name}-${label}.jpg ${statSync(file).size}`);
  await page.close();
}
await browser.close();
server.close();
