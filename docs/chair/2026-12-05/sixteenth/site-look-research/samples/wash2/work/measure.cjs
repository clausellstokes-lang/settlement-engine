// measure.cjs: the laws, at deviceScaleFactor 1.
// usage: node measure.cjs <page:variant:width,...>  -> work/measure-<page>-<variant>-<width>.json
//  text   sha256 of main's whitespace-normalised innerText, and of its ordered text nodes
//  ground every text node's line boxes, every control (a, button, input, select, textarea, summary, [role=button|tab])
//         and every picture (img, svg, picture, video, canvas) in main: with main's content made invisible, every pixel
//         under those boxes is read on each screen while scrolling (steps of 0.6 of the viewport); count of pixels that
//         differ from the paper (#FBF5E6) by more than 2 in any channel. Boxes under the header, the footer, the phone
//         bar or anything fixed (plus 24 px round each, for their own shadows) are skipped on that screen.
//  contrast  text made transparent; the worst WCAG ratio of each text node's colour against every pixel under its line
//         boxes; and the same with the painting removed (the wrapper painted flat paper): "flat".
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { openPage } = require('./cap.cjs');

const PAPER = [251, 245, 230];

async function analyse(helper, png, jobs) {
  // jobs: [{kind:'ground'|'contrast', rects:[[x,y,w,h]], color:[r,g,b]}]
  return helper.evaluate(async ({ b64, jobs, PAPER }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const L = (r, gg, b) => 0.2126 * lin(r) + 0.7152 * lin(gg) + 0.0722 * lin(b);
    return jobs.map((j) => {
      let bad = 0, n = 0, worst = 99, worstAt = null;
      const Lt = j.color ? L(...j.color) : 0;
      for (const [x0, y0, w, h] of j.rects) {
        for (let y = Math.max(0, Math.floor(y0)); y < Math.min(c.height, Math.ceil(y0 + h)); y++) {
          for (let x = Math.max(0, Math.floor(x0)); x < Math.min(c.width, Math.ceil(x0 + w)); x++) {
            const i = (y * c.width + x) * 4; n++;
            if (j.kind === 'ground') {
              if (Math.abs(d[i] - PAPER[0]) > 2 || Math.abs(d[i + 1] - PAPER[1]) > 2 || Math.abs(d[i + 2] - PAPER[2]) > 2) bad++;
            } else {
              const Lb = L(d[i], d[i + 1], d[i + 2]);
              const r = (Math.max(Lb, Lt) + 0.05) / (Math.min(Lb, Lt) + 0.05);
              if (r < worst) { worst = r; worstAt = [x, y]; }
            }
          }
        }
      }
      return { n, bad, worst, worstAt };
    });
  }, { b64: png.toString('base64'), jobs, PAPER });
}

// boxes in document coordinates
const collect = () => {
  const m = document.querySelector('main#main-content');
  const vis = (e) => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0; };
  const text = [];
  const tw = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
  let t; let k = 0;
  while ((t = tw.nextNode())) {
    if (!t.textContent.trim() || !t.parentElement || !vis(t.parentElement)) continue;
    const r = document.createRange(); r.selectNodeContents(t);
    const rects = Array.from(r.getClientRects()).filter((q) => q.width > 0 && q.height > 0).map((q) => [q.x, q.y + scrollY, q.width, q.height]);
    if (!rects.length) continue;
    const col = getComputedStyle(t.parentElement).color.match(/[\d.]+/g).slice(0, 3).map(Number);
    text.push({ i: k++, rects, color: col, sample: t.textContent.trim().slice(0, 40) });
  }
  const boxes = [];
  for (const e of m.querySelectorAll('a,button,input,select,textarea,summary,[role=button],[role=tab],img,svg,picture,video,canvas')) {
    if (!vis(e)) continue;
    const q = e.getBoundingClientRect(); if (!q.width || !q.height) continue;
    boxes.push([q.x, q.y + scrollY, q.width, q.height]);
  }
  return { text, boxes };
};
const blockers = () => {
  const out = [];
  for (const e of document.querySelectorAll('body *')) {
    if (e.closest('main#main-content')) continue;
    const s = getComputedStyle(e);
    if (s.position === 'fixed' || s.position === 'sticky' || e.tagName === 'HEADER' || e.tagName === 'FOOTER') {
      const q = e.getBoundingClientRect(); if (q.width && q.height && q.bottom > 0 && q.top < innerHeight) out.push([q.x - 24, q.y - 24, q.width + 48, q.height + 48]);   // 24 px for their own shadows
    }
  }
  const hang = document.querySelector('.sf-arrow-hang');
  if (hang) for (const e of hang.querySelectorAll('*')) { const q = e.getBoundingClientRect(); if (q.width && q.height) out.push([q.x, q.y, q.width, q.height]); }
  return out;
};
const inter = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

async function sweep(p, helper, build) {
  // build(scrollY, blockers) -> jobs with rects in viewport coords
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  const vh = await p.evaluate(() => innerHeight);
  const results = [];
  for (let y = 0; ; y += Math.round(vh * 0.6)) {
    const sy = await p.evaluate((y) => { window.scrollTo(0, y); return scrollY; }, y);
    await p.waitForTimeout(120);
    const bl = await p.evaluate(blockers);
    const jobs = build(sy, vh, bl);
    if (jobs.length) {
      const png = await p.screenshot();
      const r = await analyse(helper, png, jobs.map((j) => j.job));
      r.forEach((x, i) => results.push({ ...jobs[i].meta, ...x, sy }));
    }
    if (sy + vh >= H - 1) break;
  }
  return results;
}

