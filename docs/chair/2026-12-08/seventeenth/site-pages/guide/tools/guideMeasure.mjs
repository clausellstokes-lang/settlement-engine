#!/usr/bin/env node
// guideMeasure.mjs: part 0 (a) and (c) of SITE-PAGE GUIDE, measured on a served local build (base or tip).
//
//   node docs/chair/2026-12-08/seventeenth/site-pages/guide/tools/guideMeasure.mjs \
//     --base http://localhost:4181 --route /about/guide --width 1440 [--json out.json]
//
// Prints one JSON object:
//  words     main's printed words (innerText; the study's word) and the sha256 (16) of its whitespace-collapsed text;
//  headings  every h1..h4 in main, in order, with its level, text, id (own or its section's) and computed size;
//  screens   the document's height over the viewport's;
//  body      every p / li / td / dd in main with printed text: the count at each computed font size (px);
//  lines     characters to a rendered line for each body block of three lines or more (one Range per character,
//            grouped by line top): the median and the largest of chars/lines, and how many blocks;
//  signs     inside main: left stripes (a left border of 2 px or more not matched on the right), gradients
//            (background-image with a gradient), rounded corners (any radius > 0), shadows (box-shadow not none),
//            tinted boxes (an element with its own opaque-ish background colour and printed text inside);
//  ids       every element id inside main, and every same-page link (#...) with whether its target exists;
//  text      the whitespace-collapsed printed text of main (with --text <file>, written there).
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { chromium, openPage, args } from '../../../site-ground/tools/lib/open.mjs';

const a = args(process.argv.slice(2), { base: 'http://localhost:4181', route: '/about/guide', width: 1440 });
const browser = await chromium.launch();
const { p, outside } = await openPage(browser, { ...a, dsf: 1 });
const r = await p.evaluate(() => {
  const m = document.querySelector('main#main-content');
  const raw = m.innerText || '';
  const t = raw.replace(/\s+/g, ' ').trim();
  const words = (raw.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
  const vis = (el) => { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0; };
  const headings = [...m.querySelectorAll('h1,h2,h3,h4')].filter(vis).map((h) => ({
    l: +h.tagName[1], text: h.innerText.replace(/\s+/g, ' ').trim(), id: h.id || h.closest('[id]')?.id || null,
    px: parseFloat(getComputedStyle(h).fontSize),
  }));
  const blocks = [...m.querySelectorAll('p, li, td, dd')].filter((el) => vis(el) && el.innerText.trim());
  const sizes = {};
  for (const el of blocks) { const k = getComputedStyle(el).fontSize; sizes[k] = (sizes[k] || 0) + 1; }
  const per = [];
  for (const el of blocks) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const tops = new Map(); let n;
    while ((n = walker.nextNode())) {
      for (let i = 0; i < n.length; i++) {
        if (/\s/.test(n.data[i])) continue;
        const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1);
        const b = rg.getClientRects()[0]; if (!b) continue;
        const k = Math.round(b.top + window.scrollY);
        let hit = null; for (const t of tops.keys()) if (Math.abs(t - k) <= 3) { hit = t; break; }
        tops.set(hit ?? k, (tops.get(hit ?? k) || 0) + 1);
      }
    }
    const lines = tops.size; if (lines < 3) continue;
    const chars = el.innerText.replace(/\s+/g, ' ').trim().length;
    per.push(+(chars / lines).toFixed(1));
  }
  per.sort((x, y) => x - y);
  const med = per.length ? per[Math.floor(per.length / 2)] : null;
  const signs = { stripes: 0, gradients: 0, corners: 0, shadows: 0, tinted: 0 };
  for (const el of m.querySelectorAll('*')) {
    if (!vis(el)) continue;
    const s = getComputedStyle(el);
    const lw = parseFloat(s.borderLeftWidth), rw = parseFloat(s.borderRightWidth);
    if (s.borderLeftStyle !== 'none' && lw >= 2 && lw > rw) signs.stripes++;
    if (/gradient/.test(s.backgroundImage)) signs.gradients++;
    if (['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'].some((k) => parseFloat(s[k]) > 0)) signs.corners++;
    if (s.boxShadow && s.boxShadow !== 'none') signs.shadows++;
    const bg = s.backgroundColor.match(/[\d.]+/g);
    if (bg && (bg.length < 4 || +bg[3] > 0.02) && el.innerText && el.innerText.trim() && !/^(BUTTON|A|INPUT|IMG)$/.test(el.tagName)) signs.tinted++;
  }
  const ids = [...m.querySelectorAll('[id]')].map((e) => e.id);
  const links = [...document.querySelectorAll('a[href^="#"]')].map((x) => ({ href: x.getAttribute('href'), resolves: !!document.getElementById(x.getAttribute('href').slice(1)) }));
  return { words, t, headings, sizes, lines: { blocks: per.length, median: med, max: per.at(-1) ?? null }, signs, ids, links,
    screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(2) };
});
const out = { route: a.route, width: +a.width, words: r.words, textSha: createHash('sha256').update(r.t).digest('hex').slice(0, 16),
  screens: r.screens, bodySizes: r.sizes, lines: r.lines, signs: r.signs, headings: r.headings, ids: r.ids, links: r.links, outside: outside.length };
if (a.text) writeFileSync(a.text, r.t + '\n');
const s = JSON.stringify(out, null, 1);
if (a.json) writeFileSync(a.json, s);
console.log(s);
await browser.close();
