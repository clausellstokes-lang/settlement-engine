#!/usr/bin/env node
// pageMeasure.mjs: PART 0 (a) AND (c) OF A SITE-PAGE LANE, ONE PAGE AT ONE WIDTH (SITE-PAGE ABOUT, 2026-12-08).
//
//   node docs/chair/2026-12-08/seventeenth/site-pages/about/tools/pageMeasure.mjs \
//        --base http://localhost:4181 --route /about/what-this-is --width 1440 [--json out.json]
//
// Inside main#main-content: the printed words (innerText, whitespace split); the headings in order; the screens
// (document height / viewport height); the body text sizes (every <p> and <li> by computed size, counted); the
// line length of each paragraph of three lines or more (characters / lines; the median and the largest); the
// signs (an element with a left border of 2 px or more that is wider than its other borders: a LEFT STRIPE; a
// background-image with a gradient; any rounded corner; any box-shadow; a background colour that is not
// transparent: a TINTED BOX, buttons and the status chips counted apart as CONTROLS); every id. Elements inside
// an <svg> are not read (a diagram is a drawing). Launches the installed Chromium by path (../../site-ground/tools/lib).
import { writeFileSync } from 'node:fs';
import { chromium, openPage, args } from '../../../site-ground/tools/lib/open.mjs';

const a = args(process.argv.slice(2), { base: 'http://localhost:4181', route: '/about/what-this-is', width: 1440 });
const browser = await chromium.launch();
const { ctx, p, outside } = await openPage(browser, { base: a.base, route: a.route, width: a.width });
const out = await p.evaluate(() => {
  const main = document.querySelector('main#main-content');
  const text = main.innerText;
  const words = text.split(/\s+/).filter(Boolean).length;
  const headings = [...main.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => `${h.tagName.toLowerCase()} ${h.innerText.trim()}`);
  const screens = +(document.scrollingElement.scrollHeight / innerHeight).toFixed(2);
  const sizes = {};
  for (const e of main.querySelectorAll('p,li')) { if (!e.innerText.trim()) continue; const s = getComputedStyle(e).fontSize; sizes[s] = (sizes[s] || 0) + 1; }
  const lens = [];
  for (const e of main.querySelectorAll('p')) {
    const t = e.innerText.trim(); if (!t) continue;
    const r = document.createRange(); r.selectNodeContents(e);
    const tops = new Set([...r.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.bottom)));
    const lines = tops.size; if (lines >= 3) lens.push(+(t.length / lines).toFixed(1));
  }
  lens.sort((x, y) => x - y);
  const median = lens.length ? lens[Math.floor((lens.length - 1) / 2)] : null;
  const signs = { leftStripes: 0, gradients: 0, roundedCorners: 0, shadows: 0, tintedBoxes: 0, controlsTinted: 0 };
  const where = { leftStripes: [], gradients: [], roundedCorners: [], shadows: [], tintedBoxes: [] };
  const label = (e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}: ${(e.innerText || '').trim().slice(0, 40).replace(/\s+/g, ' ')}`;
  for (const e of main.querySelectorAll('*')) {
    if (e.closest('svg')) continue;
    const s = getComputedStyle(e);
    const control = e.closest('button,[role="button"],a,input,select');
    const bl = parseFloat(s.borderLeftWidth) || 0;
    if (s.borderLeftStyle !== 'none' && bl >= 2 && bl > (parseFloat(s.borderTopWidth) || 0) && bl > (parseFloat(s.borderRightWidth) || 0)) { signs.leftStripes++; where.leftStripes.push(label(e)); }
    if (/gradient/.test(s.backgroundImage)) { signs.gradients++; where.gradients.push(label(e)); }
    if (['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'].some((k) => parseFloat(s[k]) > 0)) { signs.roundedCorners++; where.roundedCorners.push(label(e)); }
    if (s.boxShadow && s.boxShadow !== 'none') { signs.shadows++; where.shadows.push(label(e)); }
    const bg = s.backgroundColor; const m = bg.match(/rgba?\(([^)]+)\)/); const alpha = m ? (m[1].split(',')[3] === undefined ? 1 : +m[1].split(',')[3]) : 0;
    if (alpha > 0) { if (control) signs.controlsTinted++; else { signs.tintedBoxes++; where.tintedBoxes.push(label(e)); } }
  }
  const ids = [...main.querySelectorAll('[id]')].filter((e) => !e.closest('svg')).map((e) => `${e.tagName.toLowerCase()}#${e.id}`);
  return { words, headings, screens, sizes, lineLength: { paragraphs: lens.length, median, largest: lens.at(-1) ?? null, all: lens }, signs, where, ids, text };
});
out.route = a.route; out.width = +a.width; out.outsideRequests = outside.length;
if (a.json) writeFileSync(a.json, JSON.stringify(out, null, 2));
const { text, where, ...brief } = out;
console.log(JSON.stringify(brief));
await ctx.close(); await browser.close();
