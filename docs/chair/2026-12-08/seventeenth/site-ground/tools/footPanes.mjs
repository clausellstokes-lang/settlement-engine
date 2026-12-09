// footPanes.mjs: PANES SIDE BY SIDE, EACH LABELLED, IN ONE PICTURE (SITE-GROUND 9, unit 3: the owner's pictures of the
// paper's foot). Each pane is a whole page (scrolled through, the footer included) from a served build; a pane may cut
// the room under the last thing to a number of pixels in the page only (a scratch variant: the sheet's bottom padding
// taken down until the opaque paper's foot stands that far under the last thing).
//
// node footPanes.mjs --out <png> --route /set-new-password --width 1440 --height 900
//   --pane "Today=http://localhost:4191" --pane "Built: a long page's foot=http://localhost:4192"
//   --pane "One line's foot (24 px)=http://localhost:4192@cut=24"      (repeat --pane; order kept)
//   --pane "Lines centred=http://localhost:4194@css=<file>"            (a scratch stylesheet put in the page only)
import { readFileSync } from 'node:fs';
import { chromium } from './lib/open.mjs';

const argv = process.argv.slice(2);
const o = { panes: [] };
for (let i = 0; i < argv.length; i += 2) { if (argv[i] === '--pane') o.panes.push(argv[i + 1]); else o[argv[i].slice(2)] = argv[i + 1]; }
const w = +o.width; const h = +o.height; const phone = w < 600;

function cutRoom(px) {
  const main = document.querySelector('main#main-content');
  const sheet = main.querySelector('.sg .sg-sheet');
  let last = -Infinity;
  for (const e of main.querySelectorAll('*')) {
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own && !/^(INPUT|BUTTON|SELECT|TEXTAREA|IMG|SVG|A)$/i.test(e.tagName)) continue;
    const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
    if (cs.visibility !== 'visible' || cs.display === 'none' || cs.position === 'fixed' || r.height < 1) continue;
    last = Math.max(last, r.bottom);
  }
  const room = sheet.getBoundingClientRect().bottom - last;
  const pb = parseFloat(getComputedStyle(sheet).paddingBottom);
  sheet.style.paddingBottom = Math.max(0, pb - (room - px)) + 'px';
  return { room, pb };
}

const browser = await chromium.launch();
const shots = [];
for (const spec of o.panes) {
  const at = spec.indexOf('=http'); const [label, rest] = [spec.slice(0, at), spec.slice(at + 1)];
  const [baseCss, cssFile] = rest.split('@css=');
  const [base, cut] = baseCss.split('@cut=');
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'en-GB', isMobile: phone, hasTouch: phone });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto(base + o.route, { waitUntil: 'domcontentloaded' });
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none */ }
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(800);
  if (cssFile) { await p.addStyleTag({ content: readFileSync(cssFile, 'utf8') }); await p.waitForTimeout(300); }
  if (cut) await p.evaluate(cutRoom, +cut);
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await p.waitForTimeout(400);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(300);
  shots.push({ label, png: (await p.screenshot({ fullPage: true })).toString('base64') });
  await ctx.close();
}
const sheet = await browser.newPage({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 });
await sheet.setContent(`<body style="margin:0;background:#2a2420;font:600 22px sans-serif;color:#f4ecd8;display:flex;gap:24px;padding:24px;align-items:flex-start;width:max-content">${shots.map((s) => `<figure style="margin:0"><figcaption style="padding:0 0 12px">${s.label}</figcaption><img style="display:block;outline:1px solid #6b5a40" src="data:image/png;base64,${s.png}"></figure>`).join('')}</body>`);
await sheet.waitForTimeout(300);
await sheet.screenshot({ path: o.out, fullPage: true });
await browser.close();
console.log('wrote', o.out);
