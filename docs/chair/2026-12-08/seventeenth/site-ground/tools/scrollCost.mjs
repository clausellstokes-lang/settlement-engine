#!/usr/bin/env node
// scrollCost.mjs: THE COST OF SCROLLING (SITE-GROUND 1; from the sixteenth chair's wash/work/perf.cjs, the measure
// the wash's cost was ruled on: W-63, "1 to 27 of 327 with the paper as its own layer, against today's 0 to 14").
//
//   node scrollCost.mjs --base http://localhost:4180 --route /terms --width 1440 [--runs 3]
//                       [--force-wash name:sheet --css a.css,b.css]
//
// The processor is slowed four times (CDP Emulation.setCPUThrottlingRate 4); the page is scrolled 30 px a frame by
// requestAnimationFrame from top to foot, three passes a run; a frame interval over 25 ms is a dropped frame. From a
// devtools.timeline trace: Paint events (count, total ms) and raster tasks (count, total ms). One JSON line a run.
import { chromium, openPage, forceWash, args } from './lib/open.mjs';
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
    for (let pass = 0; pass < 3; pass++) {
      window.scrollTo(0, 0);
      await new Promise((r) => requestAnimationFrame(r));
      let last = performance.now();
      await new Promise((res) => { const step = (t) => { iv.push(t - last); last = t; const before = scrollY; window.scrollBy(0, 30); if (scrollY === before) return res(); requestAnimationFrame(step); }; requestAnimationFrame(step); });
    }
    return iv;
  });
  const buf = await b.stopTracing();
  const ev = JSON.parse(buf.toString()).traceEvents || [];
  const paint = ev.filter((e) => e.name === 'Paint' && e.ph === 'X');
  const raster = ev.filter((e) => /RasterTask/.test(e.name) && e.ph === 'X');
  const s = fr.slice().sort((x, y) => x - y);
  console.log(JSON.stringify({ route: a.route, width: +a.width, wash: a['force-wash'] || null, run, frames: fr.length, dropped: fr.filter((x) => x > 25).length,
    medianMs: +s[Math.floor(s.length / 2)].toFixed(1), p95Ms: +s[Math.floor(s.length * 0.95)].toFixed(1),
    paints: paint.length, paintMs: +(paint.reduce((t, e) => t + (e.dur || 0), 0) / 1000).toFixed(1),
    rasterTasks: raster.length, rasterMs: +(raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000).toFixed(1) }));
  await ctx.close();
}
await b.close();
