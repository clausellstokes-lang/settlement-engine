#!/usr/bin/env node
// clusterTrace.mjs (SITE-PAGE LANDING 8): what a build draws at frames 189 to 233 of a scroll pass (scrollPasses.mjs's
// stepping unchanged: CPU slowed four times, 30 px a frame, --hold-film always on). Prints the page's sections whose box
// meets the screen at those frames (document y), and, from a devtools trace of three passes, the main-thread and raster
// event time inside that window of frames, by event name, summed over the passes.
//   node clusterTrace.mjs --base http://localhost:4192 --label tip
import { chromium, openPage, args } from '../../../site-ground/tools/lib/open.mjs';
const a = args(process.argv.slice(2), { base: 'http://localhost:4192', route: '/home', width: 1440 });
const F0 = 189, F1 = 233, b = await chromium.launch();
const { ctx, p } = await openPage(b, a);
const refusedAt = []; await p.route(/\.(mp4|webm|mov)(\?|$)/, (r) => { refusedAt.push([Date.now(), r.request().url().split('/').pop()]); return r.abort(); });
const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
const sections = await p.evaluate(({ F0, F1 }) => {
  const lo = F0 * 30, hi = F1 * 30 + innerHeight;
  const els = [...document.querySelectorAll('main > *, section, [id], footer, header')];
  return els.map((e) => { const r = e.getBoundingClientRect(); return { tag: e.tagName.toLowerCase(), id: e.id || null, cls: (e.className && String(e.className).slice(0, 60)) || null,
    aria: e.getAttribute('aria-label'), top: Math.round(r.top + scrollY), h: Math.round(r.height), text: (e.innerText || '').trim().slice(0, 50).replace(/\s+/g, ' ') }; })
    .filter((s) => s.h > 0 && s.top < hi && s.top + s.h > lo && s.h < 4000);
}, { F0, F1 });
await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink.user_timing'] });
const iv = await p.evaluate(async ({ F0, F1 }) => {
  const all = [];
  for (let pass = 0; pass < 3; pass++) {
    window.scrollTo(0, 0); await new Promise((r) => requestAnimationFrame(r));
    let last = performance.now(), j = 0; const v = []; const wall = []; window.__wall = window.__wall || []; window.__wall.push(wall);
    await new Promise((res) => { const step = (t) => { wall.push(Date.now()); v.push(t - last); last = t; if (j === F0) performance.mark('c0-' + pass); if (j === F1 + 1) performance.mark('c1-' + pass); j++;
      const before = scrollY; window.scrollBy(0, 30); if (scrollY === before) return res(); requestAnimationFrame(step); }; requestAnimationFrame(step); });
    all.push(v.slice(F0, F1 + 1).map((x) => +x.toFixed(1)));
  }
  return all;
}, { F0, F1 });
const walls = await p.evaluate(() => window.__wall);
const reqFrames = refusedAt.map(([t, u]) => { for (let i = walls.length - 1; i >= 0; i--) { if (walls[i].length && t >= walls[i][0]) { let j = 0; while (j < walls[i].length && walls[i][j] <= t) j++; return [i + 1, j - 1, u]; } } return [0, -1, u]; });
const ev = JSON.parse((await b.stopTracing()).toString()).traceEvents || [];
const marks = ev.filter((e) => /^c[01]-\d$/.test(e.name)).reduce((o, e) => { o[e.name] = e.ts; return o; }, {});
const win = [0, 1, 2].map((i) => [marks['c0-' + i], marks['c1-' + i]]).filter(([x, y]) => x && y);
const by = {};
const main = new Set(ev.filter((e) => e.name === 'thread_name' && e.args && e.args.name === 'CrRendererMain').map((e) => e.pid + ':' + e.tid));
const detail = {};
for (const e of ev) { if (e.ph !== 'X' || !e.dur) continue; if (!main.has(e.pid + ':' + e.tid)) continue; if (!win.some(([x, y]) => e.ts >= x && e.ts < y)) continue; by[e.name] = (by[e.name] || 0) + e.dur / 1000;
  const d = e.args && e.args.data; if (d && (e.name === 'EventDispatch' || e.name === 'FunctionCall' || e.name === 'TimerFire')) { const k = e.name + ' ' + (d.type || ((d.url || '').split('/').pop() + ':' + (d.functionName || '') + ':' + (d.lineNumber ?? ''))); detail[k] = (detail[k] || 0) + e.dur / 1000; } }
const topDetail = Object.entries(detail).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, v]) => [k, +v.toFixed(1)]);
const top = Object.entries(by).sort((x, y) => y[1] - x[1]).slice(0, 14).map(([k, v]) => [k, +v.toFixed(1)]);
console.log(JSON.stringify({ label: a.label, windows: win.length, windowMs: win.map(([x, y]) => +((y - x) / 1000).toFixed(0)), dropsInWindow: iv.map((v) => v.filter((x) => x > 25).length), sections, top, topDetail, videoRequests: reqFrames }, null, 1));
await ctx.close(); await b.close();
