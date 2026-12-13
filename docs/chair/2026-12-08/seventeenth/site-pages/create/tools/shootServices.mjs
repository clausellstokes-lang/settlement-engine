// A picture of Available Services' insides in Create's "Designer mode" (SITE-PAGE CREATE Q, unit 1), shootSearch.mjs's
// opening of the page: at a desk the fold "Available Services" opened, one house opened by its head, its first service
// pressed once (forced) and its second pressed twice (excluded), the house's head scrolled to just under the site's
// header; a picture of the window. node shootServices.mjs <work> <out> <label> [<house>]  (the house's name exactly, e.g. 'Weekly market')
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
const REPO = '/home/user/settlement-engine';
const PP = await import(join(REPO, 'e2e/support/pageProof.js'));
const { PAGES } = await import(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs'));
const [work, out, label, house = 'Weekly market'] = process.argv.slice(2);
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
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce' });
const page = await ctx.newPage();
await PP.prepare(page, p, st, 'create-advanced@1440');
await page.goto(srv.url + p.path, { waitUntil: 'load', timeout: 45000 });
await PP.settle(page); await PP.ACTIONS[p.action](page); await PP.settle(page);
await PP.loadEverything(page); await PP.settle(page); await PP.bringToRest(page); await PP.settle(page);
await page.locator('.sheet-fold-head', { hasText: 'Available Services' }).click(); await PP.settle(page);
const head = page.getByRole('button', { name: `${house} services, expand`, exact: true });
await head.click(); await PP.settle(page);
const group = page.locator('div', { has: page.getByRole('button', { name: `${house} services, collapse`, exact: true }) }).last();
const rows = group.locator('.svc-card-row');
await rows.nth(0).click(); await PP.settle(page);
await rows.nth(1).click(); await rows.nth(1).click(); await PP.settle(page);
const said = await rows.evaluateAll((els) => els.map((e) => e.textContent.trim().replace(/\s+/g, ' ')));
const top = await page.evaluate((name) => {
  const el = [...document.querySelectorAll('[aria-label]')].find((b) => b.getAttribute('aria-label') === `${name} services, collapse`);
  el.scrollIntoView({ block: 'start' });
  const hdr = document.querySelector('header'); const below = hdr ? hdr.getBoundingClientRect().bottom : 0;
  window.scrollBy(0, el.getBoundingClientRect().top - below - 120); return Math.round(window.scrollY);
}, house);
await page.mouse.move(2, 600); await PP.settle(page); // the pointer off the list, so no row shows its hover
const file = join(out, `${label}-1440-services-${house.toLowerCase().replace(/[^a-z]+/g, '-')}-open.jpg`);
await page.screenshot({ path: file, type: 'jpeg', quality: 70, animations: 'disabled', caret: 'hide' });
console.log(label, 'scrollY', top, JSON.stringify(said), file);
await ctx.close(); await browser.close(); await srv.close();
