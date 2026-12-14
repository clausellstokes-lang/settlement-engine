#!/usr/bin/env node
// scrollFrames.mjs: THE COST OF SCROLLING, EACH DROPPED FRAME NAMED (SITE-PAGE SIGNIN 4, for the chair's ruling (A) of
// 2026-12-08 22:42 UTC). A copy of scrollCost.mjs beside it that COUNTS NOTHING NEW: the same slowing (CDP
// Emulation.setCPUThrottlingRate 4), the same scroll (30 px a frame by requestAnimationFrame, top to foot, three passes
// a run), the same mark of a dropped frame (an interval over 25 ms), the same trace. It only also says, for each pass,
// how many frames it had and the place of each dropped one, so the ruling's three readings can be taken:
//   (i)  raster ms a frame = rasterMs / frames;
//   (ii) the rest of a pass: frames after the fourth of each pass, and the dropped among them;
//   (iii) the start of a pass: dropped among the first four frames of each pass.
// Frames are numbered from 1 within their pass (f1 is the first interval of the pass); passes from 0.
//
//   node scrollFrames.mjs --base http://localhost:4180 --route /terms --width 1440 [--runs 3] [--label tip]
// One JSON line a run (the line of scrollCost.mjs, plus label, passes, drops, head, rest).
import { chromium, openPage, args } from './lib/open.mjs';
const a = args(process.argv.slice(2), { base: 'http://localhost:4180', route: '/terms', width: 1440, runs: 3, label: '' });
const HEAD = 4;
const b = await chromium.launch();
for (let run = 1; run <= +a.runs; run++) {
  const { ctx, p } = await openPage(b, a);
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
  await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
  const byPass = await p.evaluate(async () => {
    const out = [];
    for (let pass = 0; pass < 3; pass++) {
      const iv = [];
      window.scrollTo(0, 0);
      await new Promise((r) => requestAnimationFrame(r));
      let last = performance.now();
      await new Promise((res) => { const step = (t) => { iv.push(t - last); last = t; const before = scrollY; window.scrollBy(0, 30); if (scrollY === before) return res(); requestAnimationFrame(step); }; requestAnimationFrame(step); });
      out.push(iv);
    }
    return out;
  });
  const buf = await b.stopTracing();
  const ev = JSON.parse(buf.toString()).traceEvents || [];
  const paint = ev.filter((e) => e.name === 'Paint' && e.ph === 'X');
  const raster = ev.filter((e) => /RasterTask/.test(e.name) && e.ph === 'X');
  const fr = byPass.flat();
  const s = fr.slice().sort((x, y) => x - y);
  const drops = []; let headFrames = 0, headDropped = 0, restFrames = 0, restDropped = 0;
  byPass.forEach((iv, pi) => iv.forEach((x, fi) => {
    const inHead = fi < HEAD;
    if (inHead) headFrames++; else restFrames++;
    if (x > 25) { drops.push(`p${pi}f${fi + 1}:${x.toFixed(0)}`); if (inHead) headDropped++; else restDropped++; }
  }));
  const rasterMs = raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000;
  console.log(JSON.stringify({ label: a.label || null, route: a.route, width: +a.width, run, frames: fr.length, dropped: fr.filter((x) => x > 25).length,
    medianMs: +s[Math.floor(s.length / 2)].toFixed(1), p95Ms: +s[Math.floor(s.length * 0.95)].toFixed(1),
    paints: paint.length, paintMs: +(paint.reduce((t, e) => t + (e.dur || 0), 0) / 1000).toFixed(1),
    rasterTasks: raster.length, rasterMs: +rasterMs.toFixed(1), rasterMsPerFrame: +(rasterMs / fr.length).toFixed(2),
    passes: byPass.map((iv) => iv.length), head: { frames: headFrames, dropped: headDropped }, rest: { frames: restFrames, dropped: restDropped }, drops }));
  await ctx.close();
}
await b.close();
