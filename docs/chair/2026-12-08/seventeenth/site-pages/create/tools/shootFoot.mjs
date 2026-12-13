// A picture of the foot of Create's "Designer mode" (SITE-PAGE CREATE V, row 3, section (f)), shootInstitutions.mjs's
// opening of the page at 1440 by 900 and 2x, as a stand-in member of the tier named (free, or paid): the page scrolled
// so that "Forge a draft" stands near the window's foot, Place in Region (a paid member's; a free member is shown none
// while the Realm and custom content pages are closed) and the close-out "Your settings" above it; a picture of the
// window. node shootFoot.mjs <work> <out> <label> [free|paid]
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
const REPO = '/home/user/settlement-engine';
const PP = await import(join(REPO, 'e2e/support/pageProof.js'));
const { PAGES } = await import(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs'));
const [work, out, label, who = 'free'] = process.argv.slice(2);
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
const p0 = PAGES.find((x) => x.id === 'create-advanced');
const p = { ...p0, who };
const st = await PP.makeSettlement(info.tree);
const srv = await serve(join(resolve(work), p.server || 'configured'));
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce' });
const page = await ctx.newPage();
await PP.prepare(page, p, st, `create-advanced-${who}@1440`);
await page.goto(srv.url + p.path, { waitUntil: 'load', timeout: 45000 });
await PP.settle(page); await PP.ACTIONS[p.action](page); await PP.settle(page);
await PP.loadEverything(page); await PP.settle(page); await PP.bringToRest(page); await PP.settle(page);
const top = await page.evaluate(() => {
  const forge = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Forge a draft');
  forge.scrollIntoView({ block: 'end' });
  window.scrollBy(0, forge.getBoundingClientRect().bottom - (window.innerHeight - 120)); return Math.round(window.scrollY);
});
await page.mouse.move(2, 600); await PP.settle(page);
const said = await page.evaluate(() => {
  const words = (el) => (el ? el.innerText.replace(/\s+/g, ' ').trim() : null);
  return { place: words(document.querySelector('[data-testid="place-in-region-card"]')), closeout: words(document.querySelector('[aria-label="Configuration summary"]')) };
});
const file = join(out, `${label}-1440-${who}-foot.jpg`);
await page.screenshot({ path: file, type: 'jpeg', quality: 70, animations: 'disabled', caret: 'hide' });
console.log(label, who, 'scrollY', top, JSON.stringify(said), file);
await ctx.close(); await browser.close(); await srv.close();
