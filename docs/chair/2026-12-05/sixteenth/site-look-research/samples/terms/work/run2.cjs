// run.cjs: OLD and NEW Terms, measured and captured. usage: node run.cjs [measure|capture|all]
// Loading and settling copy house/scripts/cap.cjs (route block, settle()). Counters used as they are:
// site-look/tools/tells.cjs (pageFn, version 2) and site-look/tools/anatomy.cjs (pageFn2).
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pageFn, GROUPS } = require('/home/user/wt/site-look/tools/tells.cjs');
const { pageFn2 } = require('/home/user/wt/site-look/tools/anatomy.cjs');
const OUT = path.resolve(__dirname, '..');
const W = path.join(OUT, 'work');
const BASE = 'http://localhost:4180';
const CSS = fs.readFileSync(path.join(OUT, 'terms-new.css'), 'utf8');
const SHEET = fs.readFileSync(path.join(OUT, 'terms-sheet.css'), 'utf8');
const PAD = fs.readFileSync(path.join(OUT, 'work', 'plain16-390-pad.css'), 'utf8');
const VARIANTS = [
  { key: 'sheet-1440', w: 1440, css: [SHEET] },
  { key: 'sheet-390', w: 390, css: [SHEET] },
  { key: 'plain16-390', w: 390, css: [CSS, PAD] },
];
const ROOT = 'main#main-content > div';
const BODY_SEL = 'main#main-content > div > section p, main#main-content > div > section li';

