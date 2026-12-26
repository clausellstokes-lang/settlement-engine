/**
 * priceReasons.test.js: WHY A PRICE ISN'T THE USUAL ONE, on small places built by hand, one for each cause; then over drawn places in every
 * crisis; and that a reader's shared page names every crisis that a reason may name.
 */
import { describe, expect, it } from 'vitest';
import { CRISIS_SERVICES } from '../../../src/data/crisisServices.js';
import { CRISIS_GOODS } from '../../../src/data/goodsTable.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { goodsAccountOf, priceStepsOf, whyOfWare, workGoods } from '../../../src/domain/supply/goodsAccount.js';
import { pushesOf, reasonOf, toldOf } from '../../../src/domain/supply/priceReasons.js';
import { storedPriceOf } from '../../../src/domain/supply/servicePrices.js';
import { drawnTowns, quietGoods, smallWorld, wareAt } from '../../helpers/goodsTowns.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const why = (/** @type {any} */ world, /** @type {string} */ ware) => whyOfWare(workGoods(smallWorld(world)).goods[ware]);
const PLENTY = { charcoal: 10000 };
const FORGE = { people: { tools: 100 }, can: { tools: 100, bar_iron: 100 } };

describe('a ware, its reason', () => {
  it.each([
    ['the mines are used up: the tools lack iron ore, not iron', { ...FORGE, land: { ...PLENTY, iron_ore: 3 } }, 'tools', 'short:iron_ore'],
    ['so does the iron', { ...FORGE, land: { ...PLENTY, iron_ore: 3 } }, 'bar_iron', 'short:iron_ore'],
    ['the ore itself: there is too little of it', { ...FORGE, land: { ...PLENTY, iron_ore: 3 } }, 'iron_ore', 'short'],
    ['ore enough and no smelter: the tools lack iron', { ...FORGE, can: { tools: 100 }, land: { ...PLENTY, iron_ore: 100 } }, 'tools', 'short:bar_iron'],
    ['the iron: nobody makes it', { ...FORGE, can: { tools: 100 }, land: { ...PLENTY, iron_ore: 100 } }, 'bar_iron', 'makers'],
    ['iron enough and few smiths', { ...FORGE, can: { tools: 20, bar_iron: 100 }, land: { ...PLENTY, iron_ore: 100 } }, 'tools', 'makers'],
    ['twice the wool people need', { people: { wool: 100 }, land: { wool: 200 } }, 'wool', 'much'],
    ['nothing made here, and a road', { people: { tools: 100 }, open: 1 }, 'tools', 'outside'],
    ['smiths whose iron comes from outside', { people: { arms: 100 }, can: { arms: 100 }, land: PLENTY, open: 1, carriage: 2.4 }, 'arms', 'outside:bar_iron'],
  ])('%s', (_told, world, ware, reason) => { expect(why(world, ware)).toBe(reason); });

  it('a failed harvest: the grain is short, and flour and bread are short of grain, however the crisis raises them', () => {
    const [town] = drawnTowns(4, { crises: ['famine'], road: 'none' }).slice(3);
    for (const [grown, wares] of /** @type {Array<[number, string[]]>} */ ([[40, ['grain', 'flour', 'bread']], [90, ['grain', 'flour']]])) {
      const food = { need: 100, grown, carried: 0, magic: 0, surplus: false };
      const { goods } = goodsAccountOf({ ...town, food, quietFood: { ...food, grown: 100 } });
      expect(wares.map((w) => whyOfWare(goods[w])), String(grown)).toEqual(['short', 'short:grain', 'short:grain'].slice(0, wares.length));
    }
  });
  it('where a crisis alone makes a ware dearer, it is the crisis', () => {
    const town = { ...drawnTowns(4)[3], road: 'open', food: { need: 100, grown: 100, carried: 0, magic: 0, surplus: false }, crises: ['mass_migration'] };
    expect(whyOfWare(goodsAccountOf({ ...town, quietFood: town.food }).goods.grain)).toBe('want:mass_migration');
  });
});

