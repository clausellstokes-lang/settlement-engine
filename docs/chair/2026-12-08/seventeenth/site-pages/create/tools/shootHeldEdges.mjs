// The held search field's edges (SITE-PAGE CREATE R, the chair's E-62 point 3), shootStrip.mjs's opening of the page: at a
// desk "Available Services" opened and every house expanded, "a" typed and the keyboard's focus left in the field, the
// page scrolled so that a service's name passes exactly at the field's lower edge; the window's top band (140 css px) at
// twice the size. node shootHeldEdges.mjs <work> <out> <label>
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
const field = page.getByRole('textbox', { name: 'Search institutions, services and goods' });
await field.focus(); await page.keyboard.type('a'); await PP.settle(page);
await page.locator('[data-section-id="services"]').getByRole('button', { name: 'Expand All' }).click(); await PP.settle(page);
await field.focus(); await PP.settle(page);
const at = await page.evaluate(() => {
  const wrap = document.querySelector('.cr-section > .cr-search');
  const names = [...document.querySelectorAll('[data-section-id="services"] .svc-card-row .cr-good-name')];
  const row = names[Math.floor(names.length / 2)];
  for (let i = 0; i < 3; i++) {
    const edge = wrap.getBoundingClientRect().bottom; const r = row.getBoundingClientRect();
    window.scrollBy(0, (r.top + r.height / 2) - (edge + 2));
  }
  return { focus: document.activeElement === wrap.querySelector('input'), y: Math.round(window.scrollY), row: row.textContent };
});
await page.mouse.move(2, 600); await PP.settle(page);
const file = join(out, `${label}-1440-held-edges.png`);
await page.screenshot({ path: file, clip: { x: 0, y: 0, width: 1440, height: 140 }, animations: 'disabled', caret: 'hide' });
console.log(label, JSON.stringify(at), file);
await ctx.close(); await browser.close(); await srv.close();
