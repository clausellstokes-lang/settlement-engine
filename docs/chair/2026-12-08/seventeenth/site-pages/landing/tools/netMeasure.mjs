#!/usr/bin/env node
// netMeasure.mjs: WHAT THE LANDING FETCHES, AND WHEN (SITE-PAGES landing, part 0, items 1 and 2; item 8's totals).
//
//   node docs/chair/2026-12-08/seventeenth/site-pages/landing/tools/netMeasure.mjs \
//        --base http://localhost:4181 --route / --width 1440 [--signed] [--idle 5000] [--dwell 1500] [--no-cache] [--json out.json]
//
// A cold load (a new browser context: an empty cache; --no-cache also disables it) of a served build. Every request is read from CDP Network events:
// transfer = loadingFinished.encodedDataLength (or, for a request cancelled part way, as media range requests are,
// the sum of its dataReceived.encodedDataLength); decoded = the sum of dataReceived.dataLength. Times are ms from the
// document's request. First paint and first contentful paint come from CDP Page.lifecycleEvent (the same clock as
// the network events), cross-checked against the Performance API's paint entries; "render-blocking" is CDP's
// requestWillBeSent.renderBlockingBehavior, cross-checked against PerformanceResourceTiming.renderBlockingStatus.
// Phases: before first paint, before first contentful paint, to the load event, after `idle` ms with no scroll,
// then the page walked by real screens (innerHeight steps, `dwell` ms at each), naming at each screen the section in
// the middle of the viewport and every request it started (the film's .mp4/.webm and pictures by name).
// Prints a readable report on stdout; --json writes every request and every phase.
// Note: localhost has no bandwidth limit, so a range request that a slow line would still be filling finishes here:
// the bytes of the film are what a fast line takes, not a floor for a slow one.
import { writeFileSync } from 'node:fs';
import { chromium, args, openLanding } from './lib/landing.mjs';

const a = args(process.argv.slice(2), { base: 'http://localhost:4181', route: '/', width: 1440, idle: 5000, dwell: 1500 });
const signed = a.signed === true || a.signed === 'true';
const browser = await chromium.launch();

const reqs = new Map();
const life = {};
let cdp;
const kindOf = (r) => {
  const u = r.url.split('?')[0];
  if (/\.(mp4|webm|mov)$/i.test(u) || r.type === 'Media') return 'video';
  if (r.type === 'Document') return 'document';
  if (r.type === 'Stylesheet' || /\.css$/.test(u)) return 'css';
  if (r.type === 'Font' || /\.(woff2?|ttf|otf)$/.test(u)) return 'font';
  if (r.type === 'Script' || /\.m?js$/.test(u)) return 'js';
  if (r.type === 'Image' || /\.(png|jpe?g|webp|avif|gif|svg|ico)$/i.test(u)) return 'image';
  if (r.type === 'Fetch' || r.type === 'XHR') return 'data';
  return 'other';
};

const { ctx, p, outside } = await openLanding(browser, {
  ...a, signed, waitUntil: 'load',
  beforeGoto: async (ctx, page) => {
    cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    // A new context starts with an empty cache, so the load is cold without disabling it; disabling it would also
    // defeat the film's warm-the-cache prefetch and double the film's bytes (--no-cache to measure that case).
    if (a['no-cache']) await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Page.enable');
    await cdp.send('Page.setLifecycleEventsEnabled', { enabled: true });
    cdp.on('Page.lifecycleEvent', (e) => { if (!(e.name in life)) life[e.name] = e.timestamp; });
    cdp.on('Page.loadEventFired', (e) => { life.loadEvent = life.loadEvent || e.timestamp; });
    cdp.on('Network.requestWillBeSent', (e) => {
      if (e.redirectResponse && reqs.has(e.requestId)) reqs.get(e.requestId).redirected = true;
      reqs.set(e.requestId, { id: e.requestId, url: e.request.url, type: e.type, ts: e.timestamp, blocking: e.renderBlockingBehavior || null,
        range: e.request.headers.Range || e.request.headers.range || null, initiator: e.initiator?.type, enc: 0, dec: 0, done: false, failed: false });
    });
    cdp.on('Network.responseReceived', (e) => { const r = reqs.get(e.requestId); if (!r) return; r.status = e.response.status; r.mime = e.response.mimeType; r.encoding = e.response.headers['content-encoding'] || e.response.headers['Content-Encoding'] || null; r.contentRange = e.response.headers['content-range'] || null; });
    cdp.on('Network.dataReceived', (e) => { const r = reqs.get(e.requestId); if (!r) return; r.dec += e.dataLength; r.enc += e.encodedDataLength; });
    cdp.on('Network.loadingFinished', (e) => { const r = reqs.get(e.requestId); if (!r) return; r.done = true; r.end = e.timestamp; r.transfer = e.encodedDataLength; });
    cdp.on('Network.loadingFailed', (e) => { const r = reqs.get(e.requestId); if (!r) return; r.failed = true; r.end = e.timestamp; r.error = e.errorText; r.canceled = e.canceled; });
  },
});

