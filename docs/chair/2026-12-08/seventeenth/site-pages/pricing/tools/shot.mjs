// shot.mjs <workdir> <out-prefix> [selector] [text]: one element of /pricing at 1440 and 390, on the e2e build (anon):
// the first match of the selector (default the plan table) whose text holds the given text, if one is given; with a
// second selector and text, the picture runs on to take that element in too (a line under a table).
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createRequire } from 'node:module';
const ROOT = '/home/user/settlement-engine';
const { prepare, settle, loadEverything, bringToRest, makeSettlement } = await import(ROOT + '/e2e/support/pageProof.js');
const { chromium } = createRequire(ROOT + '/package.json')('playwright');
const [work, outPrefix, sel = 'table.pr-plans', has = '', sel2 = '', has2 = ''] = process.argv.slice(2);
const dist = join(work, 'e2e');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const server = createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); let file = null;
  for (const t of [p, `${p}.html`, join(p, 'index.html')]) { const a = join(dist, t); if (existsSync(a) && statSync(a).isFile()) { file = a; break; } }
  if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
  res.writeHead(200, { 'content-type': T[extname(file)] || 'application/octet-stream' }); createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}`;
const st = await makeSettlement(ROOT);
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const p = { id: 'pricing', path: '/pricing', who: 'anon', server: 'e2e' };
for (const w of [1440, 390]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
  const page = await ctx.newPage();
  await prepare(page, p, st, `pricing@${w}`);
  await page.goto(url + p.path, { waitUntil: 'load' }); await settle(page); await loadEverything(page); await settle(page); await bringToRest(page); await settle(page);
  await page.addStyleTag({ content: 'footer{position:relative!important;bottom:auto!important}' }); await settle(page);
  // The picture is of the table alone: a bar fixed to the viewport (the phone's tab bar, the scroll buttons)
  // would be drawn over it in a full-page shot, so fixed elements are hidden for the shot.
  await page.evaluate(() => { for (const el of document.querySelectorAll('body *')) { if (getComputedStyle(el).position === 'fixed') el.style.visibility = 'hidden'; } });
  const box = await page.evaluate(([sel, has, sel2, has2]) => {
    const pick = (s, h) => [...document.querySelectorAll(s)].find((el) => el.textContent.includes(h));
    const r0 = pick(sel, has).getBoundingClientRect(); const r2 = sel2 ? pick(sel2, has2).getBoundingClientRect() : r0;
    const r = { left: Math.min(r0.left, r2.left), top: Math.min(r0.top, r2.top), width: Math.max(r0.right, r2.right) - Math.min(r0.left, r2.left), height: Math.max(r0.bottom, r2.bottom) - Math.min(r0.top, r2.top) };
    return { x: Math.max(0, r.left - 16), y: r.top + window.scrollY - 16, width: Math.min(document.documentElement.clientWidth, r.width + 32), height: r.height + 32 };
  }, [sel, has, sel2, has2]);
  await page.screenshot({ path: `${outPrefix}-${w}.png`, clip: box, fullPage: true, animations: 'disabled', caret: 'hide' });
  console.log(w, JSON.stringify(box));
  await ctx.close();
}
await browser.close(); server.close();
