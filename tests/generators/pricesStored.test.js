/**
 * tests/generators/pricesStored.test.js: WHAT A FORGED SETTLEMENT STORES OF ITS PRICES AND ITS WANTS (domain/supply/settlePrices.js, laid at the end of
 * `generateNarratives`). In the shape of display/priceWords.js; the same as the account of the finished settlement gives; and nothing of
 * it in a settlement of an older law, which is the same place otherwise, but for what reads a line's status. A change of a finished settlement works them anew.
 */
import { describe, expect, it } from 'vitest';
import { CRISIS_SERVICES } from '../../src/data/crisisServices.js';
import { DERIVED_OFFERS } from '../../src/data/townOffers.js';
import { TIER_ORDER } from '../../src/data/constants.js';
import { nobodyPaysFor, serviceKindOf } from '../../src/data/serviceKinds.js';
import { loadLivingContentRoster } from '../../src/domain/content/livingContentSeam.js';
import { birthConfig } from '../../src/domain/density/densityCreateBoundary.js';
import { isPriceStep, NO_PRICE, priceRankOf } from '../../src/domain/display/priceWords.js';
import { WARE_NAMES } from '../../src/domain/display/wareNames.js';
import { FORTUNE_LAW_CONFIG_KEY, hasGoodsAccount, SIZE_RELATIVE_FORTUNE_LAW_VERSION } from '../../src/domain/fortune/fortuneLaw.js';
import { applyInstitutionRenameToSettlement } from '../../src/domain/institutionRename.js';
import { institutionMatchesProcessor } from '../../src/domain/institutions/processorMatch.js';
import { WARE_OF_GOOD } from '../../src/domain/supply/goodsTownInputs.js';
import { goodsOfListName } from '../../src/domain/supply/listNameGoods.js';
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
  rows: Object.values(town.availableServices).flat().map((/** @type {any} */ r) => [r.name, r.institution, r.price, r.why]),
  wares: town.economicState.priceSteps, offers: town.economicState.offerSteps, marks: town.economicState.supplyMarks,
  lines: town.economicState.activeChains.map((/** @type {any} */ c) => [c.chainId, c.status, c.supply]),
});
/** What the account doesn't touch. @param {Town} town */
const rest = (town) => ({
  name: town.name, population: town.population, food: town.economicState.foodSecurity,
  people: town.npcs.map((/** @type {any} */ n) => [n.name, n.role]), houses: town.institutions,
  services: Object.values(town.availableServices).flat().map((/** @type {any} */ { price: _, why: _why, ...row }) => row),
});
/** The same, but for what a place's prosperity has a say in: which services it has, and how long its stores last. @param {Town} town */
const ground = (town) => { const { services: _, food: _food, ...more } = rest(town); return more; };
await loadLivingContentRoster();
const TOWNS = [...TIER_ORDER.map((tier, i) => forged(tier, `prices-${i}`)), forged('town', 'prices-siege', crisis('under_siege')), forged('city', 'prices-famine', crisis('famine'))];

