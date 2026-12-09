#!/usr/bin/env node
// maskDiff.mjs <base> <route> <width> <variant,...> [--browser chromium|webkit|firefox] [--shots <dir>] (PAPER COST 1): the
// paper's MASK at rest, each variant beside today's. A view sheet shows the paper alone (black paper on white; the page's
// painting, its content, header and footer hidden), the whole page is taken at 1 device pixel, and every pixel is compared
// with today's: DIFF the pixels that differ at all, D>8 those that differ by more than 8 of 255, MAX the largest
// difference, CORE the differing pixels inside the opaque middle (the box less its four bands; must be 0), and PAPER
// whether the variant draws a paper at all (the black pixels' share). Measure only.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { args } from '../../site-ground/tools/lib/open.mjs';
import { plant } from './plants.mjs';
const require = createRequire(import.meta.url);
const sharp = require('/home/user/settlement-engine/node_modules/sharp');
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node-tools/node_modules/playwright'); }
const [base, route, width, variants] = process.argv.slice(2);
const a = args(process.argv.slice(6), { browser: 'chromium' });
const VIEW = `html body .page-wash, html body .page-wash.page-painted.parchment-bg, html body .page-wash.page-bg.parchment-bg{background:#fff !important}
html body .page-wash main#main-content > *, header, footer, nav, [class*="header"], [class*="footer"]{visibility:hidden !important}
html body .page-wash main#main-content::before{background:#000 !important}`;
const name = route.replace(/^\//, '').split('/')[0];
const launch = a.browser === 'chromium' && require('node:fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {};
const b = await pw[a.browser].launch(launch);
async function take(variant) {
  const phone = +width < 600;
  const ctx = await b.newContext({ viewport: { width: +width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, ...(a.browser === 'firefox' ? {} : { isMobile: phone }), hasTouch: phone });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto(base + route, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(800);
  const pl = plant(variant, name);
  if (pl) await p.addStyleTag({ content: pl });
  await p.addStyleTag({ content: VIEW });
  await p.waitForTimeout(800);
  const box = await p.evaluate(() => {
    const m = document.querySelector('main#main-content'); const r = m.getBoundingClientRect(); const cs = getComputedStyle(m, '::before');
    const w = (k) => parseFloat(getComputedStyle(m).getPropertyValue(k)) || 0;
    return { x: r.left + scrollX + parseFloat(cs.left), y: r.top + scrollY + parseFloat(cs.top), w: parseFloat(cs.width), h: parseFloat(cs.height),
      dl: w('--wash-dl'), dr: w('--wash-dr'), dt: w('--wash-dt'), db: w('--wash-db'), mask: (cs.maskImage || cs.webkitMaskImage || '').slice(0, 40) };
  });
  const png = await p.screenshot({ fullPage: true });
  await ctx.close();
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  return { png, data, info, box };
}
const ref = await take('today');
if (a.shots) { mkdirSync(a.shots, { recursive: true }); writeFileSync(`${a.shots}/${a.browser}-${name}-${width}-today.png`, ref.png); }
const blackShare = (t) => { let n = 0; for (let i = 0; i < t.data.length; i += t.info.channels) if (t.data[i] < 64) n++; return +(n / (t.data.length / t.info.channels)).toFixed(3); };
console.log(JSON.stringify({ browser: a.browser, route, width: +width, variant: 'today', paper: blackShare(ref), box: ref.box, size: [ref.info.width, ref.info.height] }));
for (const v of variants.split(',').filter((x) => x && x !== 'today')) {
  const t = await take(v);
  if (a.shots) writeFileSync(`${a.shots}/${a.browser}-${name}-${width}-${v}.png`, t.png);
  if (t.info.width !== ref.info.width || t.info.height !== ref.info.height) { console.log(JSON.stringify({ variant: v, error: 'size differs', size: [t.info.width, t.info.height] })); continue; }
  const B = ref.box; const cx0 = B.x + B.dl, cx1 = B.x + B.w - B.dr, cy0 = B.y + B.dt, cy1 = B.y + B.h - B.db;
  let diff = 0, big = 0, max = 0, core = 0; const ch = t.info.channels;
  for (let i = 0, px = 0; i < t.data.length; i += ch, px++) {
    let d = 0; for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(t.data[i + c] - ref.data[i + c]));
    if (!d) continue;
    diff++; if (d > 8) big++; if (d > max) max = d;
    const x = px % t.info.width, y = Math.floor(px / t.info.width);
    if (x >= cx0 && x < cx1 && y >= cy0 && y < cy1) core++;
  }
  console.log(JSON.stringify({ browser: a.browser, route, width: +width, variant: v, paper: blackShare(t), diff, over8: big, max, core }));
}
await b.close();
