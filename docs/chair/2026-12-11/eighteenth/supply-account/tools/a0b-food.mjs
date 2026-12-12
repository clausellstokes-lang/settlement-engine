#!/usr/bin/env node
/**
 * a0b-food.mjs (SUPPLY ACCOUNT 1, A0b; a measure, it changes nothing under src or tests).
 *
 * Run from the repository root: node docs/chair/2026-12-11/eighteenth/supply-account/tools/a0b-food.mjs
 * Births the 722 towns as the flows measure's birth-corpus.mjs does, and counts the food record
 * (economicState.foodSecurity.foodRecord: its band, growsMoreThanEats, grownPct) by tier, beside the food goods on
 * today's trade lists (grain on the imports; a surplus or own-food processed good on the exports).
 */
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { isFoodSurplusGood, isProcessedFoodGood } from '../../../../../../src/domain/foodSurplus.js';
import { supplyGoodsOfName } from '../../../../../../src/data/supplyGoods.js';

await loadGenerationLawPayloads();
const rows = [...censusPlan('r2'), { seed: 'look-city', size: 'city', look: true }, { seed: 'look-thorp', size: 'thorp', look: true }];
const inc = (m, k) => m.set(k, (m.get(k) || 0) + 1);
const imp0 = new Map(), eatOut = new Map(), band = new Map(), bandGrows = new Map(), grainIn = new Map(), foodOut = new Map(), fish = new Map();
const strip = (s) => String(s).replace(/\s*\([^)]*\)\s*$/, '');
const FOOD_KEYS = new Set(['grain', 'flour', 'bread', 'fish', 'meat', 'game_meat', 'salted_fish', 'provisions', 'food', 'produce', 'dairy', 'cheese']);
for (const row of rows) {
  const s = row.look
    ? generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: row.size }), null, { seed: row.seed, customContent: {} })
    : generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const r = s.economicState?.foodSecurity?.foodRecord || {};
  const b = String(r.band);
  inc(band, `${b} [${s.tier}]`);
  const over = r.growsMoreThanEats === true && b !== 'famine';
  inc(imp0, `${over ? 'over' : b} normalImport>0=${Number(r.normalImportPct) > 0} magic>0=${Number(r.magicPct) > 0} grown>=100=${Number(r.grownPct) >= 100}`); inc(bandGrows, `${b} grows>eats=${r.growsMoreThanEats === true}`);
  const imp = (s.economicState.primaryImports || []).map((g) => supplyGoodsOfName(g) || supplyGoodsOfName(strip(g)) || []).flat();
  if (imp.includes('grain')) inc(grainIn, `${b} grows>eats=${r.growsMoreThanEats === true}`);
  const exp = (s.economicState.primaryExports || []);
  for (const g of exp) {
    const keys = supplyGoodsOfName(g) || supplyGoodsOfName(strip(g)) || [];
    if (isFoodSurplusGood(g) || isProcessedFoodGood(g) || keys.some((k) => FOOD_KEYS.has(k))) inc(foodOut, `${b} grows>eats=${r.growsMoreThanEats === true}`);
    for (const k of keys) if (['grain', 'flour', 'bread', 'fish', 'meat', 'game_meat'].includes(k)) inc(eatOut, `${over ? 'over' : 'not over'} ${k}`);
    if (keys.includes('fish') || keys.includes('salted_fish')) inc(fish, `${b} grows>eats=${r.growsMoreThanEats === true}`);
  }
}
const show = (t, m) => console.log(t, JSON.stringify([...m.entries()].sort()));
show('band by tier', band); show('food record, by over or band', imp0); show('eat goods exported (items)', eatOut); show('band by grows', bandGrows); show('towns importing grain, by band', grainIn);
show('food goods exported (items), by band', foodOut); show('fish exported (items), by band', fish);
