#!/usr/bin/env node
// scrollSplit.mjs (PAGE CHECK READING, the seventeenth chair): THE SCROLL PROOF AS T-50 RE-RULED IT, READ OFF THE SAME
// COUNTING AS site-ground/tools/scrollCost.mjs (whose counting no seat changes): the processor slowed four times, the
// page scrolled 30 px a frame by requestAnimationFrame from top to foot, three passes a run, a frame interval over
// 25 ms a dropped frame, raster tasks from a devtools.timeline trace; the page opened by the same lib/open.mjs. What it
// adds is only OUTPUT: each pass's intervals are kept apart, so a run reports (i) raster ms a frame, (ii) the frames
// after the fourth of each pass and how many of them dropped, (iii) the first four frames of each pass and how many
// dropped. Turn about: --routes "A,B" with --bases "urlA,urlB" runs A then B, --runs times. One JSON line a run.
//
//   node scrollSplit.mjs --bases http://localhost:4281,http://localhost:4282 --routes /about/guide,/about/guide
//                        --labels base,tip --width 1440 --runs 3
import { chromium, openPage, args } from '../../site-ground/tools/lib/open.mjs';
const a = args(process.argv.slice(2), { width: 1440, runs: 3 });
const bases = String(a.bases).split(','); const routes = String(a.routes).split(','); const labels = String(a.labels).split(',');
const b = await chromium.launch();
for (let run = 1; run <= +a.runs; run++) {
  for (let k = 0; k < bases.length; k++) {
    const { ctx, p } = await openPage(b, { base: bases[k], route: routes[k], width: a.width });
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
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
    const ev = JSON.parse((await b.stopTracing()).toString()).traceEvents || [];
    const raster = ev.filter((e) => /RasterTask/.test(e.name) && e.ph === 'X');
    const all = passes.flat(); const d = (xs) => xs.filter((x) => x > 25).length;
    const start = passes.flatMap((iv) => iv.slice(0, 4)); const rest = passes.flatMap((iv) => iv.slice(4));
    const rasterMs = raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000;
    console.log(JSON.stringify({ label: labels[k], route: routes[k], width: +a.width, run, frames: all.length, dropped: d(all),
      startFrames: start.length, startDropped: d(start), startDroppedByPass: passes.map((iv) => d(iv.slice(0, 4))),
      restFrames: rest.length, restDropped: d(rest), restShare: +(d(rest) / rest.length).toFixed(4),
      rasterMs: +rasterMs.toFixed(1), rasterMsPerFrame: +(rasterMs / all.length).toFixed(2) }));
    await ctx.close();
  }
}
await b.close();
