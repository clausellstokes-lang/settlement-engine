// TOWN FIT 2, the (F7) measure: each export and import of the fourteen towns of AMEND 1 given its writer, read from
// the saved record alone (the table in ../MEASURE-F7.md). Run: node docs/chair/2026-12-18/twenty-third/town-fit/scripts/f7-attr.mjs
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { RESOURCE_DATA } from '../../../../../../src/data/goods/identity.js';
import { IMPORT_GOODS_BY_TIER, GOODS_MODIFIERS_BY_TIER } from '../../../../../../src/data/tradeGoodsData.js';

import { computeFinishedGoodsDemand } from '../../../../../../src/generators/economy/finishedGoodsDemand.js';
import { UPSTREAM_IMPORT_LABELS } from '../../../../../../src/data/supplyLineTables.js';
const T = [
  ['thorp', 'plains', 'road'], ['hamlet', 'forest', 'isolated'], ['village', 'hills', 'river'],
  ['village', 'coastal', 'port'], ['town', 'riverside', 'road'], ['town', 'mountain', 'mountain_pass'],
  ['town', 'desert', 'crossroads'], ['city', 'plains', 'crossroads'], ['city', 'coastal', 'port'],
  ['city', 'forest', 'river'], ['metropolis', 'riverside', 'port'], ['metropolis', 'hills', 'road'],
  ['village', 'mountain', 'isolated'], ['town', 'plains', 'port'],
];
const fold = (s) => String(s||'').toLowerCase().replace(/\s*\((transit|naval route only|taxed by occupation)\)\s*$/,'').trim();
const out = []; const tot = { ex: 0, im: 0, exBy: {}, imBy: {} }; const unEx = [], unIm = [];
for (const [i, [settType, terrainOverride, tradeRouteAccess]] of T.entries()) {
  const r = generateSettlementPipeline({ settType, terrainOverride, tradeRouteAccess, culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: `amend-m2-${i}`, customContent: {} });
  const es = r.economicState, cfg = r.config;
  const res = [...(cfg.nearbyResourcesNative || cfg.nearbyResources || [])];
  const resGoods = new Set(res.flatMap(k => (RESOURCE_DATA[k]?.tradeGoods || []).map(fold)));
  const chainOut = new Set((es.activeChains||[]).flatMap(c => (c.outputs||[]).map(fold)));
  const chainRes = new Set((es.activeChains||[]).flatMap(c => [c.resource, c.resourceInputKey, ...(c.upstreamMissing||[])].filter(Boolean).map(fold)));
  const svc = new Set((es.institutionalServices||[]).filter(s=>s.exportLabel).map(s => fold(s.exportLabel)));
  const tierGoods = new Set(Object.keys(GOODS_MODIFIERS_BY_TIER[r.tier]||{}).map(fold));
  const tierImp = new Set(Object.values(IMPORT_GOODS_BY_TIER[r.tier]||{}).flat().map(x => fold(typeof x==='string'?x:x?.name)));
  const fgd = computeFinishedGoodsDemand(r.tier, tradeRouteAccess, r.institutions, res, [], []);
  const fgIm = new Set(fgd.nativeImportsAdded.map(fold)); const fgEx = new Set(fgd.nativeExportsAdded.map(fold));
  const deps = new Set((es.tradeDependencies||[]).map(d => fold(String(d.resource||'').split(/\s*[+/]\s*/)[0])));
  const fw = new Set((es.factionWants||[]).map(fold));
  const up = new Set(Object.values(UPSTREAM_IMPORT_LABELS).map(fold));
  const struct = new Set(['bulk grain and foodstuffs','luxury textiles and exotic goods','bulk raw materials and agricultural goods']);
  const nec = new Set((es.necessityImports||[]).map(fold));
  const srcEx = (e) => /\(transit\)/.test(e) ? 'transit' : resGoods.has(fold(e)) ? 'resource' : chainOut.has(fold(e)) ? 'chain' : svc.has(fold(e)) ? 'service' : /^(military|mercenary) services/i.test(e) ? 'military' : fgEx.has(fold(e)) ? 'finished-goods-demand' : tierGoods.has(fold(e)) ? 'goods-table' : null;
  const srcIm = (e) => nec.has(fold(e)) ? 'necessity' : fw.has(fold(e)) ? 'faction-want' : deps.has(fold(e)) ? 'chain-dependency' : up.has(fold(e)) ? 'upstream' : struct.has(fold(e)) ? 'tier-structural' : fgIm.has(fold(e)) ? 'finished-goods-demand' : tierImp.has(fold(e)) ? 'tier-table' : /depleted|exhausted|damaged|unproductive/i.test(e) ? 'depleted-resource' : [...chainRes].some(c => fold(e).includes(c)) ? 'chain-input' : /a little, beside/.test(e) ? 'necessity (grain top-up)' : null;
  const row = { seed: `amend-m2-${i}`, tier: r.tier, route: tradeRouteAccess, ex: es.primaryExports.length, im: es.primaryImports.length, local: (es.localProduction||[]).length, transit: (es.transit||[]).length };
  for (const e of es.primaryExports) { const s = srcEx(e) || 'UNKNOWN'; tot.exBy[s]=(tot.exBy[s]||0)+1; tot.ex++; if (s==='UNKNOWN') unEx.push(e); }
  for (const e of es.primaryImports) { const s = srcIm(e) || 'UNKNOWN'; tot.imBy[s]=(tot.imBy[s]||0)+1; tot.im++; if (s==='UNKNOWN') unIm.push(e); }
  out.push(row);
}
console.log(JSON.stringify(out)); console.log(JSON.stringify(tot)); console.log('UNEX', JSON.stringify(unEx)); console.log('UNIM', JSON.stringify(unIm.slice(0,40)));
