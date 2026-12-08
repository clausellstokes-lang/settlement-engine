#!/usr/bin/env node
// scrollCostByPass.mjs: A COPY of site-ground/tools/scrollCost.mjs (the chair's ruling (A), 2026-12-08 22:42 UTC) that
// NAMES what that tool already counts. The scroll, the throttle, the trace and the 25 ms rule are the tool's, unchanged;
// the copy only remembers, for each frame interval, its pass (1 to 3) and its place in the pass (1 = the first interval
// after the pass's scrollTo(0, 0) and one frame), and prints beside the tool's line: framesByPass, droppedAt (each
// dropped frame as [pass, place]), droppedFirst4 (dropped at places 1 to 4), droppedRest and framesRest (places 5 on),
// rasterMsPerFrame (rasterMs / frames).
import { chromium, openPage, forceWash, args } from '../../../site-ground/tools/lib/open.mjs';
const a = args(process.argv.slice(2), { base: 'http://localhost:4180', route: '/terms', width: 1440, runs: 3 });
const b = await chromium.launch();
for (let run = 1; run <= +a.runs; run++) {
  const { ctx, p } = await openPage(b, a);
  if (a['force-wash']) { const [name, sheet] = String(a['force-wash']).split(':'); await forceWash(p, { name, sheet, css: String(a.css || '').split(',').filter(Boolean) }); }
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
  await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
  const frAt = await p.evaluate(async () => {
    const iv = []; const at = [];
    for (let pass = 0; pass < 3; pass++) {
      window.scrollTo(0, 0);
      await new Promise((r) => requestAnimationFrame(r));
      let last = performance.now(); let place = 0;
      await new Promise((res) => { const step = (t) => { iv.push(t - last); at.push([pass + 1, ++place]); last = t; const before = scrollY; window.scrollBy(0, 30); if (scrollY === before) return res(); requestAnimationFrame(step); }; requestAnimationFrame(step); });
    }
    return { iv, at };
  });
  const { iv: fr, at } = frAt;
  const buf = await b.stopTracing();
  const ev = JSON.parse(buf.toString()).traceEvents || [];
  const paint = ev.filter((e) => e.name === 'Paint' && e.ph === 'X');
  const raster = ev.filter((e) => /RasterTask/.test(e.name) && e.ph === 'X');
  const s = fr.slice().sort((x, y) => x - y);
  console.log(JSON.stringify({ route: a.route, width: +a.width, wash: a['force-wash'] || null, run, frames: fr.length, dropped: fr.filter((x) => x > 25).length,
    medianMs: +s[Math.floor(s.length / 2)].toFixed(1), p95Ms: +s[Math.floor(s.length * 0.95)].toFixed(1),
    paints: paint.length, paintMs: +(paint.reduce((t, e) => t + (e.dur || 0), 0) / 1000).toFixed(1),
    rasterTasks: raster.length, rasterMs: +(raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000).toFixed(1),
    rasterMsPerFrame: +(raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000 / fr.length).toFixed(2),
    framesByPass: [1, 2, 3].map((q) => at.filter(([x]) => x === q).length),
    droppedAt: at.filter((_, i) => fr[i] > 25),
    droppedFirst4: at.filter(([, k], i) => k <= 4 && fr[i] > 25).length,
    droppedRest: at.filter(([, k], i) => k > 4 && fr[i] > 25).length,
    framesRest: at.filter(([, k]) => k > 4).length }));
  await ctx.close();
}
await b.close();
