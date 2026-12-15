// jumpTrace.mjs <base> <route> <width> (SITE-PAGE PRICING 6; env PLANT=<css> injects a diagnostic sheet first): trace the jump from the foot back to the top (throttle 4, as scrollCost), list what the frame spends.
import { chromium, openPage } from '/home/user/settlement-engine/docs/chair/2026-12-08/seventeenth/site-ground/tools/lib/open.mjs';
const [base, route, width] = process.argv.slice(2);
const b = await chromium.launch();
const { ctx, p } = await openPage(b, { base, route, width: +width });
if (process.env.PLANT) await p.addStyleTag({ content: process.env.PLANT });
const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(800);
await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink', 'cc', 'disabled-by-default-devtools.timeline.frame'] });
const t = await p.evaluate(async () => { await new Promise((r) => requestAnimationFrame(r)); const t0 = performance.now(); window.scrollTo(0, 0);
  const ts = []; for (let i = 0; i < 3; i++) ts.push(await new Promise((r) => requestAnimationFrame(r)) - t0); return ts; });
await p.waitForTimeout(300);
const ev = JSON.parse((await b.stopTracing()).toString()).traceEvents.filter((e) => e.ph === 'X' && e.dur);
const pick = ['Paint', 'RasterTask', 'ImageDecodeTask', 'Decode Image', 'Layout', 'UpdateLayoutTree', 'PrePaint', 'Layerize', 'Commit', 'PaintImage', 'GPUTask', 'ScrollLayer', 'UpdateLayer', 'CompositeLayers', 'Draw', 'DecodeAndResizeImage'];
const sum = {}; for (const e of ev) { if (!pick.some((n) => e.name === n || e.name.includes(n))) continue; (sum[e.name] ||= [0, 0]); sum[e.name][0]++; sum[e.name][1] += e.dur / 1000; }
const paints = ev.filter((e) => e.name === 'Paint').map((e) => ({ ms: +(e.dur / 1000).toFixed(2), node: e.args?.data?.nodeId, clip: e.args?.data?.clip?.slice(0, 8).filter((_, i) => i % 2 === 0 || i % 2 === 1).join(',') })).sort((a, b) => b.ms - a.ms).slice(0, 6);
const ids = [...new Set(paints.map((x) => x.node).filter(Boolean))];
let names = {};
if (ids.length) { await cdp.send('DOM.getDocument'); const r = await cdp.send('DOM.pushNodesByBackendIdsToFrontend', { backendNodeIds: ids }).catch(() => ({ nodeIds: [] }));
  for (let i = 0; i < ids.length; i++) { const nid = r.nodeIds[i]; if (!nid) continue; const d = await cdp.send('DOM.describeNode', { nodeId: nid }); const at = d.node.attributes || []; names[ids[i]] = d.node.nodeName + (at.includes('class') ? '.' + at[at.indexOf('class') + 1].split(' ').join('.') : ''); } }
const decodes = ev.filter((e) => /Decode/.test(e.name)).map((e) => +(e.dur / 1000).toFixed(1)).sort((a, b) => b - a).slice(0, 5);
console.log(JSON.stringify({ route, width: +width, rafAfterJumpMs: t.map((x) => +x.toFixed(1)),
  totals: Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, [v[0], +v[1].toFixed(1)]]).sort((a, b) => b[1][1] - a[1][1]).slice(0, 10)),
  topPaints: paints.map((x) => ({ ...x, el: names[x.node] || null })), topDecodes: decodes }));
await b.close();
