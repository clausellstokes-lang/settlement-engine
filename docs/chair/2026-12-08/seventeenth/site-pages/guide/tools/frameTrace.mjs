#!/usr/bin/env node
// frameTrace.mjs (SITE-PAGE GUIDE 5, the seventeenth chair; finding G-3): WHAT IS RASTERED AS A SCROLL PASS STARTS.
// The counting is scrollSplit.mjs's (PAGE CHECK READING), itself scrollCost.mjs's: the processor slowed four times, the
// page scrolled 30 px a frame by requestAnimationFrame from top to foot, three passes a run, an interval over 25 ms a
// dropped frame; a pass's first four frames apart. What it adds: (1) --off <variant> takes one thing off the page
// before the runs (by an injected rule: visibility hidden where the page's length must not move); (2) a mark at each of
// a pass's first five frames, so the trace's events in the window of the first four frames are summed by name (main
// thread and raster threads apart); (3) --layers: the compositor's layers at rest at the top (area, the element that
// owns each, why it is a layer) by the LayerTree domain, in a load of its own (never during a timed run).
// --all: every complete event of every thread in the window, by name (the top thirty).
//   node frameTrace.mjs --base http://localhost:4281 --route /about/guide --width 390 --runs 5 --off none [--layers]
import { chromium, openPage, args } from '../../../site-ground/tools/lib/open.mjs';
const a = args(process.argv.slice(2), { width: 390, runs: 5, off: 'none' });
// One thing off at a time. `sec:i-j` hides the sheet's children i..j (1-based, visibility: the length holds).
const OFF = {
  none: '',
  'paper-mask': '.page-wash main#main-content::before{-webkit-mask:none!important;mask:none!important}',
  'paper-will-change': '.page-wash main#main-content::before{will-change:auto!important}',
  'paper-off': '.page-wash main#main-content::before{content:none!important}',
  painting: '.page-wash.parchment-bg{background-image:none!important}',
  header: 'header, nav[aria-label="Primary"]{visibility:hidden!important}',
  fabs: 'div:has(> button[aria-label^="Scroll to"]){visibility:hidden!important}',
};
function offCss(v) {
  const m = /^sec:(\d+)-(\d+)$/.exec(v);
  if (m) { const out = []; for (let i = +m[1]; i <= +m[2]; i++) out.push(`.sg-sheet > :nth-child(${i})`); return `${out.join(',')}{visibility:hidden!important}`; }
  if (v.startsWith('css:')) return v.slice(4);
  if (!(v in OFF)) throw new Error(`unknown --off ${v}`);
  return OFF[v];
}
const css = offCss(String(a.off));
const b = await chromium.launch();
if (a.layers) {
  const { ctx, p } = await openPage(b, { base: a.base, route: a.route, width: a.width });
  if (css) await p.addStyleTag({ content: css });
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(600);
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('DOM.getDocument', { depth: -1 });
  let layers = null;
  cdp.on('LayerTree.layerTreeDidChange', (e) => { if (e.layers) layers = e.layers; });
  await cdp.send('LayerTree.enable');
  await p.evaluate(() => window.scrollBy(0, 1)); await p.waitForTimeout(300); await p.evaluate(() => window.scrollBy(0, -1)); await p.waitForTimeout(600);
  const rows = [];
  for (const L of layers || []) {
    if (!L.drawsContent) continue;
    let owner = '(none)';
    if (L.backendNodeId) {
      try {
        const { node } = await cdp.send('DOM.describeNode', { backendNodeId: L.backendNodeId });
        const at = {}; for (let i = 0; i < (node.attributes || []).length; i += 2) at[node.attributes[i]] = node.attributes[i + 1];
        owner = node.pseudoType ? `::${node.pseudoType}`
          : node.nodeName.toLowerCase() + (at.id ? `#${at.id}` : '') + (at.class ? `.${at.class.trim().split(/\s+/).join('.')}` : '');
      } catch { owner = `backend ${L.backendNodeId}`; }
    }
    let why = [];
    try { why = (await cdp.send('LayerTree.compositingReasons', { layerId: L.layerId })).compositingReasonIds || []; } catch { /* none */ }
    rows.push({ layer: L.layerId, owner, w: L.width, h: L.height, area: Math.round(L.width * L.height), x: L.offsetX, y: L.offsetY, paints: L.paintCount, why: why.join(',') });
  }
  rows.sort((x, y) => y.area - x.area);
  console.log(JSON.stringify({ kind: 'layers', base: a.base, route: a.route, width: +a.width, off: a.off, docH: await p.evaluate(() => document.documentElement.scrollHeight), layers: rows }));
  await ctx.close(); await b.close(); process.exit(0);
}
for (let run = 1; run <= +a.runs; run++) {
  const { ctx, p } = await openPage(b, { base: a.base, route: a.route, width: a.width });
  if (css) await p.addStyleTag({ content: css });
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
  await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink.user_timing', 'cc', 'disabled-by-default-devtools.timeline.frame'] });
  const passes = await p.evaluate(async () => {
    const out = [];
    for (let pass = 0; pass < 3; pass++) {
      const iv = [];
      window.scrollTo(0, 0);
      performance.mark(`p${pass}f0`);
      await new Promise((r) => requestAnimationFrame(r));
      let last = performance.now(); let n = 0;
      await new Promise((res) => { const step = (t) => { iv.push(t - last); last = t; n++; if (n <= 4) performance.mark(`p${pass}f${n}`); const before = scrollY; window.scrollBy(0, 30); if (scrollY === before) return res(); requestAnimationFrame(step); }; requestAnimationFrame(step); });
      out.push(iv);
    }
    return out;
  });
  const ev = JSON.parse((await b.stopTracing()).toString()).traceEvents || [];
  const marks = {}; for (const e of ev) if (e.cat && e.cat.includes('blink.user_timing') && /^p\df\d$/.test(e.name) && (e.ph === 'R' || e.ph === 'I' || e.ph === 'n' || e.ph === 'b')) marks[e.name] ??= e.ts;
  // thread names
  const tn = {}; for (const e of ev) if (e.ph === 'M' && e.name === 'thread_name') tn[`${e.pid}:${e.tid}`] = e.args.name;
  const sums = {};
  for (let pass = 0; pass < 3; pass++) {
    const t0 = marks[`p${pass}f0`], t1 = marks[`p${pass}f4`];
    if (t0 == null || t1 == null) continue;
    for (const e of ev) {
      if (e.ph !== 'X' || !e.dur || e.ts < t0 || e.ts > t1) continue;
      const th = tn[`${e.pid}:${e.tid}`] || '?';
      const k = `${th.replace(/\d+$/, '')}|${e.name}`;
      sums[k] = (sums[k] || 0) + e.dur / 1000;
    }
  }
  const d = (xs) => xs.filter((x) => x > 25).length;
  const start = passes.flatMap((iv) => iv.slice(0, 4));
  const by = (re) => Object.entries(sums).filter(([k]) => re.test(k)).reduce((t, [, v]) => t + v, 0);
  const startRasterMs = +by(/\|RasterTask$/).toFixed(1); const startMainMs = +by(/^CrRendererMain\|RunTask$/).toFixed(1); const startPaintMs = +by(/^CrRendererMain\|Paint$/).toFixed(1);
  const top = Object.entries(sums).sort((x, y) => y[1] - x[1]).slice(0, a.all ? 30 : 10).map(([k, v]) => `${k}=${v.toFixed(1)}`);
  console.log(JSON.stringify({ off: a.off, width: +a.width, run, frames: passes.flat().length, dropped: d(passes.flat()),
    startDropped: d(start), byPass: passes.map((iv) => d(iv.slice(0, 4))), startMs: passes.map((iv) => iv.slice(0, 4).map((x) => Math.round(x))),
    startRasterMs, startMainMs, startPaintMs, ...(a.all ? { windowMs: top } : {}) }));
  await ctx.close();
}
await b.close();
