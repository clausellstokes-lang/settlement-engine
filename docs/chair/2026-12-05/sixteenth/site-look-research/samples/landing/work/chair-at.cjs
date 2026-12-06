#!/usr/bin/env node
// land.cjs (sample 6): a copy of the grammar's mount.cjs for the landing. Differences: the page is NOT hidden; the
// new side is done in place by ../new-edits.js with the fragments of ../new.html; the page is scrolled through once
// before any picture (both sides) so its lazy parts mount; the wait for images has a limit (mount.cjs waits forever on
// the landing's lazy images); measures read the whole of main. Original header follows.
// mount.cjs: mount a fragment on a real route of the locally served site, with the site grammar, and capture it.
// Private working material for the sample pages. Nothing here touches the product.
//
// usage:
//   node mount.cjs <route> <fragment.html|-> [extra.css|-] <1440|390> <out/prefix> [options]
//     route      e.g. /pricing  (served by `vite preview` on http://localhost:4180; see GRAMMAR.md)
//     fragment   an HTML fragment (a whole document works: its <body> is used); "-" for none
//     extra.css  a page's own stylesheet, injected after site-grammar.css; "-" for none
//     width      1440 (desk, 1440 x 900) or 390 (phone, 390 x 844, isMobile, hasTouch)
//     prefix     output path prefix; writes <prefix>-first.png, <prefix>-full.png,
//                <prefix>-anatomy.json, <prefix>-tells.json, <prefix>-summary.json
//   options
//     --old            capture the route as it is today: no fragment, no stylesheet, same framing
//     --no-full        skip the full-page picture
//     --dsf=1|2        device scale factor (default 2: pictures the owner may see; use 1 for your own reading)
//     --focus=<sel>    give keyboard focus to one element before the full-page picture (shows the focus mark)
//     --bg=<name>      paint the route's ground with /backgrounds/<name>.webp instead of its own (a test only;
//                      used for a painting whose route needs an account). Leaves the scrim class as it is.
//     --measure        also write <prefix>-measure.json: reading measure, worst text contrast on the sheet,
//                      the sheet edge against the painting at its worst place
//     --base=<url>     default http://localhost:4180
//
// Every request to a host other than localhost or 127.0.0.1 is aborted and counted (summary.outside).
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const path = require('path');
const { pageFn, GROUPS } = require('/home/user/wt/site-look/tools/tells.cjs');
const { pageFn2 } = require('/home/user/wt/site-look/tools/anatomy.cjs');

const HERE = __dirname;
const GRAMMAR = '/tmp/claude-0/s/272501939186/scratchpad/samples/grammar/site-grammar.css';

function parseArgs(argv) {
  const pos = []; const opt = {};
  for (const a of argv) { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); if (m) opt[m[1]] = m[2] === undefined ? true : m[2]; else pos.push(a); }
  if (pos.length === 4) pos.splice(2, 0, '-');      // extra.css may be left out
  if (pos.length < 5) { console.error('usage: node mount.cjs <route> <fragment|-> [extra.css|-] <1440|390> <out/prefix> [--old] [--no-full] [--dsf=1|2] [--focus=sel] [--bg=name] [--measure]'); process.exit(2); }
  const [route, frag, css, width, prefix] = pos;
  return { route, frag: frag === '-' ? null : frag, css: css === '-' ? null : css, w: +width, prefix, old: !!opt.old, full: !opt['no-full'],
    dsf: opt.dsf ? +opt.dsf : 2, variant: opt.variant || 'A', focus: opt.focus || null, bg: opt.bg || null, measure: !!opt.measure, base: opt.base || 'http://localhost:4180' };
}

function fragmentHtml(file) {
  const s = fs.readFileSync(file, 'utf8');
  const m = /<body[^>]*>([\s\S]*)<\/body>/i.exec(s);
  return (m ? m[1] : s).replace(/<!--[\s\S]*?-->/g, '');
}

async function settle(p, ms = 2500) {
  await p.waitForTimeout(400);
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch (_) {}
  await p.waitForTimeout(ms);
}

