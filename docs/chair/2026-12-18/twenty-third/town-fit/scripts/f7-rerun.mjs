// TOWN FIT 2, the (F7) measure: the draw-free export writers asked again on each saved record, against its exports.
// Run: node docs/chair/2026-12-18/twenty-third/town-fit/scripts/f7-rerun.mjs
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { deriveExportsFromChains, deriveServiceExports } from '../../../../../../src/generators/computeActiveChains.js';
import { createGenerationWorldLaw } from '../../../../../../src/generators/generationContext.js';
import { subsumeTradeGoods } from '../../../../../../src/domain/region/goodsCatalog.js';
import { goodsOnlyRefusedChainsMake } from '../../../../../../src/domain/chainYield.js';
const T = [['thorp','plains','road'],['hamlet','forest','isolated'],['village','hills','river'],['village','coastal','port'],['town','riverside','road'],['town','mountain','mountain_pass'],['town','desert','crossroads'],['city','plains','crossroads'],['city','coastal','port'],['city','forest','river'],['metropolis','riverside','port'],['metropolis','hills','road'],['village','mountain','isolated'],['town','plains','port']];
let have=0, got=0, extra=0; const miss=[];
for (const [i,[settType,terrainOverride,tradeRouteAccess]] of T.entries()) {
  const r = generateSettlementPipeline({ settType, terrainOverride, tradeRouteAccess, culture:'germanic', monsterThreat:'moderate' }, null, { seed:`amend-m2-${i}`, customContent:{} });
  const es = r.economicState, cfg = r.config;
  const res = cfg.nearbyResourcesNative || cfg.nearbyResources || [];
  const depleted = cfg.nearbyResourcesDepleted || cfg.depletedResources || [];
  const law = createGenerationWorldLaw(cfg, { tradeRoute: tradeRouteAccess, terrainType: cfg.terrainType });
  const stress = [...(cfg.stressTypes||[]), ...(cfg.intendedStressTypes||[])];
  const chain = deriveExportsFromChains(es.activeChains||[], res, r.tier, tradeRouteAccess, stress, cfg._goodsToggles||{}, depleted, r.institutions, law, es.foodSecurity?.foodRecord||null);
  const svc = deriveServiceExports(es.institutionalServices||[], goodsOnlyRefusedChainsMake(es.activeChains||[]));
  const re = new Set(subsumeTradeGoods([...chain, ...svc]).map(s=>s.toLowerCase()));
  for (const e of es.primaryExports) { have++; if (re.has(e.toLowerCase())) got++; else miss.push(`${i}:${e}`); }
  extra += [...re].filter(x => !es.primaryExports.map(s=>s.toLowerCase()).includes(x)).length;
}
console.log({have, got, extra}); console.log(miss.join(' | '));
