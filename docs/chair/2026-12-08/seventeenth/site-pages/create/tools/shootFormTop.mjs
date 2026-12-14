// Pictures of the top of Create's two forms (SITE-PAGE CREATE I, 2026-12-09): a sibling of shootAdvanced.mjs for the
// pages create-basic and create-advanced, at 1440 (900 tall, scale 1) and at 390 (844 tall, scale 2), the first screen
// alone, as JPEG at quality 70. node shootFormTop.mjs <work dir> <out dir> <label>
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
const st = await PP.makeSettlement(info.tree);
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const id of ['create-basic', 'create-advanced']) {
  const p = PAGES.find((x) => x.id === id);
  const srv = await serve(join(resolve(work), p.server || 'configured'));
  for (const [w, h, scale] of [[1440, 900, 1], [390, 844, 2]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await PP.prepare(page, p, st, `${id}@${w}`);
    await page.goto(srv.url + p.path, { waitUntil: 'load', timeout: 45000 });
    await PP.settle(page); await PP.ACTIONS[p.action](page); await PP.settle(page);
    await PP.bringToRest(page); await PP.settle(page);
    await page.evaluate(() => window.scrollTo(0, 0)); await PP.settle(page);
    const name = `${label}-${id.replace('create-', '')}-${w}-top.jpg`;
    await page.screenshot({ path: join(out, name), type: 'jpeg', quality: 70, animations: 'disabled', caret: 'hide' });
    console.log(label, id, w, 'taken');
    await ctx.close();
  }
  await srv.close();
}
await browser.close();