async function open(b, a) {
  const phone = a.w < 600;
  const ctx = await b.newContext({ viewport: { width: a.w, height: phone ? 844 : 900 }, deviceScaleFactor: a.dsf, locale: 'en-GB', isMobile: phone, hasTouch: phone });
  const p = await ctx.newPage();
  const outside = [];
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { outside.push(r.request().url()); return r.abort(); });
  await p.goto(a.base + a.route, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await settle(p);
  const finalUrl = p.url();
  if (a.bg) {
    await p.evaluate((name) => { const w = document.querySelector('.page-painted, .page-bg'); if (w) w.style.setProperty('--page-bg', `url('/backgrounds/${name}.webp')`); }, a.bg);
  }
  if (!a.old) {
    const html = fs.readFileSync(path.join(HERE, '..', 'new.html'), 'utf8');
    const edits = fs.readFileSync(path.join(HERE, '..', 'new-edits.js'), 'utf8');
    a.done = await p.evaluate(`(${edits.replace(/^\/\/.*$/mg, '')})(${JSON.stringify({ variant: a.variant, html })})`);
    await p.addStyleTag({ content: fs.readFileSync(GRAMMAR, 'utf8') });
  }
  if (a.css) await p.addStyleTag({ content: fs.readFileSync(a.css, 'utf8') });
  await p.evaluate(async () => {
    for (const f of ['16px Lora', 'bold 16px Lora', 'italic 16px Lora', '16px Nunito', 'bold 16px Nunito', '800 16px Nunito']) { try { await document.fonts.load(f); } catch (_) {} }
    await document.fonts.ready;
  });
  { const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 600) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(150); } await p.evaluate(() => scrollTo(0, 0)); }
  await p.evaluate(() => Promise.race([Promise.all(Array.from(document.images).filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; }))), new Promise((r) => setTimeout(r, 8000))]));
  await p.waitForTimeout(700);
  return { ctx, p, outside, finalUrl };
}

// ---- measures (run in the page) -------------------------------------------------------------
function lineMeasure(sel) {
  const per = [];
  for (const el of document.querySelectorAll(sel)) {
    const tops = new Map(); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) for (let i = 0; i < n.nodeValue.length; i++) {
      const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1); const rc = rg.getClientRects()[0]; if (!rc || !rc.width) continue;
      const k = Math.round((rc.top + rc.bottom) / 8); tops.set(k, (tops.get(k) || 0) + 1);
    }
    const lines = Array.from(tops.entries()).sort((x, y) => x[0] - y[0]).map((x) => x[1]); if (lines.length > 1) per.push(...lines.slice(0, -1));
  }
  const s = per.slice().sort((x, y) => x - y);
  return { fullLines: s.length, median: s[Math.floor(s.length / 2)] || 0, min: s[0] || 0, max: s[s.length - 1] || 0 };
}