describe('what a settlement stores of its prices', () => {
  it('steps only, on the rows, the wares and the entries a page derives', () => {
    let priced = 0;
    for (const town of TOWNS) {
      expect(hasGoodsAccount(town)).toBe(true);
      const { rows, wares, offers } = told(town);
      for (const [name, house, price] of rows) expect(price === undefined || price === NO_PRICE || (isPriceStep(price) && price !== 'usual'), `${name}, ${house}: ${price}`).toBe(true);
      for (const { ware, step, why, ...rest } of wares) expect([typeof ware, isPriceStep(step) && step !== 'usual', typeof why, rest]).toEqual(['string', true, 'string', {}]);
      const roster = new Set(town.institutions.map((/** @type {any} */ h) => h.name));
      for (const { name, institution, step, why, ...rest } of offers) {
        expect([DERIVED_OFFERS.some((o) => o.name === name), roster.has(institution), step !== 'usual', typeof why, rest], name).toEqual([true, true, true, step === NO_PRICE ? 'undefined' : 'string', {}]);
      }
      priced += rows.filter(([, , price]) => isPriceStep(price)).length + wares.length;
    }
    expect(priced, 'positive control').toBeGreaterThan(20);
  });
  it('every entry a page derives is of a kind, but the buying, renting and holding of land; and nobody pays to claim open ground', () => {
    expect(DERIVED_OFFERS.filter(({ name, bearers }) => !serviceKindOf(name, bearers[0])).map(({ name }) => name)).toEqual(['Land tenancy', 'Property sales', 'Land sales']);
    expect(DERIVED_OFFERS.filter(({ name, bearers }) => nobodyPaysFor(name, bearers[0])).map(({ name }) => name)).toEqual(['Land claims']);
    const [land] = DERIVED_OFFERS.filter(({ name }) => name === 'Land claims');
    const claims = TOWNS.flatMap((town) => town.economicState.offerSteps.filter((/** @type {any} */ o) => o.name === 'Land claims'));
    expect(claims.length, 'positive control').toBeGreaterThan(0);
    expect(claims.every((o) => o.step === NO_PRICE && [...land.bearers, ...(land.fallback || [])].includes(o.institution))).toBe(true);
    expect(TOWNS.some((town) => town.economicState.offerSteps.some((/** @type {any} */ o) => isPriceStep(o.step))), 'and others have a price').toBe(true);
  });
  it('its lists say what its prices say: no ware is sold and bought, and nothing sold is dear for any other reason than a crisis that wants it', () => {
    const waresOf = (/** @type {string} */ label) => (goodsOfListName(label) || []).flatMap((good) => WARE_OF_GOOD.get(good) ?? []);
    let sales = 0;
    for (const town of TOWNS) {
      const { primaryExports, primaryImports, priceSteps } = town.economicState;
      const steps = new Map(priceSteps.map((/** @type {any} */ row) => [row.ware, row]));
      const dear = (/** @type {string} */ ware) => priceRankOf(steps.get(ware)?.step ?? 'usual') >= priceRankOf('half_more') && !steps.get(ware).why.startsWith('want:');
      const own = primaryExports.filter((/** @type {string} */ label) => !/transit/i.test(label)).map(waresOf).filter((/** @type {string[]} */ wares) => wares.length);
      for (const wares of own) expect(wares.every(dear), `${town.name}: ${wares}`).toBe(false);
      sales += own.length;
      const lacks = primaryImports.filter((/** @type {string} */ label) => !/luxury|silk|spice|exotic|wine/i.test(label)).flatMap(waresOf);
      if (!town.config.stressTypes?.includes('under_siege')) expect(lacks.filter((/** @type {string} */ ware) => own.flat().includes(ware)), town.name).toEqual([]);
    }
    expect(sales, 'positive control').toBeGreaterThan(20);
  });
  it('no sentence on the income names a trade the lists do not hold', () => {
    const trades = [[/Much of the salt fish goes to other settlements/, 'primaryExports', /salt(?:ed)? fish/i], [/sold to other towns, so what it earns/, 'primaryExports', /^coal/i],
      [/Grain bought in farming country/, 'primaryImports', /grain/i], [/none is left to sell/, 'primaryExports', null]];
    for (const { name, economicState } of TOWNS) for (const { desc } of economicState.incomeSources) for (const [says, list, good] of trades) {
      if (!says.test(desc || '')) continue;
      expect(economicState[list].some((/** @type {string} */ label) => (good || /grain|flour/i).test(label)), `${name}: ${desc}`).toBe(!!good);
    }
  });
  it('a ruined institution makes nothing, serves nobody and has no price: the place is as if it had none', () => {
    const town = structuredClone(TOWNS[3]);
    const cases = town.institutions.map((/** @type {any} */ _, /** @type {number} */ i) => i);
    const laid = (/** @type {any[]} */ institutions) => {
      const record = { ...structuredClone(town), institutions };
      settlePrices(record, town.economicState.foodSecurity);
      return { ...told(record), rows: null, houses: null };
    };
    const whole = laid(town.institutions);
    let moved = 0;
    expectNoSeedFailures(collectSeedFailures(cases, (at) => {
      const without = laid(town.institutions.filter((/** @type {any} */ _, /** @type {number} */ i) => i !== at));
      for (const mark of [{ status: 'ruined' }, { _worldPulseInactive: true }]) expect(laid(town.institutions.map((/** @type {any} */ house, /** @type {number} */ i) => (i === at ? { ...house, ...mark } : house)))).toEqual(without);
      if (JSON.stringify(without) !== JSON.stringify(whole)) moved += 1;
    }), 'institutions');
    expect(moved, 'positive control').toBeGreaterThan(3);
  });
  it('an institution given another name keeps its marks and the prices of its entries', () => {
    const town = structuredClone(TOWNS[3]);
    const [{ name: was }, { name: other }] = town.institutions;
    const [steps, marks] = [(/** @type {string} */ house) => ({ name: 'Mage hire', institution: house, step: 'double', why: 'few:spells' }), (/** @type {string} */ house) => ({ house, state: 'short', wares: ['paper'] })];
    Object.assign(town.economicState, { offerSteps: [was, other].map(steps), supplyMarks: [was, other].map(marks) });
    applyInstitutionRenameToSettlement(town, was, 'The Red Door');
    expect([town.economicState.offerSteps, town.economicState.supplyMarks]).toEqual([['The Red Door', other].map(steps), ['The Red Door', other].map(marks)]);
  });

  it('a reason beside every step and beside nothing else: one that pushes the price the way it went, and never the ware itself', () => {
    const every = [...TOWNS, ...Object.keys(CRISIS_SERVICES).map((type, i) => forged(TIER_ORDER[1 + (i % 5)], `reasons-${type}`, crisis(type)))];
    const seen = new Set();
    for (const town of every) {
      const { rows, wares, offers } = told(town);
      const priced = [...rows.map(([name, institution, price, why]) => ({ name, institution, step: price === NO_PRICE ? undefined : price, why })), ...offers, ...wares.map((/** @type {any} */ w) => ({ ...w, name: w.ware }))];
      for (const { name, institution, step, why, ware } of priced) {
        if (step === undefined || step === NO_PRICE) { expect(why, name).toBeUndefined(); continue; }
        const [cause, of, more] = why.split(':');
        seen.add(cause);
        expect(priceRankOf(step) > priceRankOf('usual') ? ['short', 'makers', 'outside', 'few', 'want', 'fewer'] : ['much', 'many', 'idle', 'more'], `${name}: ${why}`).toContain(cause);
        if (ware) expect([of, more], why).not.toContain(ware);
        if (['want', 'idle', 'fewer', 'more'].includes(cause)) expect(town.config.stressTypes, `${name}: ${why}`).toContain(of);
        else if (['few', 'many'].includes(cause)) expect(of, `${name}: ${why}`).toBe(serviceKindOf(name, institution)?.kind);
        else if (of) expect(Object.keys(WARE_NAMES), why).toContain(of);
        if (more) expect(Object.keys(WARE_NAMES), why).toContain(more);
      }
    }
    expect([...seen].sort(), 'positive control').toEqual(expect.arrayContaining(['few', 'idle', 'makers', 'many', 'much', 'outside', 'short', 'want']));
  });

  it('what an institution lacks: a row only for one that is here, and no line of supply that says otherwise', () => {
    const worse = ['bought', 'short', 'stopped'];
    let lines = 0;
    for (const town of TOWNS) {
      const marks = new Map(town.economicState.supplyMarks.map((/** @type {any} */ m) => [m.house, m]));
      expect(marks.size).toBe(town.economicState.supplyMarks.length);
      for (const house of marks.keys()) expect(town.institutions.some((/** @type {any} */ h) => h.name === house), house).toBe(true);
      for (const chain of town.economicState.activeChains) {
        if (!chain.supply) { expect(['impaired', 'vulnerable']).not.toContain(chain.status); continue; }
        lines += 1;
        // A line that magic holds up keeps that status: it is how the account knows what its ground gives.
        if (chain.status !== 'magically_sustained') expect(chain.status).toBe(chain.supply.state === 'bought' ? 'vulnerable' : 'impaired');
        // One of those who work the line lacks at least as much.
        const own = town.institutions.filter((/** @type {any} */ h) => chain.processingInstitutions.some((/** @type {string} */ p) => institutionMatchesProcessor(h, p))).map((/** @type {any} */ h) => marks.get(h.name)).filter(Boolean);
        expect(Math.max(...own.map(({ state }) => worse.indexOf(state))), chain.chainId).toBeGreaterThanOrEqual(worse.indexOf(chain.supply.state));
      }
    }
    expect(lines, 'positive control').toBeGreaterThan(3);
  });

  it('they are what the account of the finished settlement gives', () => {
    for (const town of TOWNS) {
      const again = structuredClone(town);
      const calm = !town.config.stressTypes?.length;
      settlePrices(again, calm ? town.economicState.foodSecurity : generateFoodSecurity(town.tier, town.institutions, { ...standingConfigOf(town.config), _fortuneSeed: town._seed }));
      expect(told(again), town._seed).toEqual(told(town));
    }
  });

  it('a settlement of the law before stores none, and is the same place with the same people', () => {
    expectNoSeedFailures(collectSeedFailures(/** @type {const} */ ([['village', 'prices-2', {}], ['town', 'prices-siege', crisis('under_siege')]]), ([tier, seed, more]) => {
      const old = forged(tier, seed, more, SIZE_RELATIVE_FORTUNE_LAW_VERSION);
      expect(told(old).rows.every(([, , price]) => price === undefined)).toBe(true);
      const { priceSteps, offerSteps, supplyMarks, activeChains } = old.economicState;
      expect([priceSteps, offerSteps, supplyMarks]).toEqual([undefined, undefined, undefined]);
      expect(activeChains.some((/** @type {any} */ c) => 'supply' in c)).toBe(false);
      expect(ground(old)).toEqual(ground(TOWNS.find((t) => t._seed === seed)));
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
