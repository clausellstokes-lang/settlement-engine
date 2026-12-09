// offCard.mjs: TEXT OFF THE PAPER ON A PAGE THAT KEEPS ITS PAINTING (PAGE CHECK CREATE FIRST, reading 5). The site
// ground's offPaper.mjs reads every box against the wash's paper tone (--sem-page-bg); Create's first screen stands on
// no wash (the chair, 22:24 UTC) and its grammar blocks carry their own paper (the CARD surface, inline). The same
// method with that paper: with everything INSIDE a sheet made invisible (the sheet itself kept), every pixel under each
// text line box, control and picture of the sheet is read on each screen while scrolling (steps of 0.6 of a viewport),
// boxes clear of the header, the footer and anything fixed or sticky (plus 24 px); a pixel is OFF THE PAPER when a
// channel differs from the sheet's own computed background by more than 2.
//   node offCard.mjs --repo <tree> --work <build work dir> --who anon|free [--draft 1] --width 1440 [--sheets ".sg-fw-sheet,.sg-save-note"] [--plant css]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, v, i, arr) => (v.startsWith('--') ? [...acc, [v.slice(2), arr[i + 1]]] : acc), []));
const REPO = resolve(a.repo); const WORK = resolve(a.work); const W = +(a.width || 1440);
const PP = await import(pathToFileURL(join(REPO, 'e2e/support/pageProof.js')).href);
const { serve } = await import(pathToFileURL(join(resolve(process.argv[1], '..'), 'census.mjs')).href);
const info = JSON.parse(readFileSync(join(WORK, 'build.json'), 'utf8'));
const { chromium } = createRequire(join(REPO, 'package.json'))('playwright');
const sheets = (a.sheets || '.sg-fw-sheet,.sg-save-note').split(',');
const st = await PP.makeSettlement(info.tree);
const server = await serve(join(WORK, 'e2e'));
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const ctx = await browser.newContext({ viewport: { width: W, height: W < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: W < 600, hasTouch: W < 600 });
const p = await ctx.newPage(); const blank = await ctx.newPage();
await PP.prepare(p, { who: a.who || 'anon', server: 'e2e' }, st, `offcard-${a.who}-${W}`);
if (a.draft) await p.addInitScript((d) => localStorage.setItem('sf_pending_save_draft', JSON.stringify(d)), { settlement: st, name: st.name, tier: st.tier, savedAt: Date.parse(PP.FIXED_TIME) - 60000 });
await p.goto(server.url + '/create', { waitUntil: 'load' }); await PP.settle(p); await PP.loadEverything(p); await PP.settle(p);
if (a.plant) await p.addStyleTag({ content: a.plant });
const res = { width: W, who: a.who, draft: !!a.draft, sheets: {} };
for (const sel of sheets) {
  const found = await p.evaluate((sel) => { const s = document.querySelector(sel); if (!s) return null;
    const c = document.createElement('canvas').getContext('2d'); c.fillStyle = getComputedStyle(s).backgroundColor; c.fillRect(0, 0, 1, 1);
    const boxes = []; const tw = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) { if (!n.nodeValue.trim() || !n.parentElement?.checkVisibility()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width && q.height) boxes.push([q.left, q.top + scrollY, q.width, q.height, n.nodeValue.trim().slice(0, 24)]); }
    for (const e of s.querySelectorAll('a,button,img,svg,figure')) { if (!e.checkVisibility()) continue; const q = e.getBoundingClientRect(); if (q.width && q.height) boxes.push([q.left, q.top + scrollY, q.width, q.height, e.tagName.toLowerCase()]); }
    return { paper: [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)], bg: getComputedStyle(s).backgroundColor, boxes }; }, sel);
  if (!found) { res.sheets[sel] = 'absent'; continue; }
  const tag = await p.addStyleTag({ content: `${sel} * { visibility: hidden !important; }` }); await p.waitForTimeout(150);
  const H = await p.evaluate(() => document.documentElement.scrollHeight); const vh = await p.evaluate(() => innerHeight); const vw = await p.evaluate(() => innerWidth);
  const r = { paper: found.paper, bg: found.bg, boxes: found.boxes.length, measured: 0, pixels: 0, offPaper: 0, worst: [] }; const seen = new Set();
  for (let y = 0; ; y += Math.round(vh * 0.6)) {
    const sy = await p.evaluate((yy) => { window.scrollTo(0, yy); return scrollY; }, y); await p.waitForTimeout(150);
    const bl = await p.evaluate(() => { const out = []; for (const e of document.querySelectorAll('body *')) { if (e.closest('main#main-content')) continue; const s = getComputedStyle(e);
      if (s.position === 'fixed' || s.position === 'sticky' || e.tagName === 'HEADER' || e.tagName === 'FOOTER') { const q = e.getBoundingClientRect(); if (q.width && q.height && q.bottom > 0 && q.top < innerHeight) out.push([q.x - 24, q.y - 24, q.width + 48, q.height + 48]); } } return out; });
    const inter = (u, v) => u[0] < v[0] + v[2] && v[0] < u[0] + u[2] && u[1] < v[1] + v[3] && v[1] < u[1] + u[3];
    const jobs = []; found.boxes.forEach(([x, by, w, h], i) => { const v = [x, by - sy, w, h]; if (v[1] < 0 || v[1] + h > vh || x < 0 || x + w > vw || seen.has(i)) return; if (bl.some((b) => inter(v, b))) return; jobs.push([i, ...v]); });
    if (jobs.length) {
      const png = (await p.screenshot()).toString('base64');
      const out = await blank.evaluate(async ({ png, jobs, paper }) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data; const o = [];
        for (const [i, x0, y0, w, h] of jobs) { let n = 0, bad = 0, worst = 0;
          for (let yy = Math.max(0, Math.floor(y0)); yy < Math.min(c.height, Math.ceil(y0 + h)); yy++) for (let xx = Math.max(0, Math.floor(x0)); xx < Math.min(c.width, Math.ceil(x0 + w)); xx++) {
            const k = (yy * c.width + xx) * 4; n++; const dev = Math.max(Math.abs(d[k] - paper[0]), Math.abs(d[k + 1] - paper[1]), Math.abs(d[k + 2] - paper[2])); if (dev > 2) { bad++; worst = Math.max(worst, dev); } }
          o.push([i, n, bad, worst]); }
        return o; }, { png, jobs, paper: r.paper });
      for (const [i, n, bad, worst] of out) {
        seen.add(i); r.pixels += n; r.offPaper += bad; if (bad) r.worst.push({ what: found.boxes[i][4], pixelsOff: bad, worst }); }
    }
    if (sy + vh >= H - 1) break;
  }
  r.measured = seen.size; r.worst = r.worst.sort((u, v) => v.pixelsOff - u.pixelsOff).slice(0, 4);
  await tag.evaluate((e) => e.remove()); res.sheets[sel] = r;
}
await browser.close(); await server.close();
console.log(JSON.stringify(res));