async function settle(p, ms = 2500) {
  await p.waitForTimeout(400);
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch (_) {}
  await p.waitForTimeout(ms);
}
async function open(b, v, dsf) {
  const ctx = await b.newContext({ viewport: { width: v.w, height: v.w < 600 ? 844 : 900 }, deviceScaleFactor: dsf, locale: 'en-GB', isMobile: v.w < 600, hasTouch: v.w < 600 });
  const p = await ctx.newPage();
  const outside = [];
  await p.route(/^https?:\/\/(?!localhost)/, (r) => { outside.push(r.request().url()); return r.abort(); });
  await p.goto(BASE + '/terms', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await settle(p);
  if (v.css) { for (const c of v.css) await p.addStyleTag({ content: c }); }
  await p.evaluate(async () => { try { await document.fonts.load('16px Lora'); await document.fonts.load('bold 16px Lora'); await document.fonts.load('italic 16px Lora'); } catch (_) {} await document.fonts.ready; });
  await p.waitForTimeout(600);
  return { ctx, p, outside };
}
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

async function measure(b, v) {
  const { ctx, p, outside } = await open(b, v, 1);
  const r = { key: v.key, w: v.w };
  // --- text proof
  const txt = await p.evaluate((sel) => {
    const root = document.querySelector(sel);
    const inner = (root.innerText || '').replace(/\s+/g, ' ').trim();
    const nodes = []; const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) nodes.push(n.nodeValue);
    const words = (root.innerText.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
    return { inner, nodes, words };
  }, ROOT);
  fs.writeFileSync(path.join(W, `text-${v.key}.txt`), txt.inner + '\n');
  fs.writeFileSync(path.join(W, `nodes-${v.key}.json`), JSON.stringify(txt.nodes, null, 0) + '\n');
  r.innerSha = sha(txt.inner + '\n'); r.nodesSha = sha(JSON.stringify(txt.nodes, null, 0) + '\n'); r.nodeCount = txt.nodes.length; r.rootWords = txt.words;
  // --- counters, unchanged
  const t = await p.evaluate(pageFn, v.w);
  const a = await p.evaluate(pageFn2, v.w);
  fs.writeFileSync(path.join(W, `tells-${v.key}.json`), JSON.stringify(t));
  fs.writeFileSync(path.join(W, `anatomy-${v.key}.json`), JSON.stringify(a));
  const val = (f) => { const [g, k] = f.split('.'); return +(t[g][k] || 0); };
  const kinds = GROUPS.tell.map((f) => [f, val(f)]).filter(([, x]) => x > 0).sort((x, y) => y[1] - x[1]);
  r.signs = kinds.reduce((s, [, x]) => s + x, 0); r.signKinds = kinds;
  r.pageWords = t.w.words; r.headings = t.w.headings; r.anatomyWords = a.language.words;
  r.anatomyMeasure = a.type.measure; r.anatomyBody = a.type.body; r.firstScreenMedia = a.images.firstScreenMediaShare; r.screens = a.layout.screens;
  r.gradientSamples = t.examples.gradients;
  // --- body type, as computed on the first body paragraph
  r.type = await p.evaluate((sel) => {
    const el = document.querySelector(sel); const s = getComputedStyle(el);
    return { size: parseFloat(s.fontSize), lh: +(parseFloat(s.lineHeight) / parseFloat(s.fontSize)).toFixed(2), family: s.fontFamily, color: s.color,
      loraCheck: document.fonts.check('16px Lora'), loraFaces: Array.from(document.fonts).filter((f) => /Lora/.test(f.family)).map((f) => f.weight + ' ' + f.style + ' ' + f.status),
      sideScroll: { scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth } };
  }, 'main#main-content > div > section p');
  // --- the face actually rendered (Chromium's own record, via CDP)
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const doc = await cdp.send('DOM.getDocument', { depth: 0 });
  const faces = {};
  for (const [name, sel] of [['bodyP', 'main#main-content > div > section p'], ['h2', 'main#main-content > div > section h2'], ['h1', 'main#main-content h1'], ['note', 'main#main-content [role=note]']]) {
    const q = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: sel });
    const f = await cdp.send('CSS.getPlatformFontsForNode', { nodeId: q.nodeId });
    faces[name] = f.fonts.map((x) => x.familyName + (x.postScriptName ? ' (' + x.postScriptName + ')' : '') + ' x' + x.glyphCount);
  }
  r.faces = faces;
  // --- characters to a rendered line: one Range per character, grouped by line box; each block's last line left out
  r.lines = await p.evaluate((sel) => {
    const per = []; const all = [];
    for (const el of document.querySelectorAll(sel)) {
      const tops = new Map();
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
      while ((n = tw.nextNode())) {
        for (let i = 0; i < n.nodeValue.length; i++) {
          const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1);
          const rc = rg.getClientRects()[0]; if (!rc || rc.width === 0) continue;
          const key = Math.round((rc.top + rc.bottom) / 2 / 4);
          tops.set(key, (tops.get(key) || 0) + 1);
        }
      }
      const lines = Array.from(tops.entries()).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      all.push(...lines); if (lines.length > 1) per.push(...lines.slice(0, -1));
    }
    const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
    return { median: med(per), fullLines: per.length, min: Math.min(...per), max: Math.max(...per), medianAll: med(all), allLines: all.length };
  }, BODY_SEL);
  // --- contrast: hide the text, photograph each screen, read the pixels under every body line box
  const vh = v.w < 600 ? 844 : 900;
  const colours = await p.evaluate((sel) => Array.from(document.querySelectorAll(sel)).map((e) => getComputedStyle(e).color), BODY_SEL);
  await p.addStyleTag({ content: 'main#main-content > div:has(> [role="note"]) a, main#main-content > div:has(> [role="note"]) a:visited, main#main-content *, main#main-content *::marker { color: transparent !important; text-decoration-color: transparent !important; -webkit-text-fill-color: transparent !important; }' });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  const lows = []; const samples = []; // contrast per pixel, every line box
  const blank = await ctx.newPage();
  for (let y = 0; y < H; y += Math.round(vh * 0.6)) {
    await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250);
    const boxes = await p.evaluate((sel) => {
      const vh = innerHeight, vw = innerWidth;
      const block = [];
      for (const e of document.querySelectorAll('header, footer, nav, .sf-arrow-hang, button')) { const s = getComputedStyle(e); if (/fixed|sticky/.test(s.position) || e.closest('header,footer')) { const r = e.getBoundingClientRect(); if (r.width && r.height) block.push(r); } }
      // the floating scroll button and anything else pinned
      for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if (s.position === 'fixed') { const r = e.getBoundingClientRect(); if (r.width && r.height) block.push(r); } }
      const hit = (r) => block.some((b) => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top);
      const out = [];
      Array.from(document.querySelectorAll(sel)).forEach((el, idx) => {
        const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
        while ((n = tw.nextNode())) { const rg = document.createRange(); rg.selectNodeContents(n);
          for (const r of rg.getClientRects()) { if (r.width < 2 || r.top < 0 || r.bottom > vh || r.left < 0 || r.right > vw || hit(r)) continue; out.push([idx, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]); } }
      });
      return out;
    }, BODY_SEL);
    if (!boxes.length) continue;
    const png = (await p.screenshot()).toString('base64');
    const res = await blank.evaluate(async ({ png, boxes, colours }) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const lum = (r, gg, b) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
      const out = []; const low = [];
      for (const [idx, x, y, w, h] of boxes) { let bm = 99;
        const m = /(\d+), (\d+), (\d+)/.exec(colours[idx]); const tl = lum(+m[1], +m[2], +m[3]);
        const d = g.getImageData(x, y, Math.max(1, w), Math.max(1, h)).data;
        for (let i = 0; i < d.length; i += 4 * 3) { const bl = lum(d[i], d[i + 1], d[i + 2]); const cr = (Math.max(tl, bl) + 0.05) / (Math.min(tl, bl) + 0.05); out.push(cr); if (cr < bm) bm = cr; }
        if (bm < 9.9) low.push([idx, x, y, w, h, +bm.toFixed(2)]);
      }
      return { out, low };
    }, { png, boxes, colours });
    for (const x of res.out) samples.push(x); for (const l of res.low) lows.push([y, ...l]);
  }
  samples.sort((a, b) => a - b);
  r.contrast = { pixels: samples.length, min: +samples[0].toFixed(2), p1: +samples[Math.floor(samples.length * 0.01)].toFixed(2), median: +samples[Math.floor(samples.length / 2)].toFixed(2), textColour: colours[0] };
  r.outside = outside.length; r.lowBoxes = lows.slice(0, 40); r.lowBoxCount = lows.length;
  await ctx.close();
  return r;
}

async function capture(b, v) {
  const { ctx, p, outside } = await open(b, v, 2);
  const first = v.key === 'old-1440' ? 'old-1440-first.png' : `${v.key}-first.png`;
  await p.screenshot({ path: path.join(OUT, first) });
  const sw = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  // full page: the viewport is made as tall as the document, so the pinned footer sits at the end of the page
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.setViewportSize({ width: v.w, height: H });
  await p.waitForTimeout(800);
  const H2 = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.screenshot({ path: path.join(OUT, `${v.key}-full.png`), clip: { x: 0, y: 0, width: v.w, height: H2 }, fullPage: true });
  await ctx.close();
  return { key: v.key, first, sideScroll: sw, fullH: H2, outside: outside.length };
}

(async () => {
  const mode = process.argv[2] || 'all';
  const b = await chromium.launch();
  const res = [];
  for (const v of VARIANTS) {
    if (mode === 'measure' || mode === 'all') res.push(await measure(b, v));
    if (mode === 'capture' || mode === 'all') res.push(await capture(b, v));
  }
  fs.writeFileSync(path.join(W, `results2-${mode}.json`), JSON.stringify(res, null, 1));
  console.log(JSON.stringify(res, null, 1));
  await b.close();
})();
