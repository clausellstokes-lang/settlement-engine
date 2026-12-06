// perf.cjs: scroll cost, old against new, with the processor slowed four times (CDP Emulation.setCPUThrottlingRate 4).
// The page is scrolled 30 px a frame by requestAnimationFrame from top to foot, three passes; recorded: frame intervals
// (frames over 25 ms counted as dropped), and from a devtools.timeline trace the Paint events (count, total ms) and
// the raster tasks. usage: node perf.cjs <page:variant:width,...>
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { openPage } = require('./cap.cjs');
(async () => {
  const b = await chromium.launch();
  for (const item of process.argv[2].split(',')) {
    const [page, v, w0] = item.split(':');
    const { ctx, p } = await openPage(b, page, v, +w0, 1);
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
    const dropped = fr.filter((x) => x > 25).length;
    const s = fr.slice().sort((a, c) => a - c);
    console.log(JSON.stringify({ item, frames: fr.length, dropped, medianMs: +s[Math.floor(s.length / 2)].toFixed(1), p95Ms: +s[Math.floor(s.length * 0.95)].toFixed(1),
      paints: paint.length, paintMs: +(paint.reduce((t, e) => t + (e.dur || 0), 0) / 1000).toFixed(1), rasterTasks: raster.length, rasterMs: +(raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000).toFixed(1) }));
    await ctx.close();
  }
  await b.close();
})();
