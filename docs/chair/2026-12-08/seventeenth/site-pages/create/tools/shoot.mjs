// Pictures of Create Basic: node shoot.mjs <work dir (proofPages build)> <out dir> <label> [fragment.html extra.css]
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
const p = PAGES.find((x) => x.id === 'create-basic');
const st = await PP.makeSettlement(info.tree);
const srv = await serve(join(resolve(work), p.server || 'configured'));
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const w of [1440, 390]) {
  const h = w < 600 ? 844 : 900;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
  const page = await ctx.newPage();
  await PP.prepare(page, p, st, `create-basic@${w}`);
  await page.goto(srv.url + p.path, { waitUntil: 'load', timeout: 45000 });
  await PP.settle(page); await PP.ACTIONS[p.action](page); await PP.settle(page);
  await PP.loadEverything(page); await PP.settle(page); await PP.bringToRest(page); await PP.settle(page);
  if (frag) {
    await page.addStyleTag({ content: readFileSync(css, 'utf8') });
    await page.evaluate((html) => { const s = document.querySelector('.sg > .sg-sheet'); s.outerHTML = html; }, readFileSync(frag, 'utf8'));
    await PP.settle(page);
  }
  await page.evaluate(() => window.scrollTo(0, 0)); await PP.settle(page);
  await page.screenshot({ path: join(out, `${label}-${w}-top.png`), animations: 'disabled', caret: 'hide' });
  // one screen from the middle: Foundations' heading at the top of the screen
  const y = await page.evaluate(() => { const h = [...document.querySelectorAll('h2')].find((e) => /Foundations/.test(e.textContent)); return h ? h.getBoundingClientRect().top + scrollY - 80 : document.body.scrollHeight / 2; });
  await page.evaluate((yy) => window.scrollTo(0, yy), y); await PP.settle(page);
  await page.screenshot({ path: join(out, `${label}-${w}-fields.png`), animations: 'disabled', caret: 'hide' });
  console.log(label, w, 'taken; fields at', Math.round(y));
  await ctx.close();
}
await browser.close(); await srv.close();
