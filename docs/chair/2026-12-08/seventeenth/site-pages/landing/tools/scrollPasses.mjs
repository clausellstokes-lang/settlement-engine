#!/usr/bin/env node
// scrollPasses.mjs: A COPY OF THE SITE GROUND'S scrollCost.mjs (site-ground/tools, SITE-GROUND 1) whose counting is NOT
// changed (CPU slowed four times; 30 px a frame by requestAnimationFrame from top to foot, three passes a run; a frame
// interval over 25 ms is a dropped frame; raster tasks from a devtools.timeline trace). It adds only: each frame's
// interval kept with its pass and its place in the pass (so each dropped frame is named), and --hold-film (every request for a video file refused, so the
// film behind the landing stays at its stills floor in every build alike; the page itself is the motion page a desk
// visitor gets, its height unchanged). SITE-PAGE LANDING 5.
//
//   node scrollPasses.mjs --base http://localhost:4182 --route /home --width 1440 --runs 1 [--hold-film] [--label tip]
//
// One JSON line a run: frames, dropped, rasterMs, rasterMsPerFrame, and per pass: frames, the places of its dropped
// frames (0-based), the drops among its first four frames, the drops after its fourth frame.
import { chromium, openPage, args } from '../../../site-ground/tools/lib/open.mjs';
const a = args(process.argv.slice(2), { base: 'http://localhost:4182', route: '/home', width: 1440, runs: 1 });
const b = await chromium.launch();
for (let run = 1; run <= +a.runs; run++) {
  const { ctx, p } = await openPage(b, a);
  const refused = [];
  if (a['hold-film']) await p.route(/\.(mp4|webm|mov)(\?|$)/, (r) => { refused.push(r.request().url()); return r.abort(); });
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
  const pageHeight = await p.evaluate(() => document.documentElement.scrollHeight);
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
  const rasterMs = raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000;
  const fr = passes.flat();
  const per = passes.map((iv, i) => { const places = iv.map((x, j) => (x > 25 ? j : -1)).filter((j) => j >= 0);
    return { pass: i + 1, frames: iv.length, rest: Math.max(0, iv.length - 4), dropped: places, startDrops: places.filter((j) => j < 4).length, restDrops: places.filter((j) => j >= 4).length }; });
  console.log(JSON.stringify({ label: a.label || null, route: a.route, width: +a.width, holdFilm: !!a['hold-film'], videosRefused: refused.length, run, pageHeight, frames: fr.length, dropped: fr.filter((x) => x > 25).length,
    rasterTasks: raster.length, rasterMs: +rasterMs.toFixed(1), rasterMsPerFrame: +(rasterMs / fr.length).toFixed(3), passes: per }));
  await ctx.close();
}
await b.close();
