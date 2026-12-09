#!/usr/bin/env node
// scrollCostByPass.mjs (copied by PAPER COST 1 from lane/site-page-pricing-2026-12-08 at eb4ddd78a, import path only changed; SITE-PAGE PRICING 6): a COPY of site-ground/tools/scrollCost.mjs, its counting unchanged (the
// same throttle, the same 30 px a frame, three passes, a frame interval over 25 ms is a dropped frame, the same trace
// sums). It only NAMES what the tool counts: each frame interval is kept with its pass and its place in that pass
// (place 0 is the first interval of the pass), and the line adds: drops (each dropped frame as [pass, place, ms]),
// startFrames/startDropped (places 0 to 3 of each pass) and restFrames/restDropped (places 4 on), rasterMsPerFrame.
// The chair's ruling (A) of 2026-12-08 22:42 UTC reads these.
import { chromium, openPage, forceWash, args } from '../../site-ground/tools/lib/open.mjs';
const a = args(process.argv.slice(2), { base: 'http://localhost:4180', route: '/terms', width: 1440, runs: 3 });
const b = await chromium.launch();
for (let run = 1; run <= +a.runs; run++) {
  const { ctx, p } = await openPage(b, a);
  if (process.env.PLANT) await p.addStyleTag({ content: process.env.PLANT }); // SITE-PAGE PRICING 7: a diagnostic sheet, the counting unchanged
  if (a['force-wash']) { const [name, sheet] = String(a['force-wash']).split(':'); await forceWash(p, { name, sheet, css: String(a.css || '').split(',').filter(Boolean) }); }
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
  await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
  const frs = await p.evaluate(async () => {
    const iv = []; const at = [];
    for (let pass = 0; pass < 3; pass++) { let place = 0;
      window.scrollTo(0, 0);
      await new Promise((r) => requestAnimationFrame(r));
      let last = performance.now();
      await new Promise((res) => { const step = (t) => { iv.push(t - last); at.push([pass, place++]); last = t; const before = scrollY; window.scrollBy(0, 30); if (scrollY === before) return res(); requestAnimationFrame(step); }; requestAnimationFrame(step); });
    }
    return { iv, at };
  });
  const { iv: fr, at } = frs;
  const buf = await b.stopTracing();
  const ev = JSON.parse(buf.toString()).traceEvents || [];
  const paint = ev.filter((e) => e.name === 'Paint' && e.ph === 'X');
  const raster = ev.filter((e) => /RasterTask/.test(e.name) && e.ph === 'X');
  const s = fr.slice().sort((x, y) => x - y);
  console.log(JSON.stringify({ route: a.route, width: +a.width, wash: a['force-wash'] || null, run, frames: fr.length, dropped: fr.filter((x) => x > 25).length,
    medianMs: +s[Math.floor(s.length / 2)].toFixed(1), p95Ms: +s[Math.floor(s.length * 0.95)].toFixed(1),
    paints: paint.length, paintMs: +(paint.reduce((t, e) => t + (e.dur || 0), 0) / 1000).toFixed(1),
    rasterTasks: raster.length, rasterMs: +(raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000).toFixed(1),
    rasterMsPerFrame: +(raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000 / fr.length).toFixed(3),
    startFrames: at.filter(([, k]) => k < 4).length, startDropped: fr.filter((x, i) => x > 25 && at[i][1] < 4).length,
    restFrames: at.filter(([, k]) => k >= 4).length, restDropped: fr.filter((x, i) => x > 25 && at[i][1] >= 4).length,
    drops: fr.map((x, i) => [at[i][0], at[i][1], +x.toFixed(1)]).filter((d) => d[2] > 25) }));
  await ctx.close();
}
await b.close();
