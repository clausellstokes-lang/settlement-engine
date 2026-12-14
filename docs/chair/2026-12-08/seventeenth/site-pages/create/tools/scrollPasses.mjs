#!/usr/bin/env node
// scrollPasses.mjs: SITE-PAGE CREATE E's copy of site-ground/tools/scrollCost.mjs for the scroll proof the chair
// re-ruled on 2026-12-08 (ruling A). THE COUNTING IS THE TOOL'S, UNCHANGED: the processor slowed four times (CDP
// Emulation.setCPUThrottlingRate 4), the page scrolled 30 px a frame by requestAnimationFrame from top to foot, three
// passes a run, a frame interval over 25 ms a dropped frame; raster tasks from a devtools.timeline trace. What it adds
// is only NAMING: each interval is kept with its pass and its place in the pass, so a dropped frame is said as
// `pass:place:ms`, and the counts are split into the first four frames of each pass and the frames after them.
//
// It opens a page of the proof tool's list (rebuild-guard/tools/pages.mjs) on a proof tool build (`proofPages.mjs
// build --work <dir>`), the way `take` opens it (e2e/support/pageProof.js: storage, seeded random, the gallery stub,
// the page's action), without the tool's fixed clock (scrollCost runs on a live clock) and without reduced motion.
//
//   node scrollPasses.mjs --set base=<work dir> --set tip=<work dir> --row create-basic@1440 --row terms@390 \
//        [--runs 3] [--measure-only]   (a row `id@width:label,label` is taken on those sets alone)
//        [--css <label>=<css>]   (SITE-PAGE CREATE G, unit 0: a style added to the opened page of that set alone,
//        after its action and before the pass, as traceLayers.mjs's --css; a plant taken in the page. The counting
//        is unchanged.)
//
// One sitting: for run 1..N, for each row, for each set in the order given, one measure (turn about). One JSON
// line a measure. --measure-only prints, for each row and set, the page's height in screens and takes no scroll.
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES } from '../../../rebuild-guard/tools/pages.mjs';
import { ACTIONS, makeSettlement, seedOf, settle, stillInit, storageOf, stubGalleryBackend, MOCK_HOST } from '../../../../../../../e2e/support/pageProof.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../../../../..');
const require = createRequire(join(ROOT, 'package.json'));
const { chromium } = require('playwright');

const argv = process.argv.slice(2);
const sets = []; const rows = []; let runs = 3; let measureOnly = false; const cssOf = {};
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--set') { const [k, v] = argv[++i].split('='); sets.push({ label: k, work: resolve(v) }); }
  else if (argv[i] === '--row') { const [rw, only] = argv[++i].split(':'); const [id, w] = rw.split('@'); rows.push({ id, width: +w, only: only ? only.split(',') : null }); }
  else if (argv[i] === '--runs') runs = +argv[++i];
  else if (argv[i] === '--measure-only') measureOnly = true;
  else if (argv[i] === '--css') { const a = argv[++i]; const k = a.slice(0, a.indexOf('=')); cssOf[k] = a.slice(a.indexOf('=') + 1); }
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.txt': 'text/plain' };
function serve(dist) {
  const server = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = null;
    for (const t of [p, `${p}.html`, join(p, 'index.html')]) {
      const abs = join(dist, t);
      if (abs.startsWith(dist) && existsSync(abs) && statSync(abs).isFile()) { file = abs; break; }
    }
    if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((c) => server.close(() => c())) })));
}

for (const s of sets) {
  s.head = JSON.parse(readFileSync(join(s.work, 'build.json'), 'utf8')).head;
  s.servers = { e2e: await serve(join(s.work, 'e2e')), configured: await serve(join(s.work, 'configured')) };
}
const st = await makeSettlement(ROOT);
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });

