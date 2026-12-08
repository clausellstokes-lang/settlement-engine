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
//
// OPTIONS OF SITE-GROUND 6 (unit 3; every one off by default, and the COUNTING is the same with or without them):
//   --save <file>   write each run's frame intervals (and the line's trace figures) to a run file, one JSON a run;
//   --from <file>   no browser: print the lines again from a run file (the same counts, from the same frames);
//   --frames        NAME every dropped frame by pass and place in the pass (`p2#5:41.3` = pass 2, its 5th frame, 41.3
//                   ms) and give each line the figures of point 4 (the chair, 2026-12-08 22:42 UTC);
//   --ref <url>[,<url>]  the page's reference(s) (a full URL each: the page's own base, or /terms and /pricing as they
//                   stand), run TURN ABOUT with the page in the one sitting; with --frames, the three readings of
//                   point 4 are printed at the end, each with its counts and frames, page beside reference;
//   --ref-kind base|accepted  how (ii) reads: against the page's own base (no more than twice) or against the
//                   accepted pages (no more than the worse of them). Default base.
import { chromium, openPage, forceWash, args } from './lib/open.mjs';
const a = args(process.argv.slice(2), { base: 'http://localhost:4180', route: '/terms', width: 1440, runs: 3 });
import { readFileSync, appendFileSync } from 'node:fs';
const START = 4; // point 4: "the first four frames of each pass"
function line(r, named) {
  const fr = r.iv;
  const s = fr.slice().sort((x, y) => x - y);
  const out = { route: r.route, width: r.width, wash: r.wash, run: r.run, frames: fr.length, dropped: fr.filter((x) => x > 25).length,
    medianMs: +s[Math.floor(s.length / 2)].toFixed(1), p95Ms: +s[Math.floor(s.length * 0.95)].toFixed(1),
    paints: r.paints, paintMs: r.paintMs, rasterTasks: r.rasterTasks, rasterMs: r.rasterMs };
  if (!named) return out;
  // place in the pass: the k-th interval of a pass is its k-th frame (1-based)
  const place = []; let k = 0;
  r.ps.forEach((p, i) => { k = i > 0 && r.ps[i - 1] === p ? k + 1 : 1; place.push(k); });
  const names = []; let startF = 0, startD = 0, restF = 0, restD = 0;
  fr.forEach((x, i) => {
    const start = place[i] <= START;
    if (start) startF++; else restF++;
    if (x > 25) { names.push(`p${r.ps[i] + 1}#${place[i]}:${x.toFixed(1)}`); if (start) startD++; else restD++; }
  });
  const passes = new Set(r.ps).size;
  return { ...out, named: names, namedCount: names.length, passes, start: { frames: startF, dropped: startD, perPass: +(startD / passes).toFixed(2) },
    rest: { frames: restF, dropped: restD, share: +(restD / Math.max(restF, 1)).toFixed(4) }, rasterMsPerFrame: +(r.rasterMs / fr.length).toFixed(3) };
}
async function runOnce(b, opt, run) {
  const { ctx, p } = await openPage(b, opt);
  if (opt['force-wash']) { const [name, sheet] = String(opt['force-wash']).split(':'); await forceWash(p, { name, sheet, css: String(opt.css || '').split(',').filter(Boolean) }); }
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
  await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
  const { iv: fr, ps } = await p.evaluate(async () => {
    const iv = []; const ps = [];
    for (let pass = 0; pass < 3; pass++) {
      window.scrollTo(0, 0);
      await new Promise((r) => requestAnimationFrame(r));
      let last = performance.now();
      await new Promise((res) => { const step = (t) => { iv.push(t - last); ps.push(pass); last = t; const before = scrollY; window.scrollBy(0, 30); if (scrollY === before) return res(); requestAnimationFrame(step); }; requestAnimationFrame(step); });
    }
    return { iv, ps };
  });
  const buf = await b.stopTracing();
  const ev = JSON.parse(buf.toString()).traceEvents || [];
  const paint = ev.filter((e) => e.name === 'Paint' && e.ph === 'X');
  const raster = ev.filter((e) => /RasterTask/.test(e.name) && e.ph === 'X');
  await ctx.close();
  return { route: opt.route, width: +opt.width, wash: opt['force-wash'] || null, run, base: opt.base, iv: fr, ps,
    paints: paint.length, paintMs: +(paint.reduce((t, e) => t + (e.dur || 0), 0) / 1000).toFixed(1),
    rasterTasks: raster.length, rasterMs: +(raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000).toFixed(1) };
}
const refs = a.ref ? String(a.ref).split(',').map((u) => { const x = new URL(u); return { base: x.origin, route: x.pathname }; }) : [];
const runs = []; // { who: 'page' | 'ref:<i>', r }
if (a.from) {
  for (const l of readFileSync(String(a.from), 'utf8').split('\n').filter(Boolean)) runs.push(JSON.parse(l));
} else {
  const b = await chromium.launch();
  for (let run = 1; run <= +a.runs; run++) {
    // turn about: the page, then each reference, in every run of the one sitting
    for (const [who, opt] of [['page', a], ...refs.map((x, i) => [`ref:${i}`, { ...a, ...x, 'force-wash': undefined }])]) {
      const r = { who, r: await runOnce(b, opt, run) };
      runs.push(r);
      if (a.save) appendFileSync(String(a.save), JSON.stringify(r) + '\n');
    }
  }
  await b.close();
}
for (const { who, r } of runs) console.log(JSON.stringify(who === 'page' ? line(r, !!a.frames) : { ref: `${r.base}${r.route}`, ...line(r, !!a.frames) }));
if (a.frames && runs.some((x) => x.who !== 'page')) {
  const L = (who) => runs.filter((x) => x.who === who).map((x) => line(x.r, true));
  const page = L('page');
  const refL = [...new Set(runs.map((x) => x.who).filter((w) => w !== 'page'))].map((w) => ({ name: `${runs.find((x) => x.who === w).r.base}${runs.find((x) => x.who === w).r.route}`, ls: L(w) }));
  const worst = (ls, f) => ls.reduce((m, x) => (f(x) > f(m) ? x : m));
  const middle = (ls, f) => ls.slice().sort((x, y) => f(x) - f(y))[Math.floor((ls.length - 1) / 2)];
  const fig = (x) => ({ run: x.run, frames: x.frames, dropped: x.dropped, named: x.named });
  // (i) raster time a frame, worst run, against the worse reference's worst run x 1.25
  const r1p = worst(page, (x) => x.rasterMsPerFrame);
  const r1r = refL.map((R) => ({ name: R.name, w: worst(R.ls, (x) => x.rasterMsPerFrame) })).reduce((m, x) => (x.w.rasterMsPerFrame > m.w.rasterMsPerFrame ? x : m));
  console.log(JSON.stringify({ reading: '(i) raster time a frame', page: { msPerFrame: r1p.rasterMsPerFrame, rasterMs: r1p.rasterMs, ...fig(r1p) },
    reference: { of: r1r.name, msPerFrame: r1r.w.rasterMsPerFrame, rasterMs: r1r.w.rasterMs, ...fig(r1r.w) },
    pass: r1p.rasterMsPerFrame <= 1.25 * r1r.w.rasterMsPerFrame }));
  // (ii) the rest of a pass: share of dropped frames after the fourth frame of each pass, worst run
  const r2p = worst(page, (x) => x.rest.share);
  const r2r = refL.map((R) => ({ name: R.name, w: worst(R.ls, (x) => x.rest.share) })).reduce((m, x) => (x.w.rest.share > m.w.rest.share ? x : m));
  const kind = a['ref-kind'] === 'accepted' ? 'accepted' : 'base';
  const bound = kind === 'base' ? 2 * r2r.w.rest.share : r2r.w.rest.share;
  console.log(JSON.stringify({ reading: '(ii) the rest of a pass', against: kind, page: { ...r2p.rest, ...fig(r2p) }, reference: { of: r2r.name, ...r2r.w.rest, ...fig(r2r.w) },
    bound: +bound.toFixed(4), pass: r2p.rest.dropped <= 1 || r2p.rest.share <= bound }));
  // (iii) the start of a pass: dropped a pass among the first four frames, middle run
  const r3p = middle(page, (x) => x.start.perPass);
  const r3r = refL.map((R) => ({ name: R.name, m: middle(R.ls, (x) => x.start.perPass) })).reduce((m, x) => (x.m.start.perPass > m.m.start.perPass ? x : m));
  console.log(JSON.stringify({ reading: '(iii) the start of a pass', page: { ...r3p.start, ...fig(r3p) }, reference: { of: r3r.name, ...r3r.m.start, ...fig(r3r.m) },
    pass: r3p.start.perPass <= r3r.m.start.perPass }));
}
