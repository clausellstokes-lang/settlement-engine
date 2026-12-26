/**
 * The settlements that the sweeps of round 2, road (docs/chair/2026-12-25/round-2/road.md) read: sixty births, ten of every size, as the forge's button
 * sends them, the land and the route by turns so that every pair stands; and each of them changed as its maker would change it, through the one door.
 */
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';

const BUTTON = { contentProfile: 'grounded', culture: 'random_culture', monsterThreat: 'random_threat', settlementAgeMode: 'auto', settlementAgeYears: 0, priorityEconomy: 50, priorityMilitary: 50,
  priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {},
  selectedStresses: [], selectedStressesRandom: true, customInstitutions: [], customResources: [], customTradeRoutes: [] };
/** @type {ReadonlyArray<readonly [string, number]>} */
const SIZES = [['thorp', 20], ['hamlet', 80], ['village', 380], ['town', 2200], ['city', 9000], ['metropolis', 40000]];
const PLACES = [['desert', 'crossroads'], ['riverside', 'river'], ['coastal', 'port'], ['forest', 'road'], ['mountain', 'mountain_pass'], ['hills', 'isolated']];

/**
 * @param {{ births?: number, land?: boolean, road?: boolean, size?: boolean }} [of] the kinds of change laid on each birth, by turns
 * @returns {Promise<Array<{ key: string, kind: 'birth' | 'land' | 'road' | 'size', town: any }>>}
 */
export async function roadTowns({ births = 10, land = true, road = true, size = true } = {}) {
  await loadGenerationLawPayloads();
  const kinds = [land && 'land', road && 'road', size && 'size'].filter(Boolean);
  /** @type {Array<{ key: string, kind: any, town: any }>} */ const out = [];
  for (let i = 0; i < births; i += 1) for (const [n, [settType]] of SIZES.entries()) {
    const [terrainOverride, tradeRouteAccess] = PLACES[(n + i) % 6], seed = `road-${settType}-${i}`;
    const town = generateSettlementPipeline(birthConfig({ ...BUTTON, settType, terrainOverride, tradeRouteAccess }), null, { seed, customContent: {} });
    out.push({ key: seed, kind: 'birth', town });
    const kind = kinds[(i + n) % kinds.length], [terrain, route] = PLACES[(n + i + 1 + (i % 5)) % 6], [to, population] = SIZES[(n + 1 + (i % 5)) % 6];
    const change = kind === 'land' ? { terrain, route, resources: i % 2 ? 'land' : 'keep' } : kind === 'road' ? { route: tradeRouteAccess === 'isolated' ? 'road' : 'isolated' } : { size: to, population };
    const done = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: town }, { kind: 'change-place', ...change }));
    if (!done.ok) throw new Error(`${seed}: ${kind} was refused, ${done.code}`);
    out.push({ key: `${seed} ${kind} (${Object.values(change).join(', ')})`, kind: /** @type {any} */ (kind), town: done.town.settlement });
  }
  return out;
}

/** One birth as the button sends it, on this land and this route. @param {string} settType @param {string} terrainOverride @param {string} tradeRouteAccess @param {string} seed @returns {any} */
export function roadTown(settType, terrainOverride, tradeRouteAccess, seed) {
  return generateSettlementPipeline(birthConfig({ ...BUTTON, settType, terrainOverride, tradeRouteAccess }), null, { seed, customContent: {} });
}
/** A settlement after one change of its maker's, through the one door. @param {any} town @param {Record<string, unknown>} change @returns {any} */
export function changedTown(town, change) {
  const done = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: town }, change));
  if (!done.ok) throw new Error(`${JSON.stringify(change)} was refused, ${done.code}`);
  return done.town.settlement;
}
