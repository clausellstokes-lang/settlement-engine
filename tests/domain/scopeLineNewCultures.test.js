/**
 * THE GUIDE'S LINE ON A WEST OR EAST AFRICAN PLACE NAMES ONLY WHAT THE PLACE HOLDS (run 20, finding F3, 2026-12-23): the hillside, the
 * market, the ruler with a titled council and the court that travels are read against the record, as every older culture's clauses are
 * (`domain/summary/settlementQuickGuide.js :: scopeAgainstRule`). Births of the census's own seeds; of its 720, 105 are such places, and
 * before the cure 47 were given a market none stands in, and 45 of the 53 East African ones a hillside they do not stand on.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { cultureScopeLine } from '../../src/domain/summary/settlementQuickGuide.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { censusPlan, configOf } from '../components/pageCensusWalk.shared.mjs';

/** [seed, what must NOT print, what the line prints] */
const ROWS = /** @type {ReadonlyArray<[string, string[], string]>} */ ([
  // a desert thorp, no market, a headwoman
  ['r2r-thorp-4', ['hillside', 'market', 'court'], 'built of round thatched houses on desert ground.'],
  // a hamlet of the plains, no market, a feudal stewardship: the court stays, the market and the hillside go
  ['r2r-hamlet-0', ['hillside', 'market'], 'built of round thatched houses on the open plain, around a court that travels.'],
  // a hamlet, no market, a household council
  ['r2r-hamlet-12', ['market', 'ruler'], 'built of earth around compounds.'],
  // a city under an occupation, its market standing: who holds the place is said, as of every other culture
  ['r2s-occupied-city-0', ['court'], 'around a weekly market, held, for now, by another power.'],
]);

/** @type {Map<string, any>} */
const born = new Map();
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const plan = censusPlan('r2');
  for (const [seed] of ROWS) born.set(seed, generateSettlementPipeline(configOf(plan.find((r) => r.seed === seed), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} }));
}, 120_000);

describe('the scope line of the two African cultures says only what the place holds', () => {
  it('no hillside off the hills, no market where none stands, no ruler or court where no lord or crown rules', () => {
    expectNoSeedFailures(collectSeedFailures(ROWS, ([seed, gone, instead]) => {
      for (const words of gone) expectAbsentWithAnchor(cultureScopeLine(born.get(seed)), words, instead, seed);
    }), 'a clause the record does not bear printed');
  });

  it('the authored phrase stands whole where the record holds all of it', () => {
    /** @param {string} key @param {string} label @param {object} [more] */
    const place = (key, label, more = {}) => ({
      name: 'A place', tier: 'town', population: 2400, culturalIdentity: { key, label },
      config: { terrainType: 'hills', tradeRouteAccess: 'road' },
      institutions: [{ name: 'Weekly market' }], powerStructure: { government: 'Royal Authority', factions: [] }, ...more,
    });
    const west = place('west_african', 'West-African-inspired');
    const east = place('east_african', 'East-African-inspired');
    expect([factsOf(/** @type {any} */ (west)).market, factsOf(/** @type {any} */ (west)).rulerKind]).toEqual([true, 'lord']);
    expect(cultureScopeLine(/** @type {any} */ (west))).toBe('West-African-inspired, built of earth around compounds and a market, under a ruler and a titled council.');
    expect(cultureScopeLine(/** @type {any} */ (east))).toBe('East-African-inspired, built of round thatched houses on the hillside, around a weekly market and a court that travels.');
    // a palace holds the court, so it does not travel
    const palace = place('east_african', 'East-African-inspired', { tier: 'metropolis', population: 30000, institutions: [{ name: 'Weekly market' }, { name: 'Palace/government complex' }] });
    expect(cultureScopeLine(/** @type {any} */ (palace))).toBe('East-African-inspired, built of round thatched houses on the hillside, around a weekly market.');
  });
});
