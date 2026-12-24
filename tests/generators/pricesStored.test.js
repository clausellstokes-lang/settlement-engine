/**
 * tests/generators/pricesStored.test.js: WHAT A FORGED SETTLEMENT STORES OF ITS PRICES (domain/supply/settlePrices.js, laid at the end of
 * `generateNarratives`). In the shape of display/priceWords.js; the same as the account of the finished settlement gives; and nothing of
 * it in a settlement of an older law, which is otherwise the same place. A change of a finished settlement works them anew.
 */
import { describe, expect, it } from 'vitest';
import { DERIVED_OFFERS } from '../../src/data/townOffers.js';
import { TIER_ORDER } from '../../src/data/constants.js';
import { loadLivingContentRoster } from '../../src/domain/content/livingContentSeam.js';
import { birthConfig } from '../../src/domain/density/densityCreateBoundary.js';
import { isPriceStep, NO_PRICE } from '../../src/domain/display/priceWords.js';
import { FORTUNE_LAW_CONFIG_KEY, hasGoodsAccount, SIZE_RELATIVE_FORTUNE_LAW_VERSION } from '../../src/domain/fortune/fortuneLaw.js';
import { settlePrices } from '../../src/domain/supply/settlePrices.js';
import { takeUnits, workTown } from '../../src/domain/townEdit/houseWorking.js';
import { generateFoodSecurity } from '../../src/generators/foodGenerator.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { standingConfigOf } from '../../src/generators/economy/prosperity.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** @typedef {any} Town */
/** @param {string} tier @param {string} seed @param {Record<string, unknown>} [more] @param {number} [law] @returns {Town} */
function forged(tier, seed, more = {}, law) {
  const config = /** @type {any} */ (birthConfig({ settType: tier, culture: 'germanic', tradeRouteAccess: 'road', terrainType: 'plains', monsterThreat: 'frontier', ...more }));
  if (law !== undefined) config[FORTUNE_LAW_CONFIG_KEY] = law;
  return generateSettlementPipeline(config, null, { seed, customContent: {} });
}
const crisis = (/** @type {string} */ type) => ({ selectedStresses: [type], stressType: type, selectedStressesRandom: false });
/** What a record says of prices. @param {Town} town */
const told = (town) => ({
  rows: Object.values(town.availableServices).flat().map((/** @type {any} */ r) => [r.name, r.institution, r.price]),
  wares: town.economicState.priceSteps, offers: town.economicState.offerSteps,
});
/** The same town without a word of its prices. @param {Town} town */
function without(town) {
  const s = structuredClone(town);
  for (const rows of Object.values(s.availableServices)) for (const row of /** @type {any[]} */ (rows)) delete row.price;
  delete s.economicState.priceSteps; delete s.economicState.offerSteps;
  for (const bag of [s.config, s._config]) if (bag) delete bag[FORTUNE_LAW_CONFIG_KEY];
  return s;
}
await loadLivingContentRoster();
const TOWNS = [...TIER_ORDER.map((tier, i) => forged(tier, `prices-${i}`)), forged('town', 'prices-siege', crisis('under_siege')), forged('city', 'prices-famine', crisis('famine'))];

describe('what a settlement stores of its prices', () => {
  it('steps only, on the rows, the wares and the entries a page derives', () => {
    let priced = 0;
    for (const town of TOWNS) {
      expect(hasGoodsAccount(town)).toBe(true);
      const { rows, wares, offers } = told(town);
      for (const [name, house, price] of rows) expect(price === undefined || price === NO_PRICE || (isPriceStep(price) && price !== 'usual'), `${name}, ${house}: ${price}`).toBe(true);
      for (const { ware, step, ...rest } of wares) expect([typeof ware, isPriceStep(step) && step !== 'usual', rest]).toEqual(['string', true, {}]);
      const roster = new Set(town.institutions.map((/** @type {any} */ h) => h.name));
      for (const { name, institution, step, ...rest } of offers) {
        expect([DERIVED_OFFERS.some((o) => o.name === name), roster.has(institution), step !== 'usual', rest], name).toEqual([true, true, true, {}]);
      }
      priced += rows.filter(([, , price]) => isPriceStep(price)).length + wares.length;
    }
    expect(priced, 'positive control').toBeGreaterThan(20);
  });

  it('they are what the account of the finished settlement gives', () => {
    for (const town of TOWNS) {
      const again = structuredClone(town);
      const calm = !town.config.stressTypes?.length;
      settlePrices(again, calm ? town.economicState.foodSecurity : generateFoodSecurity(town.tier, town.institutions, { ...standingConfigOf(town.config), _fortuneSeed: town._seed }));
      expect(told(again), town._seed).toEqual(told(town));
    }
  });

  it('a settlement of the law before stores none, and is the same place', () => {
    expectNoSeedFailures(collectSeedFailures(/** @type {const} */ ([['village', 'prices-2', {}], ['town', 'prices-siege', crisis('under_siege')]]), ([tier, seed, more]) => {
      const old = forged(tier, seed, more, SIZE_RELATIVE_FORTUNE_LAW_VERSION);
      expect(told(old).rows.every(([, , price]) => price === undefined)).toBe(true);
      expect([old.economicState.priceSteps, old.economicState.offerSteps]).toEqual([undefined, undefined]);
      expect(without(old)).toEqual(without(TOWNS.find((t) => t._seed === seed)));
    }), 'a settlement of the law before');
  });
});

describe('a change of a finished settlement', () => {
  const town = TOWNS[3];
  it('works the same prices from the same settlement', () => {
    expect(told(workTown(town, town.institutions))).toEqual(told(town));
  });
  it('a siege moves them, and a row whose price alone moved keeps whatever else it holds', () => {
    const calm = workTown(town, town.institutions);
    const besieged = workTown({ ...town, config: { ...town.config, stressTypes: ['under_siege'], stressType: 'under_siege' } }, town.institutions);
    expect(told(besieged)).not.toEqual(told(calm));
    const [category, rows] = /** @type {[string, any[]]} */ (Object.entries(calm.availableServices).find(([key, list]) => /** @type {any[]} */ (list).some((row, i) => {
      const twin = besieged.availableServices[key]?.[i];
      return twin?.name === row.name && twin.desc === row.desc && twin.price !== row.price;
    })));
    const at = rows.findIndex((row, i) => besieged.availableServices[category][i]?.name === row.name && besieged.availableServices[category][i].desc === row.desc && besieged.availableServices[category][i].price !== row.price);
    const stored = structuredClone(town);
    Object.assign(stored.availableServices[category][at], { desc: 'My own words.' });
    const { parts, units } = takeUnits(stored, calm, besieged);
    expect(parts.availableServices[category].find((/** @type {any} */ r) => r.name === rows[at].name && r.institution === rows[at].institution)).toMatchObject({ desc: 'My own words.', price: besieged.availableServices[category][at].price });
    expect(units.some((u) => u.path.join('.') === `availableServices.${category}.price` && u.institution === null)).toBe(true);
    expect(parts.economicState.priceSteps).toEqual(besieged.economicState.priceSteps);
  });
});