async function measure(p, a, outPrefix) {
  const vh = a.w < 600 ? 844 : 900; const r = {};
  r.lines = await p.evaluate(lineMeasure, a.lines || 'main#main-content p');
  r.sizes = await p.evaluate(() => {
    const m = {}; const tw = document.createTreeWalker(document.querySelector('main#main-content'), NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) { if (!n.nodeValue.trim()) continue; const e = n.parentElement; if (!e.getClientRects().length) continue; const s = getComputedStyle(e); if (s.visibility === 'hidden' || e.closest('.sg-vh')) continue;
      const k = parseFloat(s.fontSize) + 'px ' + s.fontFamily.split(',')[0].replace(/['"]/g, '') + ' ' + s.fontWeight + (s.fontStyle === 'italic' ? ' italic' : '');
      const sel = e.className && typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : e.tagName.toLowerCase();
      (m[k] = m[k] || new Set()).add(sel); }
    return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, Array.from(v).slice(0, 8)]));
  });
  // ---- worst contrast of text on the sheet: hide the text, photograph, read the pixels under every line box
  const items = await p.evaluate(() => {
    const out = []; const tw = document.createTreeWalker(document.querySelector('main#main-content'), NodeFilter.SHOW_TEXT); let n; let i = 0;
    while ((n = tw.nextNode())) { if (!n.nodeValue.trim()) continue; const e = n.parentElement; if (e.closest('.sg-vh, .sg-specimen-label, .sg-q')) continue; const s = getComputedStyle(e); if (!e.getClientRects().length || (e.checkVisibility && !e.checkVisibility({ visibilityProperty: true, contentVisibilityAuto: true }))) continue;
      e.setAttribute('data-sgc', i); out.push({ i, color: s.color, size: parseFloat(s.fontSize), bold: +s.fontWeight >= 700, sel: e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ')[0] : ''), text: n.nodeValue.trim().slice(0, 30) }); i++; }
    return out;
  });
  await p.addStyleTag({ content: 'main [data-sgc], main [data-sgc] *, main select { color: transparent !important; -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; text-shadow: none !important; } .sg :focus-visible{outline:none!important}' });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  const blank = await p.context().newPage();
  const worst = {}; let allMin = 99;
  for (let y = 0; y < H; y += Math.round(vh * 0.6)) {
    await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(200);
    const boxes = await p.evaluate(() => {
      const block = []; for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if (/fixed|sticky/.test(s.position)) { const r = e.getBoundingClientRect(); if (r.width && r.height && r.height < innerHeight * 0.9) block.push(r); } } /* the film and the painted ground lie under everything; only bars block */
      const hit = (r) => block.some((b) => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top);
      const out = []; for (const e of document.querySelectorAll('main [data-sgc]')) { const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
        while ((n = tw.nextNode())) { if (n.parentElement !== e) continue; const rg = document.createRange(); rg.selectNodeContents(n);
          for (const r of rg.getClientRects()) { if (r.width < 2 || r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth || hit(r)) continue; out.push([+e.getAttribute('data-sgc'), Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]); } } }
      return out;
    });
    if (!boxes.length) continue;
    const png = (await p.screenshot()).toString('base64');
    const res = await blank.evaluate(async ({ png, boxes, items, dsf }) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const lum = (r, gg, b) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
      const out = {};
      for (const [i, x, y, w, h] of boxes) { const m = /(\d+), (\d+), (\d+)/.exec(items[i].color); const tl = lum(+m[1], +m[2], +m[3]);
        const d = g.getImageData(x * dsf, y * dsf, Math.max(1, w * dsf), Math.max(1, h * dsf)).data; let bm = 99;
        for (let k = 0; k < d.length; k += 4 * 3) { const bl = lum(d[k], d[k + 1], d[k + 2]); const cr = (Math.max(tl, bl) + 0.05) / (Math.min(tl, bl) + 0.05); if (cr < bm) bm = cr; }
        if (!(i in out) || bm < out[i]) out[i] = bm; }
      return out;
    }, { png, boxes, items, dsf: a.dsf });
    for (const [i, v] of Object.entries(res)) { if (!(i in worst) || v < worst[i]) worst[i] = v; if (v < allMin) allMin = v; }
  }
  const rows = Object.entries(worst).map(([i, v]) => ({ ...items[i], worst: +v.toFixed(2), need: (items[i].size >= 24 || (items[i].bold && items[i].size >= 18.66)) ? 3 : 4.5 })).sort((x, y) => x.worst - y.worst);
  r.textContrast = { measured: rows.length, of: items.length, worstFive: rows.slice(0, 5), failing: rows.filter((x) => x.worst < x.need) };
  await blank.close();
  return r;
}

