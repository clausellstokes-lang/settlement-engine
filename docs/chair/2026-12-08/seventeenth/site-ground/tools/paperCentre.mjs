// paperCentre.mjs: WHERE THE PAPER AND ITS PAGE STAND AGAINST THEIR CENTRE LINES (SITE-GROUND 11, unit 1; the owner,
// 2026-12-09: "make sure that the paper and text where ever appropriate and possible is centered in the middle of the
// graphic height and length wise"). Extends paperSize.mjs (its measure is read beside these figures).
//
// For each route at each viewport, on a served build, in document pixels:
// ACROSS  win    the window's centre line (its client width / 2);
//         col    the content column's centre line: the middle of the union of every visible thing inside <main> that
//                carries its own text or is a control, an image or a drawing (paperSize's "things");
//         box    the paper's box's centre line (main::before as laid out);
//         shape  THE VISIBLE SHAPE'S centre line: the paper rendered alone, black on white (the painting, the veil and
//                the content taken away IN THE PAGE ONLY, a scratch variant; the header, the footer and every fixed
//                layer hidden), its alpha read from the picture; on each row of the opaque core's middle half, the
//                leftmost and rightmost pixel of alpha >= 0.5; the centre is the mean of their midpoints.
// DOWN    hdr    the header's foot (main's top: the header strip stands above it);
//         head   the paper's head AS SEEN: the first row under the header's foot whose alpha >= 0.5 on the shape's
//                centre line (the band under the header strip is not seen);
//         first  the first line's top (the highest such thing);  last  the last thing's foot;
//         foot   the paper's foot as seen (the last row of alpha >= 0.5 on the centre line);
//         ftr    the footer's top;  short  main stands on its floor with room to spare: main's height exceeds its
//                in-flow content's by more than 1 px (the content shorter than the room between header and footer).
// Then: above = head - hdr (painting shown above the paper's head), below = ftr - foot; roomA = first - head,
// roomB = foot - last (the paper's own room above the first line and under the last); offC = col - shape,
// offS = shape - win, offB = box - win.
// No page is changed but the in-page scratch variant for the alpha; nothing is clicked.
//
// node paperCentre.mjs --base <url> --routes /terms,/signin [--views 1440x900,1440x1400,800x900,390x844] [--json <f>]
//   [--css <file>]  (a scratch variant of the ground injected in the page only, before the measure)
import { writeFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium, args } from './lib/open.mjs';
const require = createRequire(import.meta.url);
const sharp = require('sharp');

const a = args(process.argv.slice(2), { views: '1440x900,1440x1400,800x900,390x844' });

function readGeometry() {
  window.scrollTo(0, 0);
  const main = document.querySelector('main#main-content');
  const mr = main.getBoundingClientRect();
  const CONTROL = /^(INPUT|BUTTON|SELECT|TEXTAREA|IMG|SVG|CANVAS|VIDEO|A)$/i;
  let first = Infinity; let last = -Infinity; let L = Infinity; let R = -Infinity; let firstName = ''; let lastName = '';
  const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : '');
  for (const e of main.querySelectorAll('*')) {
    if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue;
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own && !CONTROL.test(e.tagName)) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility !== 'visible' || cs.display === 'none' || +cs.opacity === 0 || cs.position === 'fixed') continue;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (r.top < first) { first = r.top; firstName = name(e); }
    if (r.bottom > last) { last = r.bottom; lastName = name(e); }
    L = Math.min(L, r.left); R = Math.max(R, r.right);
  }
  // main's in-flow content: from main's top to the foot of its last in-flow child's margin box
  let flow = 0;
  for (const c of main.children) {
    const cs = getComputedStyle(c);
    if (cs.position === 'fixed' || cs.position === 'absolute' || cs.display === 'none') continue;
    flow = Math.max(flow, c.getBoundingClientRect().bottom + (parseFloat(cs.marginBottom) || 0) - mr.top);
  }
  const pc = getComputedStyle(main, '::before');
  const px = (k) => parseFloat(pc[k]) || 0;
  const box = pc.position === 'absolute' ? { left: mr.left + px('left'), width: px('width'), top: mr.top + px('top'), bottom: mr.bottom - px('bottom') } : null;
  const footers = [...document.querySelectorAll('footer')].filter((f) => !main.contains(f));
  const ftr = footers.length ? footers[footers.length - 1].getBoundingClientRect().top : null;
  return { win: document.documentElement.clientWidth / 2, hdr: mr.top, mainH: mr.height, flow, first, last, firstName, lastName,
    col: (L + R) / 2, colW: R - L, box, ftr, docH: document.documentElement.scrollHeight };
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

