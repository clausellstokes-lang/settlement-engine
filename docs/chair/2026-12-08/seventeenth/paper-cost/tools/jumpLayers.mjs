// jumpLayers.mjs (copied by PAPER COST 1 from lane/site-page-pricing-2026-12-08 at eb4ddd78a, unchanged below this line)
// jumpLayers.mjs <base> <route> <width> (SITE-PAGE PRICING 7; env PLANT=<css> injects a diagnostic sheet first): the jump from
// the foot to the top, as jumpTrace.mjs (throttle 4); the raster tasks in the window summed by the compositor layer that owns
// their tiles, each layer named by LayerTree (its element, its size in px, its compositing reasons). Measure only.
import { chromium, openPage } from '/home/user/settlement-engine/docs/chair/2026-12-08/seventeenth/site-ground/tools/lib/open.mjs';
const [base, route, width] = process.argv.slice(2);
const b = await chromium.launch();
const { ctx, p } = await openPage(b, { base, route, width: +width });
if (process.env.PLANT) await p.addStyleTag({ content: process.env.PLANT });
const cdp = await ctx.newCDPSession(p);
let layers = [];
cdp.on('LayerTree.layerTreeDidChange', (e) => { if (e.layers) layers = e.layers; });
await cdp.send('DOM.getDocument', { depth: 0 });
await cdp.send('LayerTree.enable');
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(800);
await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc', 'disabled-by-default-devtools.timeline.frame'] });
const t = await p.evaluate(async () => { await new Promise((r) => requestAnimationFrame(r)); const t0 = performance.now(); window.scrollTo(0, 0);
  const ts = []; for (let i = 0; i < 3; i++) ts.push(await new Promise((r) => requestAnimationFrame(r)) - t0); return ts; });
await p.waitForTimeout(300);
const ev = JSON.parse((await b.stopTracing()).toString()).traceEvents.filter((e) => e.ph === 'X' && e.dur);
const by = {}; let rTotal = 0;
for (const e of ev) { if (e.name !== 'RasterTask') continue; const id = String(e.args?.tileData?.layerId); (by[id] ||= [0, 0]); by[id][0]++; by[id][1] += e.dur / 1000; rTotal += e.dur / 1000; }
const name = async (bid) => { if (!bid) return null; try { const r = await cdp.send('DOM.pushNodesByBackendIdsToFrontend', { backendNodeIds: [bid] }); const d = await cdp.send('DOM.describeNode', { nodeId: r.nodeIds[0] }); const at = d.node.attributes || []; const g = (k) => at.includes(k) ? at[at.indexOf(k) + 1] : ''; return d.node.nodeName.toLowerCase() + (g('id') ? '#' + g('id') : '') + (g('class') ? '.' + g('class').trim().split(/\s+/).join('.') : ''); } catch { return '?'; } };
const rows = [];
for (const [id, [n, ms]] of Object.entries(by).sort((a, b) => b[1][1] - a[1][1]).slice(0, 8)) {
  const L = layers.find((l) => String(l.layerId) === id);
  let reasons = [];
  if (L) { try { reasons = (await cdp.send('LayerTree.compositingReasons', { layerId: L.layerId })).compositingReasonIds || []; } catch { /* gone */ } }
  rows.push({ layer: id, tiles: n, ms: +ms.toFixed(1), size: L ? `${Math.round(L.width)}x${Math.round(L.height)}` : null, at: L ? `${Math.round(L.offsetX)},${Math.round(L.offsetY)}` : null, el: L ? await name(L.backendNodeId) : null, reasons });
}
console.log(JSON.stringify({ route, width: +width, plant: process.env.PLANT || null, rafAfterJumpMs: t.map((x) => +x.toFixed(1)), rasterMs: +rTotal.toFixed(1), layers: rows }));
await b.close();
