/**
 * The towns the town editor's cases run on: the fourteen of AMEND 1's scripts
 * (docs/chair/2026-12-18/twenty-third/amend/scripts/m2-change-diff.mjs), every size from a thorp to a metropolis,
 * seven terrains and six routes, each forged once and kept for the file that asks.
 */
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

export const TOWN_SPECS = Object.freeze([
  ['thorp', 'plains', 'road'], ['hamlet', 'forest', 'isolated'], ['village', 'hills', 'river'],
  ['village', 'coastal', 'port'], ['town', 'riverside', 'road'], ['town', 'mountain', 'mountain_pass'],
  ['town', 'desert', 'crossroads'], ['city', 'plains', 'crossroads'], ['city', 'coastal', 'port'],
  ['city', 'forest', 'river'], ['metropolis', 'riverside', 'port'], ['metropolis', 'hills', 'road'],
  ['village', 'mountain', 'isolated'], ['town', 'plains', 'port'],
].map(([settType, terrainOverride, tradeRouteAccess], i) => Object.freeze({
  label: `${settType}/${terrainOverride}/${tradeRouteAccess}`,
  seed: `amend-m2-${i}`,
  config: { settType, terrainOverride, tradeRouteAccess, culture: 'germanic', monsterThreat: 'moderate' },
})));

/** Forge every town of TOWN_SPECS, as AMEND 1's script forges them. */
export function forgeTowns() {
  return TOWN_SPECS.map((spec) => ({ ...spec, settlement: generateSettlementPipeline(spec.config, null, { seed: spec.seed, customContent: {} }) }));
}

/** A deep-frozen saved row holding a settlement. */
export function frozenSave(settlement, over = {}) {
  const freeze = (v) => {
    if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.freeze(v); for (const k of Object.keys(v)) freeze(v[k]); }
    return v;
  };
  return freeze({ id: 'save-1', settlement: structuredClone(settlement), ...over });
}
