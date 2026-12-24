/**
 * placeFit.test.js: WHAT GOES TOGETHER, AND A PORT IN A DESERT (the orders of 2026-12-24, A 1 and D 4). A route is read against the forge's own
 * table and each land against each route by one reading; what does not go together is chosen all the same. By the site's own rule of water
 * (facts/water.js) a port has its harbour on any land: no line then says there is none, and with the port gone none speaks of a sea.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { recordBatteryFindings } from '../../../src/generators/recordBatteryFindings.js';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { waterOf } from '../../../src/domain/facts/water.js';
import { TERRAIN_ROUTE_POOLS } from '../../../src/data/worldFactOptions.js';
import { PLACE_ROUTES, PLACE_TERRAINS, resourcesOfLand, routeSuitsLand } from '../../../src/domain/townEdit/placeFit.js';
import { frozenSave } from './townEditTowns.js';
import { wire } from './placeTowns.js';

beforeAll(async () => { await loadGenerationLawPayloads(); });

const born = (config, seed) => wire(generateSettlementPipeline({ monsterThreat: 'frontier', ...config }, null, { seed, customContent: {} }));
const changed = (settlement, change) => {
  const done = /** @type {any} */ (applyTownChange(frozenSave(settlement), { kind: 'change-place', ...change }));
  expect([change, done.code ?? 'ok']).toEqual([change, 'ok']);
  return done.town.settlement;
};
/** Every sentence of a record but the past's. */
const linesOf = (record) => {
  const out = [];
  const walk = (v) => { if (typeof v === 'string') { if (/\s/.test(v)) out.push(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  const { history: _past, _config, config: _worked, ...rest } = record;
  walk(rest);
  return out;
};

describe('what goes together', () => {
  it('a route suits a land where the forge draws it there by itself, or the land is the route\'s own', () => {
    const suits = Object.fromEntries(PLACE_TERRAINS.map((terrain) => [terrain, PLACE_ROUTES.filter((route) => routeSuitsLand(terrain, route)).sort()]));
    for (const terrain of PLACE_TERRAINS) expect([terrain, suits[terrain].filter((r) => r !== 'mountain_pass')]).toEqual([terrain, [...new Set(TERRAIN_ROUTE_POOLS[terrain])].sort().filter((r) => r !== 'mountain_pass')]);
    expect(suits.desert).toEqual(['crossroads', 'isolated', 'road']);
    expect(suits.coastal).toContain('port');
    expect(suits.riverside).toContain('river');
    expect(PLACE_TERRAINS.filter((terrain) => routeSuitsLand(terrain, 'port'))).toEqual(['coastal']);
  });
  it('a resource suits by the same reading as the Create form', () => {
    expect(resourcesOfLand('coastal', 'port').has('fishing_grounds')).toBe(true);
    expect(resourcesOfLand('desert', 'road').has('fishing_grounds')).toBe(false);
    expect(resourcesOfLand('desert', 'road').size).toBeGreaterThan(0);
  });
});

/** What the site's own battery reads in a record of its water, dry or not. */
const waterFindings = (record) => recordBatteryFindings(record).filter((f) => /water|sea|coast|harbou?r|dry|terrain|route/i.test(f.path)).map((f) => f.evidence);
const OF_THE_SEA = /\b(the sea|surf|harbours?|quays?|quayside|wharf|wharves|waterfront|seafront|tides?|ships?)\b/i;
const NO_WATER = /\b(landlocked|no harbour|without a harbour|no port|far from (?:any|the) (?:water|sea|coast)|nowhere near (?:water|the sea))\b/i;

describe('a port in a desert', () => {
  it('is worked, has the water every port has by the site\'s own rule, and no line says that there is none', () => {
    const inland = born({ settType: 'town', terrainOverride: 'desert', tradeRouteAccess: 'road' }, 'place-dry-1');
    const here = changed(inland, { route: 'port' });
    expect(here.config).toMatchObject({ terrainType: 'desert', tradeRouteAccess: 'port' });
    expect(waterOf(here)).toEqual(waterOf(born({ settType: 'town', terrainOverride: 'desert', tradeRouteAccess: 'port' }, 'place-dry-1')));
    expect(waterFindings(here)).toEqual([]);
    expect(linesOf(here).filter((line) => NO_WATER.test(line))).toEqual([]);
  });
  it('the port taken off the desert, no new line speaks of a sea or a harbour', () => {
    const port = changed(born({ settType: 'town', terrainOverride: 'desert', tradeRouteAccess: 'road' }, 'place-dry-1'), { route: 'port' });
    const road = changed(port, { route: 'crossroads' });
    expect(OF_THE_SEA.test(port.arrivalScene)).toBe(true); // the reading sees such a line where it is true
    expect(waterOf(road).navigable).toBe(false);
    expect([road.arrivalScene, JSON.stringify(road.spatialLayout), JSON.stringify(road.settlementReason)].filter((line) => OF_THE_SEA.test(line))).toEqual([]);
    expect(waterFindings(road)).toEqual([]);
  });
  it('a harbour town whose land and road are made a desert\'s says nothing of a sea of its own', () => {
    const coast = born({ settType: 'town', terrainOverride: 'coastal', tradeRouteAccess: 'port' }, 'place-coast-1');
    expect(OF_THE_SEA.test(coast.arrivalScene + JSON.stringify(coast.spatialLayout))).toBe(true);
    const here = changed(coast, { terrain: 'desert', route: 'road' });
    expect([here.arrivalScene, JSON.stringify(here.spatialLayout), JSON.stringify(here.settlementReason)].filter((line) => OF_THE_SEA.test(line))).toEqual([]);
    expect(waterFindings(here)).toEqual([]);
  });
  it('given a coast, the port has its water', () => {
    const inland = born({ settType: 'town', terrainOverride: 'desert', tradeRouteAccess: 'road' }, 'place-dry-1');
    const here = changed(inland, { route: 'port', terrain: 'coastal', resources: 'land' });
    expect(waterOf(here).navigable).toBe(true);
    expect(here.config.nearbyResources.filter((key) => !resourcesOfLand('coastal', 'port').has(key))).toEqual([]);
  });
});
