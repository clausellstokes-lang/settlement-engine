// Two pictures of one panel's strip in Create's "Designer mode" (SITE-PAGE CREATE R, cure (k)), shootServices.mjs's
// opening of the page: at a desk the fold "Available Services" opened, its strip scrolled to just under the site's
// header; a picture of the window at rest (nothing typed, the filter at "All"), then the same with a text typed into the
// section's one search field, the strip scrolled to the same place. node shootStrip.mjs <work> <out> [<text>]
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
const REPO = '/home/user/settlement-engine';
const PP = await import(join(REPO, 'e2e/support/pageProof.js'));
const { PAGES } = await import(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs'));
const [work, out, text = 'guild'] = process.argv.slice(2);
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
const place = () => page.evaluate(() => {
  const el = document.querySelector('[data-section-id="services"] .cr-strip');
  el.scrollIntoView({ block: 'start' });
  const hdr = document.querySelector('header'); const below = hdr ? hdr.getBoundingClientRect().bottom : 0;
  window.scrollBy(0, el.getBoundingClientRect().top - below - 160);
  return { y: Math.round(window.scrollY), words: [...el.querySelectorAll('button')].map((b) => b.textContent.trim()) };
});
for (const [label, typed] of [['rest', ''], ['text', text]]) {
  if (typed) { await page.getByRole('textbox', { name: 'Search institutions, services and goods' }).fill(typed); await PP.settle(page); }
  const at = await place();
  await page.mouse.move(2, 600); await PP.settle(page); // the pointer off the strip, so no button shows its hover
  const file = join(out, `${label}-1440-services-strip${typed ? `-${typed}` : ''}.jpg`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 70, animations: 'disabled', caret: 'hide' });
  console.log(label, 'scrollY', at.y, JSON.stringify(at.words), file);
}
await ctx.close(); await browser.close(); await srv.close();
