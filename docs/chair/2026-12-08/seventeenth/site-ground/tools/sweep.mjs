// sweep.mjs (SITE-GROUND 16): THE SWEEP OF WINDOW HEIGHTS. Per route and window height at one width, on a served
// build, at rest: long (main past its floor) or fits; the seen edges (alpha >= 0.5, means over the content column);
// the two pairs (painting above / below the seen paper; paper above the first line / under the last); the clear rooms
// BY THE BOX (first line less box top + dt; box foot - db less the last line or control) and AS RENDERED (alpha >= 0.95,
// the worst column); the lines' middle against the room's middle (the header's foot to the footer's top); the root's
// resolved top (2c's offset) and main's free room.
// node sweep.mjs --base <url> --routes /a,/b [--width 1440] [--heights 900,1400 | --from 600 --to 1100 --step 20]
//   [--css <file>] (a scratch stylesheet put in the page only) [--json <file>]
import { writeFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from './lib/open.mjs';
const require = createRequire(import.meta.url);
const sharp = require('sharp');
const A_ = {}; const av = process.argv.slice(2);
for (let i = 0; i < av.length; i++) { const m = /^--([\w-]+)$/.exec(av[i]); if (m) A_[m[1]] = av[i + 1] && !av[i + 1].startsWith('--') ? av[++i] : true; }
const base = A_.base; const W = +(A_.width || 1440);
const routes = String(A_.routes).split(',');
let heights;
if (A_.heights) heights = String(A_.heights).split(',').map(Number);
else { heights = []; for (let h = +(A_.from || 600); h <= +(A_.to || 1100); h += +(A_.step || 20)) heights.push(h); }
const css = A_.css ? readFileSync(A_.css, 'utf8') : null;

function geo() {
  window.scrollTo(0, 0);
  const main = document.querySelector('main#main-content');
  const mr = main.getBoundingClientRect();
  const CONTROL = /^(INPUT|BUTTON|SELECT|TEXTAREA|IMG|SVG|CANVAS|VIDEO|A)$/i;
  let first = Infinity, last = -Infinity, L = Infinity, R = -Infinity, firstEl = '', lastEl = '';
  for (const e of main.querySelectorAll('*')) {
    if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue;
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own && !CONTROL.test(e.tagName)) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility !== 'visible' || cs.display === 'none' || +cs.opacity === 0 || cs.position === 'fixed') continue;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (r.top < first) { first = r.top; firstEl = e.tagName + ':' + (e.textContent || '').trim().slice(0, 20); }
    if (r.bottom > last) { last = r.bottom; lastEl = e.tagName + ':' + (e.textContent || '').trim().slice(0, 20); }
    L = Math.min(L, r.left); R = Math.max(R, r.right);
  }
  const ms = getComputedStyle(main);
  const v = (k) => parseFloat(ms.getPropertyValue(k)) || 0;
  const pc = getComputedStyle(main, '::before');
  const boxTop = mr.top + (parseFloat(pc.top) || 0); const boxBottom = mr.bottom - (parseFloat(pc.bottom) || 0);
  const sg = main.querySelector(':scope > .sg'); const sheet = sg && sg.querySelector(':scope > .sg-sheet');
  const sgr = sg ? sg.getBoundingClientRect() : null; const shr = sheet ? sheet.getBoundingClientRect() : null;
  const footers = [...document.querySelectorAll('footer')].filter((f) => !main.contains(f));
  const ftr = footers.length ? footers[footers.length - 1].getBoundingClientRect().top : null;
  const de = document.documentElement;
  return { view: document.querySelector('.page-wash')?.getAttribute('data-view'), wash: !!document.querySelector('.page-wash'),
    hdr: mr.top, mainBottom: mr.bottom, first, last, firstEl, lastEl, L, R, dt: v('--wash-dt'), db: v('--wash-db'),
    boxTop, boxBottom, ftr, sgTop: sgr?.top, sgBottom: sgr?.bottom, shTop: shr?.top, shBottom: shr?.bottom,
    scrollH: de.scrollHeight, innerH: window.innerHeight, mainH: mr.height, mainMin: parseFloat(getComputedStyle(main).minHeight) || 0,
    rootTop: sg ? parseFloat(getComputedStyle(sg).top) || 0 : 0, sgH: sgr ? sgr.height : 0,
    slack: sg && sheet ? sgr.bottom - (parseFloat(getComputedStyle(sg).paddingBottom) || 0) - shr.bottom : 0 };
}
function scratchAlpha() {
  const s = document.createElement('style');
  s.textContent = `html, body, #root, .page-wash { background: #fff !important; }
  .page-wash main#main-content::before { background: #000 !important; }
  main#main-content > * { visibility: hidden !important; }
  header, footer, nav { visibility: hidden !important; }`;
  document.head.appendChild(s);
  for (const e of document.querySelectorAll('body *')) if (getComputedStyle(e).position === 'fixed') e.style.setProperty('visibility', 'hidden', 'important');
}
const r1 = (x) => (x === null || x === undefined || !Number.isFinite(x) ? null : Math.round(x * 10) / 10);
export async function one(browser, route, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'en-GB', isMobile: w < 600, hasTouch: w < 600 });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
  try { await p.waitForSelector('.page-wash main#main-content .sg-sheet', { timeout: 15000 }); } catch {}
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch {}
  await p.evaluate(async () => { await document.fonts.ready; });
  if (css) await p.addStyleTag({ content: css });
  await p.waitForTimeout(400);
  const g = await p.evaluate(geo);
  if (!g.wash) { await ctx.close(); return { route, win: `${w}x${h}`, wash: false }; }
  await p.evaluate(scratchAlpha); await p.waitForTimeout(200);
  const png = await p.screenshot({ fullPage: true }); await ctx.close();
  const { data, info } = await sharp(png).greyscale().raw().toBuffer({ resolveWithObject: true });
  const IW = info.width, IH = info.height; const A = (x, y) => (y < 0 || y >= IH ? 0 : 1 - data[y * IW + x] / 255);
  const heads = [], feet = []; let clrA = Infinity, clrB = Infinity;
  for (let x = Math.max(0, Math.round(g.L)); x < Math.min(IW, Math.round(g.R)); x++) {
    let hd = null, ft = null;
    for (let y = Math.max(0, Math.ceil(g.hdr), Math.floor(g.boxTop)); y < Math.min(IH, Math.ceil(g.boxBottom)); y++) if (A(x, y) >= 0.5) { if (hd === null) hd = y; ft = y + 1; }
    if (hd !== null) { heads.push(hd); feet.push(ft); }
    let y = Math.floor(g.first) - 1; while (y >= 0 && A(x, y) >= 0.95) y--; clrA = Math.min(clrA, g.first - (y + 1));
    y = Math.ceil(g.last); while (y < IH && A(x, y) >= 0.95) y++; clrB = Math.min(clrB, y - g.last);
  }
  const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  const sh = mean(heads), sf = mean(feet);
  const long = g.mainH > g.mainMin + 0.5;
  // stand: long; else 'short' where the root keeps room under its sheet (the design before SITE-GROUND 16), else 'band'
  const stand = long ? 'long' : (g.slack > 0.5 ? 'short' : 'band');
  const o = { wash: true, route, view: g.view, win: `${w}x${h}`, long, stand, slack: r1(g.slack), rootTop: r1(g.rootTop), free: r1(g.mainMin - g.sgH), grow: r1(g.mainH - g.mainMin), scroll: g.scrollH - g.innerH, hdr: r1(g.hdr), ftr: r1(g.ftr),
    first: r1(g.first), last: r1(g.last), firstEl: g.firstEl, lastEl: g.lastEl, boxTop: r1(g.boxTop), boxBottom: r1(g.boxBottom), dt: g.dt, db: g.db,
    seenHead: r1(sh), seenFoot: r1(sf), above: r1(sh - g.hdr), below: g.ftr === null ? null : r1(g.ftr - sf),
    roomA: r1(g.first - sh), roomB: r1(sf - g.last), lines: g.ftr === null ? null : r1((g.first + g.last) / 2 - (g.hdr + g.ftr) / 2),
    boxClrA: r1(g.first - (g.boxTop + g.dt)), boxClrB: r1(g.boxBottom - g.db - g.last), rendClrA: r1(Math.max(0, clrA)), rendClrB: r1(Math.max(0, clrB)),
    sgTop: r1(g.sgTop), sgBottom: r1(g.sgBottom), shTop: r1(g.shTop), shBottom: r1(g.shBottom), mainBottom: r1(g.mainBottom) };
  o.inside = o.above > 0 && o.below !== null && o.below > 0;
  o.missPaint = r1(o.above - o.below); o.missRoom = r1(o.roomA - o.roomB);
  return o;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const browser = await chromium.launch();
  const rows = [];
  for (const route of routes) for (const h of heights) {
    const o = await one(browser, route, W, h); rows.push(o);
    if (!o.wash) { console.log(o.win, route, 'NOT WASHED'); continue; }
    console.log([o.win, route, `${o.stand} grow ${o.grow} slack ${o.slack} free ${o.free} top ${o.rootTop}`, o.inside ? 'inside' : 'not-inside',
      `paint ${o.above}/${o.below} (${o.missPaint})`, `room ${o.roomA}/${o.roomB} (${o.missRoom})`, `lines ${o.lines}`,
      `box ${o.boxClrA}/${o.boxClrB}`, `rend ${o.rendClrA}/${o.rendClrB}`, `last ${o.lastEl}`].join(' | '));
  }
  await browser.close();
  if (A_.json) writeFileSync(A_.json, JSON.stringify(rows, null, 1));
}