// CDP events of this session arrive apart from Playwright's own: everything is read after the idle wait, by time.
await p.waitForTimeout(+a.idle);
const all = () => [...reqs.values()];
const doc0 = () => all().filter((r) => r.type === 'Document').sort((x, y) => x.ts - y.ts)[0];
const t0 = doc0().ts;
const ms = (ts) => (ts == null ? null : Math.round((ts - t0) * 1000));
const transfer = (r) => (r.done && r.transfer != null ? r.transfer : r.enc);
const name = (u) => { try { const x = new URL(u); return x.pathname + (x.search || ''); } catch { return u; } };
const row = (r) => ({ kind: kindOf(r), file: name(r.url), startMs: ms(r.ts), endMs: ms(r.end), transfer: transfer(r), decoded: r.dec, blocking: r.blocking, status: r.status, encoding: r.encoding, range: r.range, failed: r.failed ? (r.canceled ? 'canceled' : r.error) : null });
function sums(list) {
  const by = {}; let n = 0, tr = 0, de = 0;
  for (const r of list) { const k = kindOf(r); by[k] = by[k] || { requests: 0, transfer: 0, decoded: 0 }; by[k].requests++; by[k].transfer += transfer(r); by[k].decoded += r.dec; n++; tr += transfer(r); de += r.dec; }
  return { requests: n, transfer: tr, decoded: de, byKind: by };
}

const out = { route: a.route, width: +a.width, signed, url: p.url(), times: { firstPaintMs: ms(life.firstPaint), firstContentfulPaintMs: ms(life.firstContentfulPaint), domContentLoadedMs: ms(life.DOMContentLoaded), loadMs: ms(life.loadEvent ?? life.load), perfPaint: null, perfNav: null, lcp: null }, phases: {}, scroll: [] };

const cut = (limit) => all().filter((r) => r.ts <= limit);
const fpTs = life.firstPaint ?? life.firstContentfulPaint, fcpTs = life.firstContentfulPaint, loadTs = life.loadEvent ?? life.load;
out.phases.beforeFirstPaint = { ...sums(cut(fpTs)), finishedBefore: sums(all().filter((r) => r.end && r.end <= fpTs && r.done)), list: cut(fpTs).map(row) };
out.phases.beforeFirstContentfulPaint = { ...sums(cut(fcpTs)), finishedBefore: sums(all().filter((r) => r.end && r.end <= fcpTs && r.done)), list: cut(fcpTs).map(row) };
out.phases.toLoad = sums(cut(loadTs));
out.renderBlocking = { cdp: all().filter((r) => r.blocking === 'Blocking').map(row), perf: null };

const perf = await p.evaluate(() => ({
  paint: performance.getEntriesByType('paint').map((e) => ({ name: e.name, ms: Math.round(e.startTime) })),
  nav: (() => { const n = performance.getEntriesByType('navigation')[0]; return n && { fetchStart: Math.round(n.fetchStart), domContentLoaded: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventStart) }; })(),
  blocking: performance.getEntriesByType('resource').filter((e) => e.renderBlockingStatus === 'blocking').map((e) => ({ file: new URL(e.name).pathname, transfer: e.transferSize, decoded: e.decodedBodySize, end: Math.round(e.responseEnd) })),
  lcp: null,
}));
perf.lcp = await p.evaluate(() => new Promise((res) => { let last = null; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) last = { ms: Math.round(e.startTime), size: e.size, url: e.url || null, el: e.element ? e.element.tagName.toLowerCase() + (e.element.id ? '#' + e.element.id : '') : null }; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch { /* none */ } setTimeout(() => res(last), 200); }));

out.times.perfPaint = perf.paint; out.times.perfNav = perf.nav; out.times.lcp = perf.lcp; out.renderBlocking.perf = perf.blocking;
const idleList = all();
out.phases.afterIdle = { ...sums(idleList), idleMs: +a.idle, list: idleList.map(row) };
const seen = new Set(idleList.map((r) => r.id));

