// One picture of what a person sees after typing a search from deep in a long open list in Create's "Designer mode"
// (SITE-PAGE CREATE T, cure (e)), shootTradeLists.mjs's opening of the page: at a desk, "Available Services" opened and
// every house expanded (the longest list), the page scrolled down that list to a depth, the text typed into the
// section's one held search field a key at a time, the page left where it then stands, the pointer off the form.
// node shootWindow.mjs <work> <out.png> [<text> [<depth>]]   (the depth is a fraction of the open list, 0 to 1)
// To set two such pictures one above the other: shootTradeLists.mjs --stack <above.png> <below.png> <out.png>
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';
const REPO = '/home/user/settlement-engine';
const { chromium } = createRequire(join(REPO, 'package.json'))('playwright');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const PP = await import(join(REPO, 'e2e/support/pageProof.js'));
const { PAGES } = await import(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs'));
const [work, out, text = 'temple', depth = '0.6'] = process.argv.slice(2);
mkdirSync(dirname(resolve(out)), { recursive: true });
const info = JSON.parse(readFileSync(join(work, 'build.json'), 'utf8'));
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
const SEC = 'section[aria-labelledby="cr-constraints"]';
await page.locator(`${SEC} [data-section-id="services"] .sheet-fold-head`).click(); await PP.settle(page);
await page.locator(`${SEC} [data-section-id="services"]`).getByRole('button', { name: /Expand All/ }).first().click(); await PP.settle(page);
const from = await page.evaluate(([sel, d]) => {
  const r = document.querySelector(`${sel} [data-section-id="services"]`).getBoundingClientRect();
  const y = Math.round(r.top + scrollY + (r.height * Number(d)));
  window.scrollTo({ top: y, behavior: 'instant' });
  return y;
}, [SEC, depth]);
await PP.settle(page);
await page.getByRole('textbox', { name: 'Search institutions, services and goods' }).focus();
await page.keyboard.type(text, { delay: 120 }); await PP.settle(page);
await page.waitForTimeout(700); await PP.settle(page);
const at = await page.evaluate((sel) => {
  const sec = document.querySelector(sel);
  const lines = ['institutions', 'services', 'trade'].map((id) => sec.querySelector(`[data-section-id="${id}"] .sheet-fold-head`).textContent.trim());
  return { y: Math.round(scrollY), lines };
}, SEC);
await page.mouse.move(2, 600); await PP.settle(page);
await page.screenshot({ path: out, type: 'png', animations: 'disabled', caret: 'hide' });
console.log('from', from, 'scrollY', at.y, JSON.stringify(at.lines), out);
await ctx.close(); await browser.close(); await srv.close();
