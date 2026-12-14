// One picture of Trade's two lists in Create's "Designer mode" under a text (SITE-PAGE CREATE S, cure (b)), shootStrip.mjs's
// opening of the page: at a desk, nothing opened by hand, a text typed into the section's one search field (the search
// opens the fold "Trade Dynamics"), the page scrolled so the fold's head stands just under the held field, the pointer
// off the form. node shootTradeLists.mjs <work> <out.png> [<text>]
// Then, to set two such pictures one above the other with a dark bar between: node shootTradeLists.mjs --stack <above.png> <below.png> <out.png>
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';
const REPO = '/home/user/settlement-engine';
const { chromium } = createRequire(join(REPO, 'package.json'))('playwright');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
if (process.argv[2] === '--stack') {
  const [above, below, out] = process.argv.slice(3).map((f) => resolve(f));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const src = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
  await page.setContent(`<body style="margin:0;background:#222"><img src="${src(above)}" style="display:block"><div style="height:24px;background:#222"></div><img src="${src(below)}" style="display:block"></body>`);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  await page.screenshot({ path: out, fullPage: true });
  await browser.close();
  console.log('stacked', out);
  process.exit(0);
}
const PP = await import(join(REPO, 'e2e/support/pageProof.js'));
const { PAGES } = await import(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs'));
const [work, out, text = 'guild'] = process.argv.slice(2);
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
await page.getByRole('textbox', { name: 'Search institutions, services and goods' }).fill(text); await PP.settle(page);
const at = await page.evaluate(() => {
  const head = document.querySelector('[data-section-id="trade"] .sheet-fold-head');
  head.scrollIntoView({ block: 'start' });
  const field = document.querySelector('.cr-search');
  window.scrollBy(0, head.getBoundingClientRect().top - field.getBoundingClientRect().bottom - 8);
  const lists = [...document.querySelectorAll('[data-section-id="trade"] .cr-goods-head')].map((b) => b.textContent.trim());
  return { y: Math.round(window.scrollY), line: head.textContent.trim(), lists };
});
await page.mouse.move(2, 600); await PP.settle(page);
await page.screenshot({ path: out, type: 'png', animations: 'disabled', caret: 'hide' });
console.log('scrollY', at.y, JSON.stringify(at.line), JSON.stringify(at.lists), out);
await ctx.close(); await browser.close(); await srv.close();