async function open(set, page, width) {
  const phone = width < 600;
  const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', isMobile: phone, hasTouch: phone });
  const p = await ctx.newPage();
  const key = `${page.id}@${width}`;
  await p.addInitScript(stillInit, { seed: seedOf(key), storage: storageOf(page, st) });
  await p.route((u) => !['127.0.0.1', 'localhost'].includes(u.hostname) && u.hostname !== MOCK_HOST, (r) => r.abort());
  if (page.server === 'configured') await stubGalleryBackend(p, st);
  await p.goto(set.servers[page.server].url + page.path, { waitUntil: 'load', timeout: 45000 });
  await settle(p);
  if (page.action) { await ACTIONS[page.action](p); await settle(p); }
  if (cssOf[set.label]) { await p.addStyleTag({ content: cssOf[set.label] }); await p.waitForTimeout(500); }
  await p.waitForTimeout(1500);
  return { ctx, p };
}

const sitting = { started: new Date().toISOString(), sets: sets.map((s) => ({ label: s.label, head: s.head, css: cssOf[s.label] || null })), runs };
console.log(JSON.stringify({ sitting }));
for (let run = 1; run <= (measureOnly ? 1 : runs); run++) {
  for (const r of rows) {
    const page = PAGES.find((x) => x.id === r.id);
    if (!page) throw new Error(`no page ${r.id}`);
    for (const set of sets) {
      if (r.only && !r.only.includes(set.label)) continue;
      const { ctx, p } = await open(set, page, r.width);
      if (measureOnly) {
        const h = await p.evaluate(() => ({ height: document.documentElement.scrollHeight, view: innerHeight }));
        console.log(JSON.stringify({ set: set.label, row: `${r.id}@${r.width}`, height: h.height, view: h.view, screens: +(h.height / h.view).toFixed(2) }));
        await ctx.close(); continue;
      }
      const cdp = await ctx.newCDPSession(p);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
      await browser.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
      const passes = await p.evaluate(async () => {
        const all = [];
        for (let pass = 0; pass < 3; pass++) {
          const iv = [];
          window.scrollTo(0, 0);
          await new Promise((r) => requestAnimationFrame(r));
          let last = performance.now();
          await new Promise((res) => { const step = (t) => { iv.push(t - last); last = t; const before = scrollY; window.scrollBy(0, 30); if (scrollY === before) return res(); requestAnimationFrame(step); }; requestAnimationFrame(step); });
          all.push(iv);
        }
        return all;
      });
      const buf = await browser.stopTracing();
      const ev = JSON.parse(buf.toString()).traceEvents || [];
      const raster = ev.filter((e) => /RasterTask/.test(e.name) && e.ph === 'X');
      const rasterMs = raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000;
      const frames = passes.reduce((t, iv) => t + iv.length, 0);
      const named = [];
      passes.forEach((iv, pass) => iv.forEach((ms, place) => { if (ms > 25) named.push(`${pass + 1}:${place + 1}:${ms.toFixed(1)}`); }));
      const head = passes.reduce((t, iv) => t + iv.slice(0, 4).length, 0);
      const headDropped = passes.reduce((t, iv) => t + iv.slice(0, 4).filter((x) => x > 25).length, 0);
      const rest = frames - head;
      const restDropped = passes.reduce((t, iv) => t + iv.slice(4).filter((x) => x > 25).length, 0);
      console.log(JSON.stringify({ set: set.label, row: `${r.id}@${r.width}`, run, frames, dropped: headDropped + restDropped,
        head, headDropped, rest, restDropped, restShare: +(restDropped / rest).toFixed(4),
        headDroppedPerPass: +(headDropped / passes.length).toFixed(2),
        rasterTasks: raster.length, rasterMs: +rasterMs.toFixed(1), rasterMsPerFrame: +(rasterMs / frames).toFixed(3), named }));
      await ctx.close();
    }
  }
}
await browser.close();
for (const s of sets) { await s.servers.e2e.close(); await s.servers.configured.close(); }
