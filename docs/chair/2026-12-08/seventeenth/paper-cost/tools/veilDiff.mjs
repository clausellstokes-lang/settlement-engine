#!/usr/bin/env node
// veilDiff.mjs <base> <route> <width> [--shots <dir>] (PAPER COST 3, unit 1): THE PROOF THAT THE VEIL'S FORM CHANGES NO
// PIXEL. The page at rest, as a visitor sees it (the painting, the veil, the paper and its edge, the text; nothing hidden),
// taken three ways at 1 device pixel: TODAY (no plant), TODAY AGAIN (a second load, no plant: the page's own noise between
// two loads), and SRGB (one plant: the painted wrapper's background-image restated with the veil's gradient interpolated
// `in srgb`, the same two stops, the painting under it unchanged). Each is taken twice: the first screen (the viewport at
// the top) and the whole page (fullPage). Every pixel is compared with TODAY's: DIFF the pixels that differ at all, OVER8
// those that differ by more than 8 of 255, MAX the largest difference of the three channels. Measure only.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
const sharp = require('/home/user/settlement-engine/node_modules/sharp');
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node-tools/node_modules/playwright'); }
const [base, route, width, , shots] = process.argv.slice(2);
const VM = 'color-mix(in srgb, var(--sem-page-bg) calc(var(--wash-veil) * 100%), transparent)';
export const SRGB = `.page-wash.page-painted.parchment-bg,.page-wash.page-bg.parchment-bg{background-image:linear-gradient(in srgb, ${VM}, ${VM}), var(--page-bg, none) !important}`;
const b = await pw.chromium.launch(existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
const phone = +width < 600;
async function take(css) {
  const ctx = await b.newContext({ viewport: { width: +width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto(base + route, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(1200);
  if (css) await p.addStyleTag({ content: css });
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(800);
  const info = await p.evaluate(() => { const w = document.querySelector('.page-wash'); return { wash: !!w, bg: w ? getComputedStyle(w).backgroundImage.slice(0, 160) : null, h: document.documentElement.scrollHeight }; });
  const screen = await p.screenshot();
  const whole = await p.screenshot({ fullPage: true });
  await ctx.close();
  return { info, screen, whole };
}
async function raw(png) { return sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true }); }
async function cmp(a, c) {
  const A = await raw(a), C = await raw(c);
  if (A.info.width !== C.info.width || A.info.height !== C.info.height) return { error: 'size differs', a: [A.info.width, A.info.height], c: [C.info.width, C.info.height] };
  let diff = 0, over8 = 0, max = 0;
  for (let i = 0; i < A.data.length; i += 3) {
    const d = Math.max(Math.abs(A.data[i] - C.data[i]), Math.abs(A.data[i + 1] - C.data[i + 1]), Math.abs(A.data[i + 2] - C.data[i + 2]));
    if (d) { diff++; if (d > 8) over8++; if (d > max) max = d; }
  }
  return { pixels: A.info.width * A.info.height, size: [A.info.width, A.info.height], diff, over8, max };
}
const today = await take(null), again = await take(null), srgb = await take(SRGB);
const name = route.replace(/^\//, '').replace(/\//g, '-') || 'home';
if (shots) { mkdirSync(shots, { recursive: true }); for (const [k, t] of [['today', today], ['srgb', srgb]]) { writeFileSync(`${shots}/${name}-${width}-${k}-screen.png`, t.screen); } }
for (const [k, t] of [['today-again', again], ['srgb', srgb]]) {
  console.log(JSON.stringify({ route, width: +width, variant: k, wash: t.info.wash, bg: t.info.bg, height: t.info.h,
    screen: await cmp(today.screen, t.screen), whole: await cmp(today.whole, t.whole) }));
}
await b.close();
