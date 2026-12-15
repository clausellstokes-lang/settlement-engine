// node contrast.mjs <work dir> <out json>: every header, subtitle, label and help line of Create Basic, against the
// DARKEST pixel behind its own text (the text made transparent, the page taken, the text's line boxes searched).
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
const REPO = '/home/user/settlement-engine';
const PP = await import(join(REPO, 'e2e/support/pageProof.js'));
const { PAGES } = await import(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs'));
const { decodePng } = await import(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs'));
const [work, outFile] = process.argv.slice(2);
const info = JSON.parse(readFileSync(join(work, 'build.json'), 'utf8'));
const { chromium } = createRequire(join(REPO, 'package.json'))('playwright');
function serve(dist) {
  const s = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); let file = null;
    for (const t of [p, `${p}.html`, join(p, 'index.html')]) { const a = join(dist, t); if (a.startsWith(dist) && existsSync(a) && statSync(a).isFile()) { file = a; break; } }
    if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
    const ty = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' }[extname(file)];
    res.writeHead(200, ty ? { 'content-type': ty } : {}); createReadStream(file).pipe(res);
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}`, close: () => new Promise((c) => s.close(c)) })));
}
const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const p = PAGES.find((x) => x.id === 'create-basic');
const st = await PP.makeSettlement(info.tree);
const srv = await serve(join(resolve(work), p.server || 'configured'));
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const rows = [];
for (const w of [1440, 390]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
  const page = await ctx.newPage();
  await PP.prepare(page, p, st, `create-basic@${w}`);
  await page.goto(srv.url + p.path, { waitUntil: 'load', timeout: 45000 });
  await PP.settle(page); await PP.ACTIONS[p.action](page); await PP.settle(page);
  await PP.loadEverything(page); await PP.settle(page); await PP.bringToRest(page); await PP.settle(page);
  // the floating scroll buttons and the bottom bar are not the form's ground: hidden for the take
  const items = await page.evaluate(() => {
    const sheet = document.querySelector('.sg .sg-sheet');
    const sel = 'h1, .sg-deck, h2, .sg-help-line, .sg-label, .sg-field-label > span:not(:has(button)), .sg-field-label button, .cr-after';
    return [...sheet.querySelectorAll(sel)].filter((el) => el.getClientRects().length).map((el, i) => {
      el.setAttribute('data-cx', String(i));
      const kind = el.matches('h1') ? 'header (h1)' : el.matches('h2') ? 'header (h2)' : el.matches('.sg-deck') ? 'subtitle (deck)'
        : el.matches('.sg-help-line') ? 'help line' : el.matches('.sg-label') ? 'label (group)' : el.matches('button') ? 'the "?" mark (its ink not this lane\'s)' : el.matches('.cr-after') ? 'help line (under the action)' : 'label (field)';
      return { i, kind, text: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 60), color: getComputedStyle(el).color };
    });
  });
  const full = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.addStyleTag({ content: '[data-cx], [data-cx] * { color: transparent !important; text-shadow: none !important; } footer{position:relative!important;bottom:auto!important}' });
  await PP.settle(page);
  const boxes = await page.evaluate(() => [...document.querySelectorAll('[data-cx]')].map((el) => {
    const r = document.createRange(); r.selectNodeContents(el);
    return [...r.getClientRects()].filter((q) => q.width > 0 && q.height > 0).map((q) => ({ x: Math.floor(q.left + scrollX), y: Math.floor(q.top + scrollY), w: Math.ceil(q.width), h: Math.ceil(q.height) }));
  }));
  const shot = await page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' }); writeFileSync(outFile + `.${w}.png`, shot); const png = decodePng(shot);
  for (const it of items) {
    const m = it.color.match(/[\d.]+/g).map(Number); const ink = m.slice(0, 3);
    let dark = null; let dl = 2;
    for (const b of boxes[it.i]) for (let y = b.y; y < Math.min(b.y + b.h, png.height); y++) for (let x = b.x; x < Math.min(b.x + b.w, png.width); x++) {
      const o = (y * png.width + x) * 4; const px = [png.px[o], png.px[o + 1], png.px[o + 2]]; const l = lum(px); if (l < dl) { dl = l; dark = px; it.at = [x, y]; }
    }
    rows.push({ width: w, kind: it.kind, text: it.text, ink: '#' + ink.map((c) => c.toString(16).padStart(2, '0')).join(''), alpha: m[3] ?? 1, darkest: dark && '#' + dark.map((c) => c.toString(16).padStart(2, '0')).join(''), ratio: dark ? +ratio(ink, dark).toFixed(2) : null, at: it.at, boxes: boxes[it.i] });
  }
  console.log(w, items.length, 'items; page height', full);
  await ctx.close();
}
await browser.close(); await srv.close();
writeFileSync(outFile, JSON.stringify(rows, null, 1));
const min = rows.reduce((a, r) => (r.ratio < a.ratio ? r : a));
console.log('worst', JSON.stringify(min)); console.log('under 4.5:', rows.filter((r) => r.ratio < 4.5).length);