function viewRects(rects, sy, vh, bl, w) {
  const out = [];
  for (const [x, y, ww, h] of rects) {
    const v = [x, y - sy, ww, h];
    if (v[1] < 0 || v[1] + h > vh || x < 0 || x + ww > w) continue;   // whole box on screen only
    if (bl.some((b) => inter(v, b))) continue;
    out.push(v);
  }
  return out;
}

(async () => {
  const b = await chromium.launch();
  const helperCtx = await b.newContext(); const helper = await helperCtx.newPage();
  for (const item of process.argv[2].split(',')) {
    const [page, v, w0] = item.split(':'); const w = +w0;
    const res = { item };
    let { ctx, p, outside } = await openPage(b, page, v, w, 1);
    const txt = await p.evaluate(() => { const m = document.querySelector('main#main-content'); const tw = document.createTreeWalker(m, NodeFilter.SHOW_TEXT); const a = []; let t; while ((t = tw.nextNode())) if (t.textContent.trim()) a.push(t.textContent.replace(/\s+/g, ' ').trim()); return { inner: m.innerText.replace(/\s+/g, ' ').trim(), nodes: a }; });
    res.textSha = crypto.createHash('sha256').update(txt.inner).digest('hex');
    res.nodesSha = crypto.createHash('sha256').update(JSON.stringify(txt.nodes)).digest('hex');
    res.textNodes = txt.nodes.length; res.words = txt.inner.split(' ').length;
    const { text, boxes } = await p.evaluate(collect);
    res.textBoxes = text.length; res.otherBoxes = boxes.length;
    const wash = /^(wash|w\d\d$)/.test(v);
    if (wash) {
      // ground: hide main's content, keep main::before
      await p.addStyleTag({ content: 'main#main-content > * { visibility: hidden !important; }' });
      const g = await sweep(p, helper, (sy, vh, bl) => {
        const rects = [...text.flatMap((t) => t.rects), ...boxes];
        const vr = viewRects(rects, sy, vh, bl, w);
        return vr.length ? [{ job: { kind: 'ground', rects: vr }, meta: { boxes: vr.length } }] : [];
      });
      res.ground = { screens: g.length, pixels: g.reduce((s, x) => s + x.n, 0), offPaper: g.reduce((s, x) => s + x.bad, 0) };
      await ctx.close();
      ({ ctx, p } = await openPage(b, page, v, w, 1));
    }
    // contrast, this variant and flat paper
    for (const mode of wash ? ['self', 'flat'] : ['self']) {
      if (mode === 'flat') { await ctx.close(); ({ ctx, p } = await openPage(b, page, v, w, 1)); await p.addStyleTag({ content: '.page-painted, .page-bg { background-image: none !important; background-color: #FBF5E6 !important; }' }); }
      await p.addStyleTag({ content: 'main#main-content, main#main-content * { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; caret-color: transparent !important; } main#main-content ::placeholder { color: transparent !important; }' });
      await p.waitForTimeout(150);
      const per = {};
      const r = await sweep(p, helper, (sy, vh, bl) => text.map((t) => ({ t, vr: viewRects(t.rects, sy, vh, bl, w) })).filter((x) => x.vr.length).map(({ t, vr }) => ({ job: { kind: 'contrast', rects: vr, color: t.color }, meta: { i: t.i } })));
      for (const x of r) if (!(x.i in per) || x.worst < per[x.i]) per[x.i] = x.worst;
      const vals = Object.entries(per).map(([i, wv]) => ({ i: +i, worst: wv }));
      vals.sort((a, c) => a.worst - c.worst);
      res['contrast_' + mode] = { nodes: vals.length, of: text.length, min: vals[0] && +vals[0].worst.toFixed(2), below45: vals.filter((x) => x.worst < 4.5).length,
        worst3: vals.slice(0, 3).map((x) => ({ ...x, worst: +x.worst.toFixed(2), sample: text[x.i].sample })), per };
    }
    if (res.contrast_flat) {
      let diff = 0, maxd = 0;
      for (const [i, wv] of Object.entries(res.contrast_self.per)) { const f = res.contrast_flat.per[i]; if (f === undefined) continue; const d = Math.abs(f - wv); if (d > 0.005) diff++; maxd = Math.max(maxd, d); }
      res.contrastSameAsFlat = { nodesDiffering: diff, maxDiff: +maxd.toFixed(3) };
    }
    delete res.contrast_self.per; if (res.contrast_flat) delete res.contrast_flat.per;
    res.outside = outside.length;
    await ctx.close();
    fs.writeFileSync(path.join(__dirname, `measure-${page}-${v}-${w}.json`), JSON.stringify(res, null, 1));
    console.log(JSON.stringify({ item, textSha: res.textSha.slice(0, 12), nodes: res.textNodes, ground: res.ground, cs: res.contrast_self && { min: res.contrast_self.min, below45: res.contrast_self.below45, n: res.contrast_self.nodes }, cf: res.contrast_flat && res.contrast_flat.min, same: res.contrastSameAsFlat }));
  }
  await b.close();
})();