async function capFull(p, a, file) {
  // Stitched from screens taken at the real viewport (the landing's journey is sized in viewport heights, so a viewport as
  // tall as the page, as mount.cjs makes it, grows the page without end). Pinned bars show once: the header on the first
  // screen, the bottom bars on the last.
  const vh = a.w < 600 ? 844 : 900;
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  const ys = []; for (let y = 0; y < H - vh; y += vh) ys.push(y); ys.push(Math.max(0, H - vh));
  const tiles = [];
  for (let k = 0; k < ys.length; k++) {
    await p.evaluate(({ y, first, last, vh }) => {
      scrollTo(0, y);
      for (const e of document.querySelectorAll('body *')) {
        const s = getComputedStyle(e); if (!/fixed|sticky/.test(s.position)) continue;
        const r = e.getBoundingClientRect(); if (r.height >= vh * 0.9) continue;          // the painted ground and the film stay
        const top = r.top < vh / 2;
        e.style.visibility = (top && !first) || (!top && !last) ? 'hidden' : '';
      }
    }, { y: ys[k], first: k === 0, last: k === ys.length - 1, vh });
    await p.waitForTimeout(350);
    const realY = await p.evaluate(() => scrollY);
    tiles.push([realY, (await p.screenshot()).toString('base64')]);
  }
  await p.evaluate(() => { for (const e of document.querySelectorAll('body *')) e.style.visibility = e.style.visibility === 'hidden' ? '' : e.style.visibility; scrollTo(0, 0); });
  const blank = await p.context().newPage();
  const b64 = await blank.evaluate(async ({ tiles, W, H, dsf }) => {
    const c = document.createElement('canvas'); c.width = W * dsf; c.height = H * dsf; const g = c.getContext('2d');
    for (const [y, png] of tiles) { const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode(); g.drawImage(img, 0, y * dsf); }
    return c.toDataURL('image/png').split(',')[1];
  }, { tiles, W: a.w, H, dsf: a.dsf });
  await blank.close();
  const buf = Buffer.from(b64, 'base64');
  if (file) fs.writeFileSync(file, buf);
  await p.waitForTimeout(300);
  return buf;
}

(async () => {
  const a = parseArgs(process.argv.slice(2));
  fs.mkdirSync(path.dirname(path.resolve(a.prefix)), { recursive: true });
  const b = await chromium.launch();
  const { ctx, p, outside, finalUrl } = await open(b, a);
  const sum = { route: a.route, finalUrl, width: a.w, old: a.old, bg: a.bg, fragment: a.frag, css: a.css };
  { const at = (process.argv.find((x) => x.startsWith("--at=")) || "").slice(5); if (at) { await p.evaluate((t) => { const els = [...document.querySelectorAll("main h2, main h3")]; const e = els.find((x) => x.textContent.trim().startsWith(t)); if (e) { const r = e.getBoundingClientRect(); scrollTo(0, r.top + scrollY - 230); } }, at); await p.waitForTimeout(900); } }
  await p.screenshot({ path: a.prefix + "-first.png" });
  sum.sideScroll = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  if (a.focus) { await p.keyboard.press('Tab'); await p.focus(a.focus); await p.waitForTimeout(150); } // after the first screen, so it is not scrolled
  if (a.full) await capFull(p, a, a.prefix + '-full.png');
  await p.evaluate(() => window.scrollTo(0, 0));
  const t = await p.evaluate(pageFn, a.w);
  const an = await p.evaluate(pageFn2, a.w);
  fs.writeFileSync(a.prefix + '-tells.json', JSON.stringify(t));
  fs.writeFileSync(a.prefix + '-anatomy.json', JSON.stringify(an));
  const val = (f) => { const [g, k] = f.split('.'); return +((t[g] || {})[k] || 0); };
  const kinds = GROUPS.tell.map((f) => [f, val(f)]).filter(([, x]) => x > 0).sort((x, y) => y[1] - x[1]);
  sum.signs = kinds.reduce((s, [, x]) => s + x, 0); sum.signKinds = kinds;
  sum.houseLaw = GROUPS.houseLaw.map((f) => [f, val(f)]).filter(([, x]) => x > 0);
  sum.quality = GROUPS.quality.map((f) => [f, val(f)]).filter(([, x]) => x > 0);
  sum.type = { body: an.type.body, sizes: an.type.sizes, measure: an.type.measure }; sum.screens = an.layout.screens; sum.firstScreenMedia = an.images.firstScreenMediaShare;
  if (a.measure) { const m = await measure(p, a); fs.writeFileSync(a.prefix + '-measure.json', JSON.stringify(m, null, 1)); sum.measure = { lines: m.lines, worstText: m.textContrast.worstFive[0], failing: m.textContrast.failing.length}; }
  sum.outside = outside.length; sum.done = a.done;
  fs.writeFileSync(a.prefix + '-summary.json', JSON.stringify(sum, null, 1));
  console.log(JSON.stringify(sum));
  await ctx.close(); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
