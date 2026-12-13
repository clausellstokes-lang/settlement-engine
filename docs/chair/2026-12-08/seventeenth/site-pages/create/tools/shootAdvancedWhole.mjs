// Pictures of Create Advanced at a desk (SITE-PAGE CREATE I, 2026-12-09): shootAdvanced.mjs (G's) with one change for
// the whole page: for the long capture the window is made as tall as the page, so the pinned footer is painted at the
// page's end, where a visitor scrolling to the bottom sees it, never in the middle at the first screen's height. The
// first screen is taken as a visitor sees it. node shootAdvancedWhole.mjs <work> <out> <label>
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
const REPO = '/home/user/settlement-engine';
const PP = await import(join(REPO, 'e2e/support/pageProof.js'));
const { PAGES } = await import(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs'));
const [work, out, label, frag, css] = process.argv.slice(2);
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
for (const w of [1440]) {
  const h = 900;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await PP.prepare(page, p, st, `create-advanced@${w}`);
  await page.goto(srv.url + p.path, { waitUntil: 'load', timeout: 45000 });
  await PP.settle(page); await PP.ACTIONS[p.action](page); await PP.settle(page);
  await PP.loadEverything(page); await PP.settle(page); await PP.bringToRest(page); await PP.settle(page);
  await page.evaluate(() => window.scrollTo(0, 0)); await PP.settle(page);
  await page.screenshot({ path: join(out, `${label}-${w}-first-screen.jpg`), type: 'jpeg', quality: 70, animations: 'disabled', caret: 'hide' });
  const tall = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
  await page.setViewportSize({ width: w, height: tall }); await PP.settle(page);
  await page.evaluate(() => window.scrollTo(0, 0)); await PP.settle(page);
  const tall2 = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
  console.log(label, 'page height', tall, 'then', tall2);
  await page.screenshot({ path: join(out, `${label}-${w}-whole-page.jpg`), type: 'jpeg', quality: 70, fullPage: true, animations: 'disabled', caret: 'hide' });
  console.log(label, w, 'taken');
  await ctx.close();
}
await browser.close(); await srv.close();
