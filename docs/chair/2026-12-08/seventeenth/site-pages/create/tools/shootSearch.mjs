// Pictures of Create Advanced's "Institutions, services and trade" section and the one search (SITE-PAGE CREATE M,
// 2026-12-09), shootFoldOpen.mjs's opening of the page: at a desk the section's heading scrolled to just under the site's
// header, the folds as they stand (shut), or with <text> typed into the one field; on a phone the notice that stands in
// the section's place, so scrolled. node shootSearch.mjs <work> <out> <label> <width> [<text>]
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
const REPO = '/home/user/settlement-engine';
const PP = await import(join(REPO, 'e2e/support/pageProof.js'));
const { PAGES } = await import(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs'));
const [work, out, label, width, text] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const info = JSON.parse(readFileSync(join(work, 'build.json'), 'utf8'));
const { chromium } = createRequire(join(REPO, 'package.json'))('playwright');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
function serve(dist) {
  const s = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); let file = null;
    for (const t of [p, `${p}.html`, join(p, 'index.html')]) { const a = join(dist, t); if (a.startsWith(dist) && existsSync(a) && statSync(a).isFile()) { file = a; break; } }
    if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
    res.writeHead(200, { 'content-type': T[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }); createReadStream(file).pipe(res);
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}`, close: () => new Promise((c) => s.close(c)) })));
}
const p = PAGES.find((x) => x.id === 'create-advanced');
const st = await PP.makeSettlement(info.tree);
const srv = await serve(join(resolve(work), p.server || 'configured'));
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const w = +width; const h = w > 600 ? 900 : 844;
const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce' });
const page = await ctx.newPage();
await PP.prepare(page, p, st, `create-advanced@${w}`);
await page.goto(srv.url + p.path, { waitUntil: 'load', timeout: 45000 });
await PP.settle(page); await PP.ACTIONS[p.action](page); await PP.settle(page);
await PP.loadEverything(page); await PP.settle(page); await PP.bringToRest(page); await PP.settle(page);
const said = [];
if (text) {
  const field = page.getByRole('textbox', { name: 'Search institutions, services and goods' });
  await field.fill(text); await PP.settle(page); said.push(`typed: ${text}`);
}
// the section's heading (at a desk) or the phone's notice, scrolled to just under the site's header
const top = await page.evaluate(() => {
  // today's tree draws the section's title in a band (data-testid "constraints-band"), the rebuilt one as the sheet's h2
  const el = document.querySelector('#cr-constraints') || document.querySelector('[data-testid="constraints-band"]')
    || document.querySelector('[data-testid="deep-constraints-mobile-gate"]');
  if (!el) return 'none';
  el.scrollIntoView({ block: 'start' });
  const hdr = document.querySelector('header'); const below = hdr ? hdr.getBoundingClientRect().bottom : 0;
  window.scrollBy(0, el.getBoundingClientRect().top - below - 16); return Math.round(window.scrollY);
});
await PP.settle(page);
said.push(...await page.evaluate(() => [...document.querySelectorAll('.sheet-fold-head')].map((b) => `${b.getAttribute('aria-expanded')} ${b.textContent}`)));
const file = join(out, `${label}-${w}-${text ? 'typed-' + text.toLowerCase().replace(/[^a-z]+/g, '-') : 'at-rest'}.jpg`);
await page.screenshot({ path: file, type: 'jpeg', quality: 70, animations: 'disabled', caret: 'hide' });
console.log(label, w, 'scrollY', top, JSON.stringify(said), file);
await ctx.close(); await browser.close(); await srv.close();