// The walk, by real screens.
const vh = await p.evaluate(() => innerHeight);
for (let i = 0, y = 0; i < 80; i++) {
  await p.evaluate((y) => window.scrollTo(0, y), y);
  await p.waitForTimeout(+a.dwell);
  const at = await p.evaluate(() => {
    const mid = innerHeight / 2; let label = null;
    for (const s of document.querySelectorAll('main#main-content section, main#main-content [id]')) {
      const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid && r.height > 0) { const h = s.querySelector('h1,h2,h3'); label = (s.id ? '#' + s.id + ' ' : '') + (h ? h.textContent.trim().slice(0, 40) : ''); }
    }
    return { scrollY: Math.round(scrollY), max: document.documentElement.scrollHeight - innerHeight, label };
  });
  const fresh = all().filter((r) => !seen.has(r.id)); fresh.forEach((r) => seen.add(r.id));
  out.scroll.push({ screen: i + 1, scrollY: at.scrollY, section: at.label, requests: fresh.length, transfer: fresh.reduce((t, r) => t + transfer(r), 0), video: fresh.filter((r) => kindOf(r) === 'video').map(row), images: fresh.filter((r) => kindOf(r) === 'image').map(row), other: fresh.filter((r) => !['video', 'image'].includes(kindOf(r))).map((r) => name(r.url)) });
  if (at.scrollY >= at.max - 1) break;
  y = Math.min(y + vh, at.max);
}
await p.waitForTimeout(+a.dwell);
// Late bytes of requests already counted are counted where the request began; the phase totals are recomputed.
out.phases.afterScroll = sums(all());
out.video = all().filter((r) => kindOf(r) === 'video').map(row);
out.outside = outside.length;
out.videoElements = await p.evaluate(() => [...document.querySelectorAll('video')].map((v) => ({ src: new URL(v.currentSrc || v.src, location.href).pathname, preload: v.preload, autoplay: v.autoplay, readyState: v.readyState })));

if (a.json) writeFileSync(String(a.json), JSON.stringify(out, null, 2));
const KB = (b) => (b / 1024).toFixed(1);
const line = (k, s) => `${k.padEnd(28)} ${String(s.requests).padStart(4)} req  ${KB(s.transfer).padStart(9)} KB transfer  ${KB(s.decoded).padStart(9)} KB decoded  | ` + Object.entries(s.byKind).map(([kk, v]) => `${kk} ${v.requests}/${KB(v.transfer)}`).join(', ');
console.log(`# ${a.route} at ${a.width} ${signed ? 'SIGNED IN' : 'signed out'} -> ${out.url}; outside requests ${out.outside}`);
console.log(`times ms: FP ${out.times.firstPaintMs} FCP ${out.times.firstContentfulPaintMs} DCL ${out.times.domContentLoadedMs} load ${out.times.loadMs}; perf paint ${JSON.stringify(perf.paint)} LCP ${JSON.stringify(perf.lcp)}`);
for (const [k, s] of Object.entries(out.phases)) console.log(line(k, s));
console.log('-- started before first paint (kind, file, start-end ms, transfer B, decoded B, renderBlocking):');
for (const r of out.phases.beforeFirstPaint.list) console.log(`   ${r.kind.padEnd(8)} ${r.file.padEnd(60)} ${r.startMs}-${r.endMs} ${r.transfer} ${r.decoded} ${r.blocking}`);
console.log('-- render-blocking (CDP):', out.renderBlocking.cdp.map((r) => `${r.file} ${r.transfer}/${r.decoded}`).join('; ') || 'none');
console.log('-- render-blocking (Performance API):', out.renderBlocking.perf.map((r) => `${r.file} ${r.transfer}/${r.decoded}`).join('; ') || 'none');
console.log('-- images at idle (no scroll):');
for (const r of out.phases.afterIdle.list.filter((x) => x.kind === 'image')) console.log(`   ${r.file} ${r.transfer}/${r.decoded} @${r.startMs}ms`);
console.log('-- video at idle (no scroll):', out.phases.afterIdle.list.filter((x) => x.kind === 'video').map((r) => r.file).join(', ') || 'none');
console.log('-- the walk:');
for (const s of out.scroll) console.log(`   screen ${s.screen} y=${s.scrollY} [${s.section || '-'}] +${s.requests} req +${KB(s.transfer)} KB${s.video.length ? ' VIDEO ' + s.video.map((v) => `${v.file.split('/').pop()} ${v.range || ''} ${v.transfer}${v.failed ? ' (' + v.failed + ')' : ''}`).join(' | ') : ''}${s.images.length ? ' IMG ' + s.images.map((v) => `${v.file.split('/').pop()} ${v.transfer}`).join(', ') : ''}`);
console.log('-- video elements at the end:', JSON.stringify(out.videoElements));
await browser.close();