export async function measure(browser, base, route, w, h) {
  const phone = w < 600;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'en-GB', isMobile: phone, hasTouch: phone });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none */ }
  await p.evaluate(async () => { await document.fonts.ready; });
  // --css <file>: a scratch variant of the ground, in the page only (unit 2a's candidates)
  if (a.css) { await p.addStyleTag({ content: readFileSync(a.css, 'utf8') }); }
  await p.waitForTimeout(400);
  const g = await p.evaluate(readGeometry);
  await p.evaluate(scratchAlpha);
  await p.waitForTimeout(200);
  const png = await p.screenshot({ fullPage: true });
  await ctx.close();
  const { data, info } = await sharp(png).greyscale().raw().toBuffer({ resolveWithObject: true });
  const W = info.width; const H = info.height; const A = (x, y) => 1 - data[y * W + x] / 255;
  const r = (v) => (v === null || v === undefined || !Number.isFinite(v) ? null : Math.round(v * 10) / 10);
  const out = { route, view: `${w}x${h}`, ...g };
  if (!g.box) return out;
  // the centre column for DOWN: the box's own centre at first, then the shape's
  let cx = Math.round(g.box.left + g.box.width / 2);
  const down = (x) => { let hd = null; let ft = null; for (let y = Math.max(0, Math.ceil(g.hdr)); y < H; y++) { if (A(x, y) >= 0.5) { if (hd === null) hd = y; ft = y + 1; } } return [hd, ft]; };
  let [head, foot] = down(cx);
  const mids = [];
  if (head !== null) {
    const y0 = Math.round(head + (foot - head) / 4); const y1 = Math.round(foot - (foot - head) / 4);
    for (let y = y0; y <= y1; y += 2) {
      let l = -1; let rr = -1;
      for (let x = 0; x < W; x++) if (A(x, y) >= 0.5) { if (l < 0) l = x; rr = x + 1; }
      if (l >= 0) mids.push((l + rr) / 2);
    }
  }
  const shape = mids.length ? mids.reduce((s, v) => s + v, 0) / mids.length : null;
  if (shape !== null) { cx = Math.round(shape); [head, foot] = down(cx); }
  Object.assign(out, { boxC: r(g.box.left + g.box.width / 2), shape: r(shape), head, foot,
    short: g.mainH - g.flow > 1 });
  out.above = r(head - g.hdr); out.below = g.ftr === null ? null : r(g.ftr - foot);
  out.roomA = r(g.first - head); out.roomB = r(foot - g.last);
  out.offC = r(g.col - shape); out.offS = r(shape - g.win); out.offB = r(out.boxC - g.win);
  for (const k of ['win', 'hdr', 'first', 'last', 'col', 'colW', 'ftr', 'mainH', 'flow']) out[k] = r(out[k]);
  delete out.box;
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const browser = await chromium.launch();
  const rows = [];
  for (const v of String(a.views).split(',')) {
    const [w, h] = v.split('x').map(Number);
    for (const route of String(a.routes).split(',')) {
      const o = await measure(browser, a.base, route, w, h);
      rows.push(o);
      const off = [];
      if (o.shape !== null && o.shape !== undefined) {
        if (Math.abs(o.offC) > 2) off.push(`col ${o.offC > 0 ? '+' : ''}${o.offC} of shape`);
        if (Math.abs(o.offS) > 2) off.push(`shape ${o.offS > 0 ? '+' : ''}${o.offS} of win`);
        if (Math.abs(o.offB) > 2) off.push(`box ${o.offB > 0 ? '+' : ''}${o.offB} of win`);
        if (o.short && Math.abs(o.above - o.below) > 2) off.push(`above ${o.above} / below ${o.below}`);
        if (o.short && Math.abs(o.roomA - o.roomB) > 2) off.push(`roomA ${o.roomA} / roomB ${o.roomB}`);
      }
      console.log([o.view, route, `win ${o.win} col ${o.col} (w ${o.colW}) box ${o.boxC} shape ${o.shape}`,
        `hdr ${o.hdr} head ${o.head} first ${o.first} last ${o.last} foot ${o.foot} ftr ${o.ftr} ${o.short ? 'SHORT' : 'long'}`,
        `above ${o.above} below ${o.below} roomA ${o.roomA} roomB ${o.roomB}`, off.length ? 'OFF: ' + off.join('; ') : 'on its lines'].join(' | '));
    }
  }
  if (a.json) writeFileSync(a.json, JSON.stringify(rows, null, 1));
  await browser.close();
}
