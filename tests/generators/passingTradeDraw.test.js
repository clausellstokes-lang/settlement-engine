/**
 * E7 d of the economics-true order (the owner: goods that pass through "are randomly rolled and only happen if there are the
 * appropriate market institutions"): one draw for each such chain, on the settlement's own seed, that no other draw feels.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { PASSING_CHANCE, computeActiveChains, passingTradeDrawn, seatPassingWares } from '../../src/generators/computeActiveChains.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { deriveLifecycleChains } from '../../src/domain/worldPulse/institutionLifecycle.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { chainsOnPage } from '../../src/domain/display/chainsOnPage.js';
import { tradeListsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { passingHousesOf } from '../../src/domain/facts/passingHere.js';
import { PASSING_TRADE } from '../../src/data/passingTrade.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const houses = (...names) => names.map((name) => ({ name }));
const runs = (roster, seed, id, { route = 'port', land = [], tier = 'city' } = {}) => computeActiveChains(roster, land, tier, route, [], [], 50, [], seed).find((c) => c.chainId === id) ?? null;
const SEEDS = Array.from({ length: 400 }, (_, i) => `draw-${i}`);
const share = (roster, id) => SEEDS.filter((seed) => runs(roster, seed, id)?.entrepot === true).length / SEEDS.length;

describe('the draw', () => {
  it('rises with the number of right institutions, and is never made for none', () => {
    expect(PASSING_CHANCE).toEqual([0, 0.5, 0.75, 0.9]);
    expect(share(houses('Annual fair'), 'spices_dyes')).toBeCloseTo(0.5, 1);
    expect(share(houses('Annual fair', 'Luxury goods quarter'), 'spices_dyes')).toBeCloseTo(0.75, 1);
    expect(share(houses('Annual fair', 'Luxury goods quarter', 'International trade center'), 'spices_dyes')).toBeCloseTo(0.9, 1);
    expect(share(houses("Hunter's lodge", 'Vintner'), 'furs_north')).toBe(0);
  });

  it('answers the same for the same settlement, and one more right institution never closes a trade', () => {
    let opened = 0;
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      const one = passingTradeDrawn(seed, 'furs_north', 1);
      expect(passingTradeDrawn(seed, 'furs_north', 1)).toBe(one);
      if (one) expect(passingTradeDrawn(seed, 'furs_north', 3)).toBe(true);
      else if (passingTradeDrawn(seed, 'furs_north', 3)) opened += 1;
    }), 'the same answer each time, and one more right institution never closes a trade');
    expect(opened).toBeGreaterThan(0);
  });

  it('is made for each ware apart', () => {
    const answers = new Set(SEEDS.map((seed) => ['spices_dyes', 'furs_north', 'wine_spirits'].map((id) => passingTradeDrawn(seed, id, 1)).join()));
    expect(answers.size).toBe(8);
  });

  it('opens a trade on the trading institutions alone, and names them as the ones that carry it', () => {
    const seed = SEEDS.find((s) => passingTradeDrawn(s, 'furs_north', 1));
    const chain = runs(houses('Merchant guilds (15-40)'), seed, 'furs_north');
    expect(chain.entrepot).toBe(true);
    expect(chain.processingInstitutions.some((p) => /merchant guilds/i.test(p))).toBe(true);
    expect(runs(houses('Merchant guilds (15-40)'), seed, 'furs_north', { route: 'road' })).toBe(null);
  });

  it('is not made for a settlement with the ground itself, or for a chain that carries no ware', () => {
    expectNoSeedFailures(collectSeedFailures(SEEDS.slice(0, 40), (seed) => {
      expect(runs(houses("Hunter's lodge"), seed, 'furs_north', { land: ['hunting_grounds'] }).entrepot).toBe(true);
      expect(runs(houses('Money changers'), seed, 'transit_finance').status).toBe('entrepot');
    }), 'no draw is made for a settlement with the ground itself');
  });

  it('leaves the makers their chain where the ware does not pass, and says it does not', () => {
    const seed = SEEDS.find((s) => !passingTradeDrawn(s, 'luxury_goods', 1));
    const chain = runs(houses('Specialized metalworkers', 'Annual fair'), seed, 'luxury_goods');
    expect(chain.entrepot).toBe(false);
    expect(chain.processingInstitutions).toEqual(['Specialized metalworkers']);
    expect(runs(houses('Annual fair'), SEEDS.find((s) => !passingTradeDrawn(s, 'spices_dyes', 1)), 'spices_dyes')).toBe(null);
  });
});

describe('the forged settlement', () => {
  let towns = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    towns = Array.from({ length: 10 }, (_, i) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: i % 2 ? 'city' : 'town' }), null, { seed: `forged-${i}`, customContent: {} }));
  }, 120000);

  it('answers by its own seed, and again so when the world moves on', () => {
    let drawn = 0;
    for (const town of towns) {
      const now = deriveLifecycleChains(town);
      for (const id of Object.keys(PASSING_TRADE)) {
        const chain = town.economicState.activeChains.find((c) => c.chainId === id);
        const later = now.find((c) => c.chainId === id);
        expect(later?.entrepot, `${town._seed}: ${id}`).toBe(chain?.entrepot);
        if (!chain || chain.resourceKey && town.config.nearbyResources.includes(chain.resourceKey) || chain.substituteActive) continue;
        const right = passingHousesOf(id, town.institutions, town.config.tradeRouteAccess).length;
        expect(chain.entrepot, `${town._seed}: ${id}`).toBe(passingTradeDrawn(town._seed, id, right));
        drawn += 1;
      }
    }
    expect(drawn).toBeGreaterThan(10);
  });

  it('files the wares last, after everything the place sells, once each', () => {
    let filed = 0;
    for (const town of towns) {
      const list = town.economicState.primaryExports, wares = new Set(Object.values(PASSING_TRADE).flatMap((row) => row.wares));
      const passing = list.filter((x) => /\(transit\)/.test(x) && wares.has(x.replace(/ \(.*$/, '')));
      expect(list.slice(list.length - passing.length), town._seed).toEqual(passing);
      const again = { ...town.economicState };
      seatPassingWares(again, town.config, {});
      expect(again.primaryExports, 'seated twice is seated once').toEqual(list);
      filed += passing.length;
    }
    expect(filed).toBeGreaterThan(10);
  });

  it('shows the maker\'s own choice in Trade goods whatever the draw said', () => {
    const at = (seed, customTradeGoods) => generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: 'town', tradeRouteAccess: 'crossroads' }), ...(customTradeGoods ? { customTradeGoods } : {}) }, null, { seed, customContent: {} });
    let added = 0, removed = 0;
    for (let i = 0; i < 12 && !(added && removed); i += 1) {
      const passes = chainsOnPage(at(`maker-${i}`)).some((c) => c.chainId === 'spices_dyes' && c.passes);
      const good = 'Rare spices and exotic dyes';
      if (!passes && !added) {
        expect(tradeListsAsPrinted(at(`maker-${i}`, { exports: [good], imports: [], transit: [good], removed: [] })).exports.join()).toContain(good);
        added += 1;
      }
      if (passes && !removed) {
        const town = at(`maker-${i}`, { exports: [], imports: [], transit: [], removed: [good] });
        expect(tradeListsAsPrinted(town).exports.join()).not.toContain(good);
        expect(chainsOnPage(town).some((c) => c.chainId === 'spices_dyes')).toBe(false);
        removed += 1;
      }
    }
    expect([added, removed]).toEqual([1, 1]);
  }, 120000);

  it('reads a choice made before the forging the same way: a good forced or excluded wins over the draw', () => {
    const at = (seed, _goodsToggles = {}) => generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: 'town', tradeRouteAccess: 'crossroads' }), _goodsToggles }, null, { seed, customContent: {} });
    const good = 'Rare spices and exotic dyes', passes = (town) => chainsOnPage(town).some((c) => c.chainId === 'spices_dyes' && c.passes);
    const seeds = Array.from({ length: 12 }, (_, i) => `maker-${i}`), yes = seeds.find((s) => passes(at(s))), no = seeds.find((s) => !passes(at(s)));
    expect(tradeListsAsPrinted(at(no, { [`town_good_${good}`]: { allow: true, force: true } })).exports.join()).toContain(good);
    // the panel's own name for that good is another one: 'Rare spices and dyes'
    for (const name of [good, 'Rare spices and dyes']) {
      const without = at(yes, { [`town_good_${name}`]: { allow: false, force: false, forceExclude: true } });
      expect(tradeListsAsPrinted(without).exports.join(), name).not.toContain(good);
      expect(passes(without), name).toBe(false);
    }
  }, 120000);
});
