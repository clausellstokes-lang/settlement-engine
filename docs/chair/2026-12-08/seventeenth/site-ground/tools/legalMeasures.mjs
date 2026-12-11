#!/usr/bin/env node
// legalMeasures.mjs: part 3's measures of a legal page, base beside tip, as the sixteenth chair's Terms sample measured
// them (samples/terms/work/run.cjs; terms/MEASURES.md). SITE-GROUND 2.
//
//   node legalMeasures.mjs --base http://localhost:4181 --route /terms --width 1440 [--json out.json]
//
// Body blocks are every `p` and `li` inside a `section` of main. Prints one JSON line:
//  type     the first body paragraph's computed size, leading (line-height / size), colour and family, and the face
//           Chromium actually drew it in (CDP CSS.getPlatformFontsForNode); the same for the first h2 and the h1;
//  lines    characters to a rendered line: one Range per character, grouped by line box, each block's last line left
//           out; the median, and how many full lines;
//  contrast the text made transparent, each screen photographed while scrolling by 0.6 of a viewport, every third
//           pixel inside each body line box read against the text's own colour (WCAG ratio); boxes under the header,
//           the footer or anything fixed or sticky outside main (24 px round) are skipped; minimum and 1st percentile;
//  screens  the document's height over the viewport's;
//  words    main's printed words (innerText, the study's word), and the sha256 of its whitespace-collapsed innerText.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { chromium, openPage, args } from './lib/open.mjs';

const a = args(process.argv.slice(2), { base: 'http://localhost:4181', route: '/terms', width: 1440 });
const BODY = 'main#main-content section p, main#main-content section li';
const browser = await chromium.launch();
const { ctx, p, outside } = await openPage(browser, { ...a, dsf: 1 });
const r = { route: a.route, width: +a.width };

const txt = await p.evaluate(() => { const m = document.querySelector('main#main-content'); const t = (m.innerText || '').replace(/\s+/g, ' ').trim(); return { t, words: (m.innerText.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length }; });
r.words = txt.words; r.textSha = createHash('sha256').update(txt.t).digest('hex').slice(0, 16);

const cdp = await ctx.newCDPSession(p); await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
const doc = await cdp.send('DOM.getDocument', { depth: 0 });
r.type = {};
for (const [k, sel] of [['body', 'main#main-content section p'], ['h2', 'main#main-content section h2'], ['h1', 'main#main-content h1'], ['note', 'main#main-content [role=note]']]) {
  const s = await p.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const c = getComputedStyle(e); return { size: parseFloat(c.fontSize), lead: +(parseFloat(c.lineHeight) / parseFloat(c.fontSize)).toFixed(2), colour: c.color, weight: c.fontWeight }; }, sel);
  const q = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: sel });
  const f = q.nodeId ? await cdp.send('CSS.getPlatformFontsForNode', { nodeId: q.nodeId }) : { fonts: [] };
  r.type[k] = s && { ...s, face: f.fonts.sort((x, y) => y.glyphCount - x.glyphCount).map((x) => x.postScriptName || x.familyName)[0] };
}

r.lines = await p.evaluate((sel) => {
  const per = [];
  for (const el of document.querySelectorAll(sel)) {
    const tops = new Map(); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) for (let i = 0; i < n.nodeValue.length; i++) {
      const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1); const q = rg.getClientRects()[0];
      if (!q || q.width === 0) continue; const k = Math.round((q.top + q.bottom) / 2 / 4); tops.set(k, (tops.get(k) || 0) + 1);
    }
    const lines = Array.from(tops.entries()).sort((x, y) => x[0] - y[0]).map((x) => x[1]); if (lines.length > 1) per.push(...lines.slice(0, -1));
  }
  const s = per.slice().sort((x, y) => x - y); return { median: s.length ? s[Math.floor(s.length / 2)] : 0, fullLines: per.length };
}, BODY);

const vh = await p.evaluate(() => innerHeight);
r.screens = +(await p.evaluate(() => document.documentElement.scrollHeight) / vh).toFixed(1);

// contrast
const lineBoxes = await p.evaluate((sel) => { const out = []; for (const el of document.querySelectorAll(sel)) { const c = getComputedStyle(el).color.match(/[\d.]+/g).slice(0, 3).map(Number);
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const rg = document.createRange(); rg.selectNodeContents(n);
    for (const q of rg.getClientRects()) if (q.width && q.height) out.push([q.left, q.top + scrollY, q.width, q.height, c]); } } return out; }, BODY);
await p.addStyleTag({ content: 'main#main-content *, main#main-content *::marker { color: transparent !important; text-decoration-color: transparent !important; -webkit-text-fill-color: transparent !important; }' });
await p.waitForTimeout(200);
const H = await p.evaluate(() => document.documentElement.scrollHeight);
const blank = await ctx.newPage(); const ratios = []; const done = new Set();
for (let y = 0; ; y += Math.round(vh * 0.6)) {
  const sy = await p.evaluate((yy) => { window.scrollTo(0, yy); return scrollY; }, y); await p.waitForTimeout(200);
  const bl = await p.evaluate(() => { const out = []; for (const e of document.querySelectorAll('body *')) { if (e.closest('main#main-content')) continue; const s = getComputedStyle(e);
    if (s.position === 'fixed' || s.position === 'sticky' || e.tagName === 'HEADER' || e.tagName === 'FOOTER') { const q = e.getBoundingClientRect(); if (q.width && q.height && q.bottom > 0 && q.top < innerHeight) out.push([q.x - 24, q.y - 24, q.width + 48, q.height + 48]); } } return out; });
  const inter = (u, v) => u[0] < v[0] + v[2] && v[0] < u[0] + u[2] && u[1] < v[1] + v[3] && v[1] < u[1] + u[3];
  const jobs = [];
  lineBoxes.forEach(([x, by, w, h, c], i) => { if (done.has(i)) return; const v = [x, by - sy, w, h]; if (v[1] < 0 || v[1] + h > vh) return; if (bl.some((b) => inter(v, b))) return; done.add(i); jobs.push([...v, c]); });
  if (jobs.length) {
    const png = (await p.screenshot()).toString('base64');
    ratios.push(...await blank.evaluate(async ({ png, jobs }) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, cv.width, cv.height).data;
      const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      const L = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
      const out = [];
      for (const [x0, y0, w, h, c] of jobs) { const lt = L(c); let k = 0;
        for (let y = Math.max(0, Math.floor(y0)); y < Math.min(cv.height, Math.ceil(y0 + h)); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(cv.width, Math.ceil(x0 + w)); x++) {
          if (k++ % 3) continue; const i = (y * cv.width + x) * 4; const lb = L([d[i], d[i + 1], d[i + 2]]);
          out.push((Math.max(lt, lb) + 0.05) / (Math.min(lt, lb) + 0.05)); } }
      return out;
    }, { png, jobs }));
  }
  if (sy + vh >= H - 1) break;
}
ratios.sort((x, y) => x - y);
r.contrast = { min: +ratios[0].toFixed(2), p1: +ratios[Math.floor(ratios.length / 100)].toFixed(2), boxes: done.size, of: lineBoxes.length };
r.requestsOffLocalhost = outside.length;
await browser.close();
if (a.json) writeFileSync(String(a.json), JSON.stringify(r, null, 1));
console.log(JSON.stringify(r));