describe('a service, its reason', () => {
  /** @param {any} account @param {string} name @param {string} house */
  const reason = (account, name, house) => /** @type {any} */ (storedPriceOf(account, name, house))?.why;
  const at = (/** @type {string[]} */ crises, /** @type {Record<string, number>} */ kinds = {}, /** @type {Record<string, any>} */ goods = {}, /** @type {any} */ plan = {}) => {
    const account = quietGoods(crises);
    Object.assign(account.plan, { kinds, ...plan });
    for (const [w, ware] of Object.entries(goods)) account.goods[w] = { ...account.goods[w], ...ware };
    return account;
  };
  it('who asks for it, and whose hands are left', () => {
    expect(reason(at(['plague_onset']), 'Burial', 'Graveyard')).toBe('want:plague_onset');
    expect(reason(at(['under_siege']), 'Lodging', 'Inn/Tavern')).toBe('idle:under_siege');
    expect(reason(at(['wartime']), 'Cargo loading and unloading', 'Dockworker crews')).toBe('fewer:wartime');
    expect(reason(at(['mass_migration'], {}, {}, { direction: 'arrivals' }), 'Labor hire', 'Mine (open cast)')).toBe('more:mass_migration');
  });
  it('how many offer it', () => {
    expect(reason(at([], { healing: 1 }, {}, { size: 5 }), 'Healing', 'Hospital (small)')).toBe('few:healing');
    expect(reason(at([], { rooms: 6 }, {}, { size: 2 }), 'Lodging', 'Inn/Tavern')).toBe('many:rooms');
  });
  it('its goods, by the reason of the ware that moves it most', () => {
    expect(reason(at([], {}, { bread: wareAt(3, 0.3, 'short:grain') }), 'Fresh bread', 'Bakery')).toBe('short:grain');
    expect(reason(at([], {}, { bread: wareAt(3, 0.3, 'makers') }), 'Fresh bread', 'Bakery')).toBe('short'); // 2026-12-25: a bakery stands here
    // ROUND 2, trade 12: food is never the reason for a room, though its price counts the meals
    expect(reason(at([], {}, { bread: wareAt(3, 0.3, 'short:grain'), meat: wareAt(2, 0.5) }), 'Lodging', 'Inn/Tavern')).toBeUndefined();
    expect(reason(at([], {}, { bread: wareAt(1.2, 0.8), meat: wareAt(3, 0.3, 'makers') }), 'Lodging', 'Inn/Tavern')).toBeUndefined();
    expect(reason(at(['wartime'], {}, { arms: { ...wareAt(1, 0.5), root: 'bar_iron' } }, { open: 0 }), 'Mercenary hire', 'Mercenary quarter')).toBe('short:bar_iron');
  });
  it('a ware is named only where the reason names none', () => {
    expect(['short', 'makers', 'much', 'outside', 'want:wartime', 'short:grain', 'outside:cloth'].map((w) => toldOf(w, 'arms')))
      .toEqual(['short:arms', 'short:arms', 'much:arms', 'outside:arms', 'want:wartime:arms', 'short:grain', 'outside:cloth']);
  });
});

describe('the rule', () => {
  it('the hardest push the way the price went; in a tie the one that stands first', () => {
    const pushes = pushesOf([['a', 1.5], ['b', 0.5], ['c', 1.5], ['d', 1.6], ['e', 0.5], [null, 9]]);
    expect([reasonOf(1.2, pushes), reasonOf(0.8, pushes), reasonOf(2, pushesOf([]))]).toEqual(['d', 'b', null]);
  });
  it('every ware that isn\'t at its usual price has a reason, in every crisis, and none names itself', () => {
    const cases = ['', ...Object.keys(CRISIS_SERVICES)].flatMap((crisis) => drawnTowns(30, { crises: crisis ? [crisis] : [] }));
    expectNoSeedFailures(collectSeedFailures(cases, (town) => {
      for (const { ware, step, why: reason } of priceStepsOf(goodsAccountOf(town))) {
        expect(reason, `${ware} ${step}`).toMatch(['half', 'quarter_less'].includes(step) ? /^much$/ : /^(short|makers|outside|want:)/);
        expect(String(reason).split(':'), ware).not.toContain(ware);
      }
    }), 'places and crises');
  });
  it('a crisis that moves a price is one a reader\'s shared page names', () => {
    const moves = Object.keys({ ...CRISIS_SERVICES, ...CRISIS_GOODS }).filter((c) => Object.keys(CRISIS_SERVICES[c] || {}).length || CRISIS_GOODS[c]);
    // The one the town itself doesn't know of moves nothing.
    expect(moves).not.toContain('infiltrated');
    expect(moves.length).toBeGreaterThan(12);
    for (const type of moves) {
      const shared = /** @type {any} */ (toPublicSafe({ name: 'Quill Ford', tier: 'town', stress: [{ type, label: 'x' }], config: { stressTypes: [type] } }));
      expect(shared.stress.map((/** @type {any} */ s) => s.type), type).toEqual([type]);
    }
  });
});
