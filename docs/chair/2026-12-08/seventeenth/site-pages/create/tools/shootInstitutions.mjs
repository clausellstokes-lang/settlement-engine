// A picture of Institutions' insides in Create's "Designer mode" (SITE-PAGE CREATE U, row 2, (e3)), shootServices.mjs's
// opening of the page at 1440 by 900 and 2x: the fold "Institutions" opened, two categories opened by their heads; in the
// first, the first house that is not required pressed once (forced), the second pressed twice (excluded), and the first
// required house pressed once (overridden); the first category's head scrolled to just under the site's header; a
// picture of the window. node shootInstitutions.mjs <work> <out> <label>
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
const REPO = '/home/user/settlement-engine';
const PP = await import(join(REPO, 'e2e/support/pageProof.js'));
const { PAGES } = await import(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs'));
const [work, out, label] = process.argv.slice(2);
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
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce' });
const page = await ctx.newPage();
await PP.prepare(page, p, st, 'create-advanced@1440');
await page.goto(srv.url + p.path, { waitUntil: 'load', timeout: 45000 });
await PP.settle(page); await PP.ACTIONS[p.action](page); await PP.settle(page);
await PP.loadEverything(page); await PP.settle(page); await PP.bringToRest(page); await PP.settle(page);
await page.locator('.sheet-fold-head', { hasText: 'Institutions' }).click(); await PP.settle(page);
const fold = page.locator('[data-section-id="institutions"]');
const heads = fold.locator('button').filter({ hasText: /▼$/ });
const names = [];
for (const k of [0, 0]) { const h = heads.nth(k); names.push((await h.textContent()).trim()); await h.click(); await PP.settle(page); }
const rows = fold.locator('[role="button"]');
const firstPlain = async (skip) => { const all = await rows.evaluateAll((els) => els.map((e) => e.title || '')); let n = -1; for (let i = 0; i < all.length; i += 1) { if (!/^(Required|Out-of-tier)/.test(all[i])) { n += 1; if (n === skip) return i; } } return -1; };
const a = await firstPlain(0); const b = await firstPlain(1);
await rows.nth(a).click(); await PP.settle(page);
await rows.nth(b).click(); await rows.nth(b).click(); await PP.settle(page);
const req = await rows.evaluateAll((els) => els.findIndex((e) => (e.title || '').startsWith('Required')));
if (req >= 0) { await rows.nth(req).click(); await PP.settle(page); }
const said = await rows.evaluateAll((els) => els.slice(0, 12).map((e) => e.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)));
const top = await page.evaluate(() => {
  const el = [...document.querySelectorAll('[data-section-id="institutions"] button[aria-expanded="true"]')].find((x) => /▲$/.test(x.textContent.trim()));
  el.scrollIntoView({ block: 'start' });
  const hdr = document.querySelector('header'); const below = hdr ? hdr.getBoundingClientRect().bottom : 0;
  window.scrollBy(0, el.getBoundingClientRect().top - below - 120); return Math.round(window.scrollY);
});
await page.mouse.move(2, 600); await PP.settle(page); // the pointer off the list, so no row shows its hover
const file = join(out, `${label}-1440-institutions-open.jpg`);
await page.screenshot({ path: file, type: 'jpeg', quality: 70, animations: 'disabled', caret: 'hide' });
console.log(label, 'scrollY', top, JSON.stringify(names), JSON.stringify(said), file);
await ctx.close(); await browser.close(); await srv.close();
