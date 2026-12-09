#!/usr/bin/env node
// traceLayers.mjs: SITE-PAGE CREATE F (2026-12-09), WHAT IS RASTERED EACH FRAME. The page is opened exactly as
// scrollPasses.mjs opens it (its serve and open, copied unchanged), the processor slowed four times, one pass scrolled
// 30 px a frame from top to foot under a trace with the compositor's categories. Out: the layers the compositor holds
// (CDP LayerTree: each layer's size, whether it draws content, its compositing reasons and the element that owns it),
// and the raster work of the pass grouped by the layer each raster task names (RasterTask's tileData.layerId), with
// each owner's raster ms and its share. One JSON line a set.
//
//   node traceLayers.mjs --set base=<work dir> --set tip=<work dir> --row create-advanced@1440 [--runs 1] [--css '<a plant>']
// --css adds a style to the opened page before the pass (a plant, to see whose paint a layer's raster follows).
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
const sets = []; const rows = []; let runs = 1; let css = null;
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--set') { const [k, v] = argv[++i].split('='); sets.push({ label: k, work: resolve(v) }); }
  else if (argv[i] === '--row') { const [id, w] = argv[++i].split('@'); rows.push({ id, width: +w }); }
  else if (argv[i] === '--runs') runs = +argv[++i];
  else if (argv[i] === '--css') css = argv[++i];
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
  await p.waitForTimeout(1500);
  return { ctx, p };
}

async function ownerOf(cdp, backendNodeId) {
  if (!backendNodeId) return '(no element)';
  try {
    const { node } = await cdp.send('DOM.describeNode', { backendNodeId, depth: 0 });
    const at = {}; for (let i = 0; i < (node.attributes || []).length; i += 2) at[node.attributes[i]] = node.attributes[i + 1];
    return `${node.localName || node.nodeName}${at.id ? '#' + at.id : ''}${at.class ? '.' + at.class.trim().split(/\s+/).slice(0, 3).join('.') : ''}${at['data-testid'] ? `[data-testid=${at['data-testid']}]` : ''}`;
  } catch { return '(gone)'; }
}

for (let run = 1; run <= runs; run++) {
  for (const r of rows) {
    const page = PAGES.find((x) => x.id === r.id);
    for (const set of sets) {
      const { ctx, p } = await open(set, page, r.width);
      if (css) { await p.addStyleTag({ content: css }); await p.waitForTimeout(500); }
      const cdp = await ctx.newCDPSession(p);
      await cdp.send('DOM.enable');
      await cdp.send('LayerTree.enable');
      let layers = [];
      cdp.on('LayerTree.layerTreeDidChange', (e) => { if (e.layers) layers = e.layers; });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(800);
      const atTop = layers;
      await browser.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc', 'disabled-by-default-devtools.timeline.layers'] });
      const frames = await p.evaluate(async () => {
        let n = 0; window.scrollTo(0, 0);
        await new Promise((r) => requestAnimationFrame(r));
        await new Promise((res) => { const step = () => { n++; const b = scrollY; window.scrollBy(0, 30); if (scrollY === b) return res(); requestAnimationFrame(step); }; requestAnimationFrame(step); });
        return n;
      });
      const buf = await browser.stopTracing();
      await p.waitForTimeout(300);
      const all = new Map(); for (const l of [...atTop, ...layers]) all.set(l.layerId, l);
      const ev = JSON.parse(buf.toString()).traceEvents || [];
      const raster = ev.filter((e) => /RasterTask/.test(e.name) && e.ph === 'X');
      const byLayer = new Map();
      for (const e of raster) {
        const id = String(e.args?.tileData?.layerId ?? '?');
        const g = byLayer.get(id) || { tasks: 0, ms: 0 }; g.tasks++; g.ms += (e.dur || 0) / 1000; byLayer.set(id, g);
      }
      const totalMs = raster.reduce((t, e) => t + (e.dur || 0), 0) / 1000;
      const out = [];
      for (const [id, g] of [...byLayer].sort((a, b) => b[1].ms - a[1].ms)) {
        const l = all.get(id);
        let reasons = [];
        if (l) { try { reasons = (await cdp.send('LayerTree.compositingReasons', { layerId: id })).compositingReasonIds || []; } catch { /* the layer is gone */ } }
        out.push({ layer: id, owner: l ? await ownerOf(cdp, l.backendNodeId) : '(not in the tree)', size: l ? `${Math.round(l.width)}x${Math.round(l.height)}` : '', draws: l?.drawsContent ?? null, reasons, tasks: g.tasks, ms: +g.ms.toFixed(1), share: +(g.ms / totalMs).toFixed(3) });
      }
      const drawing = [...all.values()].filter((l) => l.drawsContent);
      const held = [];
      for (const l of drawing) held.push({ layer: l.layerId, owner: await ownerOf(cdp, l.backendNodeId), size: `${Math.round(l.width)}x${Math.round(l.height)}`, area: Math.round(l.width * l.height) });
      console.log(JSON.stringify({ set: set.label, head: set.head, row: `${r.id}@${r.width}`, run, frames, rasterTasks: raster.length, rasterMs: +totalMs.toFixed(1), rasterMsPerFrame: +(totalMs / frames).toFixed(3), layersDrawing: held.length, layers: held.sort((a, b) => b.area - a.area), rasterByLayer: out }));
      await ctx.close();
    }
  }
}
await browser.close();
for (const s of sets) { await s.servers.e2e.close(); await s.servers.configured.close(); }
