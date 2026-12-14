// offPaperPage.mjs: SITE-PAGE CREATE E's copy of the ground lane's offPaper.mjs (site-ground/tools/), for a page that
// is reached only by a state (Create's Basic and Advanced: a signed-in member, the mode chosen). ONE CHANGE: the page
// is opened from a proof tool build and a row of its list (rebuild-guard/tools/pages.mjs), the way `take` opens it
// (e2e/support/pageProof.js prepare, the row's action), in place of a bare route. The measure is the ground lane's,
// unchanged (root `.sg`, the content hidden, every line box, control and picture read against --sem-page-bg).
//
//   node offPaperPage.mjs --work <proofPages work dir> --id create-basic --width 1440 [--plant "<css>"] [--json out.json]
//
// offPaper.mjs: THE MEASURE OF TEXT OFF THE PAPER (SITE-GROUND 1; from the sixteenth chair's grammar/mount.cjs
// --measure, groundOffPaper). Every page lane runs it on its page at 1440 and at 390.
//
//   node offPaper.mjs --base http://localhost:4180 --route /terms --width 1440 [--dsf 1] [--root .sg]
//                     [--plant "<css>"] [--force-wash name:sheet --css a.css,b.css] [--json out.json]
//
// With the page's content root (`.sg`) made invisible, every pixel under its text line boxes, its controls and its
// pictures is read on each screen while scrolling (steps of 0.6 of a viewport); a box counts on a screen only when it
// is whole on that screen and clear of the header, the footer, the arrow's hang and anything fixed or sticky outside
// main (plus 24 px round each). A pixel is OFF THE PAPER when any channel differs from the page tone (--sem-page-bg,
// #FBF5E6) by more than 2. Text inside a closed <details> is not counted (it is not visible).
// Prints a JSON summary; exit 0 always (the count is the result; a page lane holds it at 0).
// --plant injects a stylesheet first: the proof that the measure bites (a block moved off the paper is counted).
import { writeFileSync } from 'node:fs';
import { chromium, forceWash, args } from '../../../site-ground/tools/lib/open.mjs';
import { openPage } from './lib/openRow.mjs';

const a = args(process.argv.slice(2), { base: 'http://localhost:4180', route: '/terms', width: 1440, dsf: 1, root: '.sg' });

function rootBoxes(sel) {
  const root = document.querySelector(sel); if (!root) return null;
  const vis = (e) => { if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, contentVisibilityAuto: true })) return false; for (let x = e; x && x !== root.parentElement; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; } return true; };
  const clipOf = (from) => { let c = [-1e9, -1e9, 1e9, 1e9]; for (let x = from; x && x !== root.parentElement; x = x.parentElement) { const s = getComputedStyle(x); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') { const q = x.getBoundingClientRect(); c = [Math.max(c[0], s.overflowX !== 'visible' ? q.left : -1e9), Math.max(c[1], s.overflowY !== 'visible' ? q.top : -1e9), Math.min(c[2], s.overflowX !== 'visible' ? q.right : 1e9), Math.min(c[3], s.overflowY !== 'visible' ? q.bottom : 1e9)]; } } return c; };
  const cut = (q, c, what) => { const l = Math.max(q.left, c[0]), t = Math.max(q.top, c[1]), r = Math.min(q.right, c[2]), b = Math.min(q.bottom, c[3]); return r - l >= 1 && b - t >= 1 ? [l, t + scrollY, r - l, b - t, what] : null; };
  const out = [];
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) { if (!n.nodeValue.trim() || !n.parentElement || !vis(n.parentElement)) continue; const c = clipOf(n.parentElement);
    const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) { if (!q.width || !q.height) continue; const k = cut(q, c, '"' + n.nodeValue.trim().slice(0, 24) + '"'); if (k) out.push(k); } }
  for (const e of root.querySelectorAll('a,button,input,select,textarea,summary,[role=button],[role=tab],img,svg,picture,video,canvas')) {
    if (!vis(e)) continue; const q = e.getBoundingClientRect(); if (!q.width || !q.height) continue; const k = cut(q, clipOf(e.parentElement), e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '')); if (k) out.push(k); }
  return out;
}

