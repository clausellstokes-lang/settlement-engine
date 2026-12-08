#!/usr/bin/env node
// scrollCostPasses.mjs: A COPY of site-ground/tools/scrollCost.mjs (SITE-PAGE GALLERY 4, the chair's scroll proof of
// 2026-12-08 22:42 UTC). The counting is the tool's, unchanged: the processor slowed four times, 30 px a frame by
// requestAnimationFrame, three passes a run, a frame interval over 25 ms a dropped frame, Paint and raster from the
// trace. What it adds is only names for what the tool already counts: the pass of each interval, so every dropped
// frame is written as [pass, place, ms] (place 1 is the pass's first frame), and the split the ruling reads: the
// first four frames of each pass (`start`) and the frames after the fourth (`rest`); with raster ms a frame.
//
//   node --import ./docs/chair/2026-12-08/seventeenth/site-pages/gallery/tools/withMockBackend.mjs \
//     docs/chair/2026-12-08/seventeenth/site-pages/gallery/tools/scrollCostPasses.mjs --base http://localhost:4183 --route /gallery --width 1440 --runs 1 [--label tip]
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
  const fr = await p.evaluate(async () => {
    const iv = [];
    for (let pass = 0; pass < 3; pass++) { iv.push({ pass }); // a pass marker, removed below
      window.scrollTo(0, 0);
      await new Promise((r) => requestAnimationFrame(r));
      let last = performance.now();
      await new Promise((res) => { const step = (t) => { iv.push(t - last); last = t; const before = scrollY; window.scrollBy(0, 30); if (scrollY === before) return res(); requestAnimationFrame(step); }; requestAnimationFrame(step); });
    }
    return iv;
  });
  const passOf = []; const frs = []; let cur = 0;
  for (const x of fr) { if (typeof x === 'object') { cur = x.pass + 1; continue; } passOf.push(cur); frs.push(x); }
  fr.length = 0; fr.push(...frs);
  const placeOf = []; { const seen = {}; for (const ps of passOf) { seen[ps] = (seen[ps] || 0) + 1; placeOf.push(seen[ps]); } }
  const buf = await b.stopTracing();
  const ev = JSON.parse(buf.toString()).traceEvents || [];
  const paint = ev.filter((e) => e.name === 'Paint' && e.ph === 'X');
  const raster = ev.filter((e) => /RasterTask/.test(e.name) && e.ph === 'X');
  const s = fr.slice().sort((x, y) => x - y);
  console.log(JSON.stringify({ route: a.route, width: +a.width, wash: a['force-wash'] || null, run, frames: fr.length, dropped: fr.filter((x) => x > 25).length,
    medianMs: +s[Math.floor(s.length / 2)].toFixed(1), p95Ms: +s[Math.floor(s.length * 0.95)].toFixed(1),
    paints: paint.length, paintMs: +(paint.reduce((t, e) => t + (e.dur || 0), 0) / 1000).toFixed(1),
    rasterTasks: raster.length, rasterMs: +(raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000).toFixed(1),
    label: a.label || null,
    rasterMsPerFrame: +(raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000 / fr.length).toFixed(3),
    passFrames: [1, 2, 3].map((ps) => passOf.filter((x) => x === ps).length),
    startFrames: placeOf.filter((pl) => pl <= 4).length,
    startDropped: fr.filter((x, i) => x > 25 && placeOf[i] <= 4).length,
    startDroppedByPass: [1, 2, 3].map((ps) => fr.filter((x, i) => x > 25 && placeOf[i] <= 4 && passOf[i] === ps).length),
    restFrames: placeOf.filter((pl) => pl > 4).length,
    restDropped: fr.filter((x, i) => x > 25 && placeOf[i] > 4).length,
    droppedAt: fr.map((x, i) => [passOf[i], placeOf[i], +x.toFixed(1)]).filter((d) => d[2] > 25) }));
  await ctx.close();
}
await b.close();
