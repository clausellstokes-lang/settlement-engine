#!/usr/bin/env node
// heldMeasures.mjs (SITE-PAGE FOUNDERS 3): pageMeasures.mjs beside this file, unchanged but for how the page is opened:
// on a CONFIGURED build (the proof tool's, its Supabase at the mock host), the call list_founder_chairs_public is
// answered by the tests' three-chair fixture (as hallPictures.mjs: I Ada, IV Brannoc a Developer, IX unnamed), so the
// Hall's HELD state is measured (the roll's rows), and the measure waits for the counter line before it reads.
//
//   node heldMeasures.mjs --base http://localhost:4183 --route /founders --width 1440 [--json out.json]
//
// pageMeasures.mjs: part 0's measures of ANY page (SITE-PAGE FOUNDERS), from the ground lane's legalMeasures.mjs
// (site-ground/tools/), whose measures it keeps (type, contrast of body text over what lies under it, screens, words),
// with its body blocks chosen by selector instead of "p and li inside a section", and three measures added:
//
//   node pageMeasures.mjs --base http://localhost:4181 --route /first-hundred --width 1440 [--body "<selector>"] [--json out.json]
//
//  body     default: every element in main whose own text nodes carry a letter (each text-bearing block, leaf or not);
//  paras    for each `p` in main of three rendered lines or more, its characters divided by its lines: median, largest;
//  sizes    each distinct computed font size of main's text-bearing blocks, with its count;
//  signs    in main: left stripes (a left border of 2 px or more with no right border), gradients (a background-image
//           with "gradient"), rounded corners (any border radius over 0), shadows (box-shadow not none), tinted boxes
//           (a background colour not transparent), each a count of elements, the shared Button's subtree set aside.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { chromium, args } from '../../../site-ground/tools/lib/open.mjs';

const a = args(process.argv.slice(2), { base: 'http://localhost:4181', route: '/terms', width: 1440 });
const BODY = a.body || 'main#main-content :is(p, li, div, span, h1, h2, h3, strong, em, a, button, label, dt, dd)';
const browser = await chromium.launch();
const HELD = [
  { chair_number: 1, display_name: 'Ada', seated_at: '2026-03-01T00:00:00Z', bio: 'Mapped the first river delta.' },
  { chair_number: 4, display_name: 'Brannoc', role: 'developer', seated_at: '2026-04-01T00:00:00Z', bio: 'Keeps small towns and long winters.' },
  { chair_number: 9, seated_at: '2026-05-01T00:00:00Z' },
];
async function openHeld(browser, { base, route, width, dsf = 1 }) {
  const phone = +width < 600;
  const ctx = await browser.newContext({ viewport: { width: +width, height: phone ? 844 : 900 }, deviceScaleFactor: +dsf, locale: 'en-GB', isMobile: phone, hasTouch: phone });
  const p = await ctx.newPage(); const outside = [];
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => (/\/rest\/v1\/rpc\/list_founder_chairs_public/.test(r.request().url())
    ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(HELD) }) : (outside.push(r.request().url()), r.abort())));
  await p.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none shown */ }
  await p.waitForFunction(() => [...document.querySelectorAll('[aria-live="polite"]')].some((e) => /chairs held$/.test(e.textContent.trim())), null, { timeout: 15000 });
  await p.evaluate(async () => { for (const f of ['16px Lora', 'bold 16px Lora', 'italic 16px Lora', '16px Nunito', 'bold 16px Nunito', '800 16px Nunito']) { try { await document.fonts.load(f); } catch { /* absent */ } } await document.fonts.ready; });
  await p.waitForTimeout(1500);
  return { ctx, p, outside };
}
const { ctx, p, outside } = await openHeld(browser, { ...a, dsf: 1 });
const r = { route: a.route, width: +a.width };

const txt = await p.evaluate(() => { const m = document.querySelector('main#main-content'); const t = (m.innerText || '').replace(/\s+/g, ' ').trim(); return { t, words: (m.innerText.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length }; });
r.words = txt.words; r.textSha = createHash('sha256').update(txt.t).digest('hex').slice(0, 16);

const cdp = await ctx.newCDPSession(p); await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
const doc = await cdp.send('DOM.getDocument', { depth: 0 });
r.type = {};
for (const [k, sel] of [['body', 'main#main-content p'], ['h2', 'main#main-content h2'], ['h1', 'main#main-content h1'], ['note', 'main#main-content [role=note]']]) {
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


r.paras = await p.evaluate(() => {
  const per = [];
  for (const el of document.querySelectorAll('main#main-content p')) {
    const tops = new Set(); let chars = 0; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) for (let i = 0; i < n.nodeValue.length; i++) {
      const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1); const q = rg.getClientRects()[0];
      if (!q || q.width === 0) continue; chars++; tops.add(Math.round((q.top + q.bottom) / 2 / 4));
    }
    if (tops.size >= 3) per.push(+(chars / tops.size).toFixed(1));
  }
  const s = per.slice().sort((x, y) => x - y);
  return { count: s.length, median: s.length ? s[Math.floor(s.length / 2)] : 0, largest: s.length ? s[s.length - 1] : 0, each: per };
});
r.sizes = await p.evaluate(() => { const m = {}; for (const el of document.querySelectorAll('main#main-content *')) {
  if (![...el.childNodes].some((n) => n.nodeType === 3 && /[A-Za-z0-9]/.test(n.nodeValue))) continue;
  const k = getComputedStyle(el).fontSize; m[k] = (m[k] || 0) + 1; } return m; });
r.signs = await p.evaluate(() => { const c = { stripes: 0, gradients: 0, corners: 0, shadows: 0, tinted: 0 };
  for (const el of document.querySelectorAll('main#main-content *')) { if (el.closest('.sf-btn')) continue; const s = getComputedStyle(el);
    if (parseFloat(s.borderLeftWidth) >= 2 && s.borderLeftStyle !== 'none' && !(parseFloat(s.borderRightWidth) > 0 && s.borderRightStyle !== 'none')) c.stripes++;
    if (/gradient/.test(s.backgroundImage)) c.gradients++;
    if (['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'].some((k) => parseFloat(s[k]) > 0)) c.corners++;
    if (s.boxShadow && s.boxShadow !== 'none') c.shadows++;
    if (!/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor)) c.tinted++; }
  return c; });

const vh = await p.evaluate(() => innerHeight);
r.screens = +(await p.evaluate(() => document.documentElement.scrollHeight) / vh).toFixed(1);

// contrast
const lineBoxes = await p.evaluate((sel) => { const out = []; for (const el of document.querySelectorAll(sel)) { if (![...el.childNodes].some((n) => n.nodeType === 3 && /[A-Za-z0-9]/.test(n.nodeValue))) continue; const c = getComputedStyle(el).color.match(/[\d.]+/g).slice(0, 3).map(Number);
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { if (n.parentElement !== el) continue; const rg = document.createRange(); rg.selectNodeContents(n);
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