const browser = await chromium.launch();
const { ctx, p, outside } = await openPage(browser, a);
if (a['force-wash']) { const [name, sheet] = String(a['force-wash']).split(':'); await forceWash(p, { name, sheet, css: String(a.css || '').split(',').filter(Boolean) }); }
if (a.plant) { await p.addStyleTag({ content: String(a.plant) }); await p.waitForTimeout(300); }
const PAPER = await p.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--sem-page-bg').trim(); c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)]; });
const boxes = await p.evaluate(rootBoxes, a.root);
if (!boxes) { console.log(JSON.stringify({ route: a.route, width: +a.width, error: `no ${a.root} on the page` })); await browser.close(); process.exit(0); }
const tag = await p.addStyleTag({ content: `${a.root}, ${a.root} * { visibility: hidden !important; }` });
await p.waitForTimeout(150);
const H = await p.evaluate(() => document.documentElement.scrollHeight); const vh = await p.evaluate(() => innerHeight); const vw = await p.evaluate(() => innerWidth);
const blank = await ctx.newPage();
const res = { route: a.route, width: +a.width, dsf: +a.dsf, paper: PAPER, boxes: boxes.length, screens: 0, pixels: 0, offPaper: 0, boxesMeasured: 0, boxesOffPaper: 0, worst: [] };
const seen = new Set(); const bad = new Map();
for (let y = 0; ; y += Math.round(vh * 0.6)) {
  const sy = await p.evaluate((yy) => { window.scrollTo(0, yy); return scrollY; }, y); await p.waitForTimeout(150);
  const bl = await p.evaluate(() => { const out = []; for (const e of document.querySelectorAll('body *')) { if (e.closest('main#main-content')) continue; const s = getComputedStyle(e);
    if (s.position === 'fixed' || s.position === 'sticky' || e.tagName === 'HEADER' || e.tagName === 'FOOTER') { const q = e.getBoundingClientRect(); if (q.width && q.height && q.bottom > 0 && q.top < innerHeight) out.push([q.x - 24, q.y - 24, q.width + 48, q.height + 48]); } }
    const hang = document.querySelector('.sf-arrow-hang'); if (hang) for (const e of hang.querySelectorAll('*')) { const q = e.getBoundingClientRect(); if (q.width && q.height) out.push([q.x, q.y, q.width, q.height]); }
    return out; });
  const inter = (u, v) => u[0] < v[0] + v[2] && v[0] < u[0] + u[2] && u[1] < v[1] + v[3] && v[1] < u[1] + u[3];
  const jobs = [];
  boxes.forEach(([x, by, w, h], i) => { const v = [x, by - sy, w, h]; if (v[1] < 0 || v[1] + h > vh || x < 0 || x + w > vw) return; if (bl.some((b) => inter(v, b))) return; jobs.push([i, ...v]); });
  if (jobs.length) {
    res.screens++;
    const png = (await p.screenshot()).toString('base64');
    const r = await blank.evaluate(async ({ png, jobs, dsf, PAPER }) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data; const out = [];
      for (const [i, x0, y0, w, h] of jobs) { let n = 0, bad = 0, worst = 0, at = null;
        for (let y = Math.max(0, Math.floor(y0 * dsf)); y < Math.min(c.height, Math.ceil((y0 + h) * dsf)); y++) for (let x = Math.max(0, Math.floor(x0 * dsf)); x < Math.min(c.width, Math.ceil((x0 + w) * dsf)); x++) {
          const k = (y * c.width + x) * 4; n++; const dev = Math.max(Math.abs(d[k] - PAPER[0]), Math.abs(d[k + 1] - PAPER[1]), Math.abs(d[k + 2] - PAPER[2]));
          if (dev > 2) { bad++; if (dev > worst) { worst = dev; at = [d[k], d[k + 1], d[k + 2]]; } } }
        out.push([i, n, bad, worst, at]); }
      return out;
    }, { png, jobs, dsf: +a.dsf, PAPER });
    for (const [i, n, b, worst, at] of r) { seen.add(i); res.pixels += n; res.offPaper += b;
      if (b) { const prev = bad.get(i); if (!prev || worst > prev.worst) bad.set(i, { what: boxes[i][4], box: boxes[i].slice(0, 4).map(Math.round), scrollY: sy, pixelsOff: b, worst, colour: at }); } }
  }
  if (sy + vh >= H - 1) break;
}
res.boxesMeasured = seen.size; res.boxesOffPaper = bad.size;
res.worst = Array.from(bad.values()).sort((u, v) => v.pixelsOff - u.pixelsOff).slice(0, 8);
res.requestsOffLocalhost = outside.length;
await tag.evaluate((e) => e.remove());
await browser.close();
if (a.json) writeFileSync(String(a.json), JSON.stringify(res, null, 1));
console.log(JSON.stringify({ route: res.route, width: res.width, boxes: res.boxes, boxesMeasured: res.boxesMeasured, screens: res.screens, pixels: res.pixels, offPaper: res.offPaper, boxesOffPaper: res.boxesOffPaper, worst: res.worst.slice(0, 3), requestsOffLocalhost: res.requestsOffLocalhost }));
