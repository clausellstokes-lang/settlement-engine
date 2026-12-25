/**
 * tests/generators/supplyNeverContradicts.test.js: IN A FORGED SETTLEMENT NO TWO PLACES CONTRADICT EACH OTHER ABOUT A GOOD. Economics never says of a
 * chain that it runs where every institution that works it lacks something; nothing is called short of a good that is there in full by the
 * account; and an entry of Services never says a good twice, nor that it is short and more than needed.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { billOf, servicesOf } from '../../src/components/new/tabs/servicesView.js';
import { chainLineShown, supplyOfHouse, supplyOfRow } from '../../src/domain/display/supplyShown.js';
import { wareNameOf } from '../../src/domain/display/wareNames.js';
import { houseWords, sourceGround } from '../../src/domain/display/houseLack.js';
import { resourceGapLines } from '../../src/domain/display/validationOnPage.js';
import { housesOnSpentGround } from '../../src/domain/facts/houseInputAtHand.js';
import { tradeAtWorkOf } from '../../src/domain/facts/tradeAtWork.js';
import { liveInstitutions } from '../../src/domain/institutions/institutionRoster.js';
import { institutionMatchesProcessor } from '../../src/domain/institutions/processorMatch.js';
import { goodsAccountOf } from '../../src/domain/supply/goodsAccount.js';
import { finishedGoodsTownOf } from '../../src/domain/supply/settlePrices.js';
import { forgedTown } from '../helpers/forgedForPrices.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** @type {Array<{ seed: string, town: any }>} */
const towns = [];
beforeAll(async () => {
  for (const [settType, tradeRouteAccess, crises] of /** @type {Array<[string, string, string[]]>} */ ([
    ['village', 'road', []], ['town', 'isolated', []], ['town', 'road', ['wartime']], ['city', 'isolated', []], ['city', 'road', ['under_siege']], ['metropolis', 'road', []],
    ['metropolis', 'isolated', ['wartime']],
  ])) for (const n of [1, 2]) {
    const seed = `never-contradicts-${settType}-${tradeRouteAccess}-${crises.join('+') || 'calm'}-${n}`;
    towns.push({ seed, town: await forgedTown(seed, { settType, tradeRouteAccess, selectedStresses: crises }) });
  }
}, 240000);
/** A hair under the whole. */
const FULL = 0.97;
const lacks = (/** @type {any} */ lack) => lack?.state === 'short' || lack?.state === 'stopped';

describe('what is said of a good', () => {
  it('a chain lacks something where every institution that works it does', () => {
    let seen = 0;
    expectNoSeedFailures(collectSeedFailures(towns, ({ seed, town }) => {
      for (const chain of town.economicState.activeChains.filter((/** @type {any} */ c) => c.status !== 'unexploited')) {
        const workers = liveInstitutions(town).filter((/** @type {any} */ h) => !/^access to/i.test(h.name) && chain.processingInstitutions.some((/** @type {string} */ p) => institutionMatchesProcessor(h, p)));
        if (!workers.length || !workers.every((/** @type {any} */ h) => lacks(supplyOfHouse(town, h.name)))) continue;
        seen += 1;
        const { state, word } = chainLineShown(town, chain);
        expect([state].filter((x) => x === 'active' || x === 'trade dependent'), `${seed} ${chain.label}: ${word}`).toEqual([]);
      }
    }), 'a chain that runs over institutions that all lack something');
    expect(seen).toBeGreaterThan(5);
  });
  it('nothing is short of a good that is there in full', () => {
    let seen = 0;
    expectNoSeedFailures(collectSeedFailures(towns, ({ seed, town }) => {
      const { goods } = goodsAccountOf(finishedGoodsTownOf(town, town.economicState.foodSecurity)); // ROUND 1, wealth (2026-12-25): the marks are laid by the finished account, which counts what is laid by under a siege
      const rows = [...town.economicState.supplyMarks, ...town.economicState.activeChains.flatMap((/** @type {any} */ c) => c.supply ?? [])].filter(lacks);
      seen += rows.length;
      for (const { house, wares } of rows) expect(wares.filter((/** @type {string} */ w) => goods[w].there >= FULL), `${seed} ${house}`).toEqual([]);
    }), 'short of a good that is there in full');
    expect(seen).toBeGreaterThan(20);
  });
  it('an entry of Services says a good once, and never that it is short and more than needed', () => {
    let seen = 0;
    expectNoSeedFailures(collectSeedFailures(towns, ({ seed, town }) => {
      const bill = billOf(town, servicesOf(town, town.availableServices, 'owner'));
      for (const { svc } of bill.allServices) {
        const lack = typeof svc === 'object' ? supplyOfRow(town, 'service', svc) : null;
        const price = bill.priceOf(svc);
        if (!lack?.mark || !price || price.saysLack) continue;
        seen += 1;
        const [cause, ware] = String(svc.why ?? '').split(':');
        const again = ware && ['short', 'much', 'outside'].includes(cause) ? lack.nouns.filter((noun) => noun === wareNameOf(ware)) : [];
        // beside a lack, "more of it than needed" would be read of the good it is short of
        expect([...again, ...(svc.why === 'much' ? ['it'] : [])], `${seed} ${svc.institution}: ${svc.name}`).toEqual([]);
      }
    }), 'an entry that contradicts itself');
    expect(seen).toBeGreaterThan(20);
  });
  it('a quarry on used-up ground has nothing to sell though the place has stone without it, as the resources say (the slips list, 282)', async () => {
    const town = await forgedTown('r2r-city-1-used-up-quarry', { settType: 'city', tradeRouteAccess: 'road', selectedStresses: [], nearbyResourcesRandom: false, nearbyResources: ['stone_quarry', 'grain_fields'] });
    const quarry = { name: 'Stone quarry', catalogId: 'stone_quarry', category: 'Economy', status: 'active' };
    const record = { ...town, institutions: [...town.institutions.filter((/** @type {any} */ h) => !/quarry|mine|mason/i.test(h.name)), quarry],
      config: { ...town.config, nearbyResources: ['stone_quarry', 'grain_fields'], nearbyResourcesDepleted: ['stone_quarry'] },
      economicState: { ...town.economicState, supplyMarks: [], activeChains: town.economicState.activeChains.filter((/** @type {any} */ c) => c.resourceKey !== 'stone_quarry') } };
    expect([...housesOnSpentGround(record).keys(), sourceGround(record, quarry)]).toEqual(['Stone quarry', 'Stone quarry']);
    expect(supplyOfHouse(record, 'Stone quarry')).toMatchObject({ state: 'stopped', words: 'Stopped for lack of stone' });
    expect(resourceGapLines(record).map(({ impact }) => impact.toLowerCase())).toContain(`${houseWords(quarry, record)} is worked out.`.toLowerCase());
    expect(tradeAtWorkOf(record, 'cut stone')).toBe(false);
  });
});
