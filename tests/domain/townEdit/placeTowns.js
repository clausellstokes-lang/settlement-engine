/** The settlements and the changes the cases of a changed place run on (placeChange*.test.js): the fourteen of townEditTowns.js under Create's middle threat. */
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { PLACE_ROUTES, PLACE_TERRAINS } from '../../../src/domain/townEdit/placeFit.js';
import { recordBatteryFindings } from '../../../src/generators/recordBatteryFindings.js';
import { frozenSave, TOWN_SPECS } from './townEditTowns.js';

export const wire = (v) => JSON.parse(JSON.stringify(v));
export const placeTowns = (part = 0, of = 1) => TOWN_SPECS.filter((_, i) => i % of === part).map((spec) => {
  const settlement = wire(generateSettlementPipeline({ ...spec.config, monsterThreat: 'frontier' }, null, { seed: spec.seed, customContent: {} }));
  return { ...spec, settlement, save: frozenSave(settlement) };
});

const OTHER_SIZE = { thorp: ['town', 900], hamlet: ['city', 9000], village: ['thorp', 30], town: ['city', 9000], city: ['village', 300], metropolis: ['town', 1500] };
const after = (list, value, step) => list[(list.indexOf(value) + step) % list.length];
/** Each part changed alone, with the land's two answers, and all of them together. */
export function placeChanges(settlement, n = 0) {
  const { terrainType, tradeRouteAccess } = settlement.config;
  const [size, population] = OTHER_SIZE[settlement.tier];
  const terrain = after(PLACE_TERRAINS, terrainType, 1 + (n % 5));
  const route = after(PLACE_ROUTES, tradeRouteAccess, 1 + (n % 4));
  return {
    population: { size, population }, terrain: { terrain }, 'terrain, its resources': { terrain, resources: 'land' }, route: { route }, threat: { threat: n % 2 ? 'plagued' : 'heartland' },
    'all together': { size, population, terrain, route, threat: 'plagued', resources: 'land' },
  };
}
/** The way back from a change, part by part. */
export function wayBack(settlement, change) {
  const was = { size: settlement.tier, population: settlement.population, terrain: settlement.config.terrainType, route: settlement.config.tradeRouteAccess, threat: settlement.config.monsterThreat };
  return { kind: 'change-place', ...Object.fromEntries(Object.keys(change).filter((k) => k in was).map((k) => [k, was[k]])), ...(change.resources ? { resources: 'land' } : {}) };
}
export const landOf = ({ config }) => [config.nearbyResources, config.nearbyResourcesDepleted, config.nearbyResourcesNative ?? null, config.nearbyResourcesNativeDepleted ?? null];
/**
 * What the site's own battery finds in a record that it did not find before. Left aside: the size's noun (a name of an institution or of a
 * government that stands says "Town" at every size, and the Outlook's line names the size an institution asks for; the held lines are read
 * by placeWords.test.js), the past, which keeps its words, and the forge's own warning of a settlement with no wall under constant attack.
 */
export function newFindings(before, now) {
  const past = JSON.stringify(now.history);
  const seen = new Set(recordBatteryFindings(before).map((f) => JSON.stringify(f)));
  return recordBatteryFindings(now).filter((f) => !seen.has(JSON.stringify(f)) && f.path !== 'battery.tier-noun' && !/^The records of that time say:/.test(f.evidence)
    && !/^Creatures press in all the time, and the defenders have no wall or palisade/.test(f.evidence) && !past.includes(f.evidence));
}
