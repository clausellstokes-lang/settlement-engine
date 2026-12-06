// washlib.cjs: the wash, as the grammar's mount.cjs draws and measures it (copied from mount.cjs, sgBoxes to
// groundOffPaper, unchanged), so lib.cjs can lay it on the configured copy too.
const fs = require('fs'); const path = require('path');
const GROUND = '/tmp/claude-0/s/272501939186/scratchpad/samples/grammar/ground';
const PAPER = [251, 245, 230];
async function applyWash(p, name, veil) {
  await p.addStyleTag({ content: require(path.join(GROUND, 'gen-wash.cjs')).outlineCss(name) });
  await p.addStyleTag({ content: fs.readFileSync(path.join(GROUND, 'wash.css'), 'utf8') });
  await p.addStyleTag({ content: fs.readFileSync(path.join(GROUND, 'wash-grammar.css'), 'utf8') });
  await p.addStyleTag({ content: `.page-painted { --wash-veil: ${veil}; }` });
}
function sgBoxes() {
  const root = document.querySelector('.sg'); if (!root) return [];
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
// The clearing (the wash's opaque core) is the sheet's box; if some of .sg's content reaches beyond it at the sides,
// widen it (an inline --frame-max on main) to hold that content, and say so. Desk only: on a phone it is edge to edge.
function widenClearing(boxes) {
  if (innerWidth <= 600) return null;
  const main = document.querySelector('main#main-content'); const bs = getComputedStyle(main, '::before'); const ms = getComputedStyle(main);
  const mr = main.getBoundingClientRect(); const mid = mr.left + mr.width / 2;
  const half = parseFloat(bs.width) / 2 - parseFloat(ms.getPropertyValue('--wash-dl')) / 2 - parseFloat(ms.getPropertyValue('--wash-dr')) / 2;
  let need = 0; for (const [x, , w] of boxes) need = Math.max(need, mid - x, x + w - mid);
  if (need <= half + 0.5) return null;
  const frame = Math.ceil(2 * need) + 2; main.style.setProperty('--frame-max', frame + 'px');
  return { from: Math.round(2 * half), to: frame };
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

// The wash: with .sg's content made invisible, read every pixel under its text line boxes, controls and pictures on
// each screen while scrolling (steps of 0.6 of the viewport, as wash2/work/measure.cjs), and count those that differ
// from the paper by more than 2 in any channel. A box counts on a screen only if it is whole on that screen and clear
// of the header, the footer and anything fixed or sticky outside main (plus 24 px round each, for their shadows).
async function groundOffPaper(p, a, blank) {
  const boxes = await p.evaluate(sgBoxes);
  const tag = await p.addStyleTag({ content: '.sg, .sg * { visibility: hidden !important; }' });
  await p.waitForTimeout(150);
  const H = await p.evaluate(() => document.documentElement.scrollHeight); const vh = await p.evaluate(() => innerHeight);
  const res = { dsf: a.dsf, boxes: boxes.length, screens: 0, pixels: 0, offPaper: 0, boxesOffPaper: 0, worst: [] };
  res.geometry = await p.evaluate(() => { const r = (e) => { const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top + scrollY), Math.round(q.width), Math.round(q.height)]; };
    const main = document.querySelector('main#main-content'); const bs = getComputedStyle(main, '::before'); const ms = getComputedStyle(main);
    return { main: r(main), sg: r(document.querySelector('.sg')), sheets: Array.from(document.querySelectorAll('.sg .sg-sheet')).map(r),
      paperBox: [bs.left, bs.top, bs.width, bs.height].map((v) => Math.round(parseFloat(v))), bands: ['--wash-dl', '--wash-dr', '--wash-dt', '--wash-db'].map((k) => parseFloat(ms.getPropertyValue(k))) }; });
  const seen = new Set(); const bad = new Map();
  for (let y = 0; ; y += Math.round(vh * 0.6)) {
    const sy = await p.evaluate((yy) => { window.scrollTo(0, yy); return scrollY; }, y); await p.waitForTimeout(150);
    const bl = await p.evaluate(() => { const out = []; for (const e of document.querySelectorAll('body *')) { if (e.closest('main#main-content')) continue; const s = getComputedStyle(e);
      if (s.position === 'fixed' || s.position === 'sticky' || e.tagName === 'HEADER' || e.tagName === 'FOOTER') { const q = e.getBoundingClientRect(); if (q.width && q.height && q.bottom > 0 && q.top < innerHeight) out.push([q.x - 24, q.y - 24, q.width + 48, q.height + 48]); } }
      const hang = document.querySelector('.sf-arrow-hang'); if (hang) for (const e of hang.querySelectorAll('*')) { const q = e.getBoundingClientRect(); if (q.width && q.height) out.push([q.x, q.y, q.width, q.height]); }
      return out; });
    const inter = (u, v) => u[0] < v[0] + v[2] && v[0] < u[0] + u[2] && u[1] < v[1] + v[3] && v[1] < u[1] + u[3];
    const jobs = [];
    boxes.forEach(([x, by, w, h], i) => { const v = [x, by - sy, w, h]; if (v[1] < 0 || v[1] + h > vh || x < 0 || x + w > a.w) return; if (bl.some((b) => inter(v, b))) return; jobs.push([i, ...v]); });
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
      }, { png, jobs, dsf: a.dsf, PAPER });
      for (const [i, n, b, worst, at] of r) { seen.add(i); res.pixels += n; res.offPaper += b;
        if (b) { const prev = bad.get(i); if (!prev || worst > prev.worst) bad.set(i, { what: boxes[i][4], box: boxes[i].slice(0, 4).map(Math.round), scrollY: sy, pixelsOff: b, worst, colour: at }); } }
    }
    if (sy + vh >= H - 1) break;
  }
  res.boxesMeasured = seen.size; res.boxesOffPaper = bad.size;
  res.worst = Array.from(bad.values()).sort((u, v) => v.pixelsOff - u.pixelsOff).slice(0, 8);
  await tag.evaluate((e) => e.remove()); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
  return res;
}


module.exports = { applyWash, sgBoxes, widenClearing, groundOffPaper };
