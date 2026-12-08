#!/usr/bin/env node
// scrollPasses.mjs: a COPY of site-ground's scrollCost.mjs (SITE-PAGE COMPENDIUM 6, by the chair's ruling (A) of
// 2026-12-08 22:42 UTC). Its counting is the tool's, unchanged: the processor slowed four times, the page scrolled
// 30 px a frame by requestAnimationFrame from top to foot, three passes a run, a frame interval over 25 ms a dropped
// frame, Paint and raster tasks read from a devtools.timeline trace. What it adds is only a NAME for each dropped
// frame: its pass (1 to 3) and its place in that pass (1 = the pass's first frame), so the first four frames of a
// pass and the rest of it can be read apart. It also says the page's height in screens.
//
//   node scrollPasses.mjs --targets <url>,<url>[,...] --width 1440 [--runs 3]
//
// ONE SITTING: run 1 of every target, then run 2 of every target, and so on (the targets turn about).
// One JSON line a target a run.
import { chromium, openPage, args } from '../../../site-ground/tools/lib/open.mjs';
const a = args(process.argv.slice(2), { width: 1440, runs: 3 });
const targets = String(a.targets).split(',').filter(Boolean);
const b = await chromium.launch();
for (let run = 1; run <= +a.runs; run++) {
  for (const url of targets) {
    const u = new URL(url);
    const { ctx, p } = await openPage(b, { base: u.origin, route: u.pathname, width: a.width });
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
    const screens = await p.evaluate(() => +(document.documentElement.scrollHeight / innerHeight).toFixed(2));
    await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
    const passes = await p.evaluate(async () => {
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
    const raster = ev.filter((e) => /RasterTask/.test(e.name) && e.ph === 'X');
    const paint = ev.filter((e) => e.name === 'Paint' && e.ph === 'X');
    const fr = passes.flat();
    const rasterMs = raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000;
    const named = passes.map((iv) => iv.map((x, i) => (x > 25 ? i + 1 : 0)).filter(Boolean));
    const head = passes.map((iv) => iv.slice(0, 4));
    const rest = passes.map((iv) => iv.slice(4));
    console.log(JSON.stringify({ url, width: +a.width, run, screens, frames: fr.length, dropped: fr.filter((x) => x > 25).length,
      paints: paint.length, rasterTasks: raster.length, rasterMs: +rasterMs.toFixed(1), rasterMsPerFrame: +(rasterMs / fr.length).toFixed(3),
      headFrames: head.flat().length, headDropped: head.flat().filter((x) => x > 25).length,
      headDroppedPerPass: head.map((iv) => iv.filter((x) => x > 25).length),
      restFrames: rest.flat().length, restDropped: rest.flat().filter((x) => x > 25).length,
      droppedAt: named.map((places, i) => `pass ${i + 1}: ${places.join(' ') || '-'}`).join('; ') }));
    await ctx.close();
  }
}
await b.close();
