/**
 * tests/domain/coherence/round1EconomySpentGround.test.js: GROUND THAT IS WORKED OUT GIVES LITTLE, whatever grows or lies in it and also where magic helps it in part
 * (goodsTownInputs.js :: goodsPlanOf, goodsAccount.js). A ware that only such ground gives here is never priced as plenty and never sold abroad for being left over; and
 * where an import of it is taken off, whoever hangs on it feels that. Asked of settlements as the forge button forges them, and of the same with a ground worked out by hand.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { SUPPLY_GROUNDS } from '../../../src/data/supplyRecipes.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { goodsAccountOf } from '../../../src/domain/supply/goodsAccount.js';
import { goodsTownOf, WARE_OF_GOOD, waresOfLabel } from '../../../src/domain/supply/goodsTownInputs.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

const BUTTON = {
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customInstitutions: [], customResources: [], customTradeRoutes: [],
};
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'], EACH = 14;
const PLENTY = ['quarter_less', 'half'];
/** @type {Array<{ seed: string, s: any }>} */ const born = [];
/** @type {Array<{ seed: string, s: any }>} */ const workedOut = [];
/** @param {any} s @param {any} change */
const changed = (s, change) => { const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s }, change)); return r.ok ? r.town.settlement : null; };
const giving = (/** @type {string} */ ground) => (/** @type {any} */ (SUPPLY_GROUNDS)[ground]?.gives || []).flatMap((/** @type {string} */ good) => WARE_OF_GOOD.get(good) ?? []).filter((/** @type {string} */ w) => w !== 'grain');

/** The wares that only worked-out ground gives here, and nobody makes. @param {any} s */
function onlyFromWorkedOut(s) {
  const town = goodsTownOf(s, s.economicState.foodSecurity), { plan } = goodsAccountOf(town);
  const of = (/** @type {string[]} */ states) => new Set(Object.keys(town.grounds).filter((g) => states.includes(town.grounds[g])).flatMap(giving));
  const live = of(['sound', 'rich']);
  return [...of(['spent', 'half'])].filter((w) => !live.has(w) && !(plan.makes[w] > 0) && !(plan.toOrder[w] > 0));
}
/** @param {Array<{ seed: string, s: any }>} towns @param {(s: any) => string[]} faults */
const where = (towns, faults) => towns.flatMap(({ seed, s }) => faults(s).map((f) => `${seed}: ${f}`));
const pricedAsPlenty = (/** @type {any} */ s) => { const only = onlyFromWorkedOut(s); return s.economicState.priceSteps.filter((/** @type {any} */ p) => only.includes(p.ware) && PLENTY.includes(p.step)).map((/** @type {any} */ p) => `${p.ware} ${p.step}`); };
const soldAbroad = (/** @type {any} */ s) => { const only = onlyFromWorkedOut(s); return s.economicState.primaryExports.filter((/** @type {string} */ l) => { const wares = waresOfLabel(l); return !/transit/i.test(l) && wares.length > 0 && wares.every((/** @type {string} */ w) => only.includes(w)); }); };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const settType of SIZES) for (let i = 0; i < EACH; i++) {
    const seed = `spent-${settType}-${i}`, s = generateSettlementPipeline(birthConfig({ ...BUTTON, settType }), null, { seed, customContent: {} });
    born.push({ seed, s });
    const key = s.config.nearbyResources.filter((/** @type {string} */ k) => k in SUPPLY_GROUNDS && !s.config.nearbyResourcesDepleted.includes(k) && giving(k).length)[i % 3];
    const after = key && changed(s, { kind: 'change-resource', key, state: 'depleted' });
    if (after) workedOut.push({ seed: `${seed}, ${key} worked out`, s: after });
  }
}, 180_000);

describe('ground that is worked out', () => {
  test('both halves of the sweep hold what they ask about', () => {
    expect(born.length).toBeGreaterThanOrEqual(60);
    expect(workedOut.length).toBeGreaterThanOrEqual(60);
    for (const towns of [born, workedOut]) expect(towns.filter(({ s }) => onlyFromWorkedOut(s).length > 0).length).toBeGreaterThan(20);
  });
  test('a ware that nothing else gives here is not priced as plenty', () => {
    expect(where(born, pricedAsPlenty)).toEqual([]);
    expect(where(workedOut, pricedAsPlenty)).toEqual([]);
  });
  test('nor is it sold abroad', () => {
    expect(where(born, soldAbroad)).toEqual([]);
    expect(where(workedOut, soldAbroad)).toEqual([]);
  });
  test('salt flats that magic helps in part: the import is felt when it leaves', () => {
    const s = generateSettlementPipeline(birthConfig({ ...BUTTON, settType: 'village', culture: 'germanic', terrainOverride: 'coastal', tradeRouteAccess: 'road', nearbyResourcesRandom: false, nearbyResources: ['fishing_grounds', 'salt_flats', 'marshlands'], nearbyResourcesDepleted: ['salt_flats'], selectedStressesRandom: false }), null, { seed: 'spent-salt-0', customContent: {} });
    const before = goodsTownOf(s, s.economicState.foodSecurity), { salt } = goodsAccountOf(before).goods;
    expect(before.grounds.salt_flats, 'magic helps the flats in part').toBe('half');
    expect(salt.local, 'and gives a part of what the village uses').toBeLessThan(1);
    expect([salt.over, salt.sold]).toEqual([0, 0]);
    const label = s.economicState.primaryImports.find((/** @type {string} */ l) => /^Salt\b/.test(l));
    expect(label, 'so the rest is bought').toBeTruthy();
    const after = changed(s, { kind: 'remove-import', label });
    const step = (/** @type {any} */ t) => t.economicState.priceSteps.find((/** @type {any} */ p) => p.ware === 'salt')?.step;
    expect(PLENTY).not.toContain(step(s));
    expect(['half_more', 'double', 'triple']).toContain(step(after));
  });
});
