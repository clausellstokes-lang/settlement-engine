/**
 * servicePrices.test.js: WHAT A SERVICE COSTS. Every entry of the site under every crisis against the settled table, before the
 * goods; then the owner's cases with the goods: rooms and stables at half in a siege, letters by bird and by magic at triple,
 * hired swords where arms are missing.
 */
import { describe, expect, it } from 'vitest';
import { CRISIS_SERVICES, crisisActOn } from '../../../src/data/crisisServices.js';
import { GOODS_NUMBERS } from '../../../src/data/goodsTable.js';
import { housePaysFor, nobodyPaysFor, SERVICE_KINDS } from '../../../src/data/serviceKinds.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { goodsAccountOf, stepOfPrice } from '../../../src/domain/supply/goodsAccount.js';
import { kindsOfferedBy, WARES } from '../../../src/domain/supply/goodsTownInputs.js';
import { goodsInPrice, servicePriceOf, storedPriceOf } from '../../../src/domain/supply/servicePrices.js';
import { drawnTowns } from '../../helpers/goodsTowns.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

/** Every entry of the site, with its institution. */
const ENTRIES = Object.entries(INSTITUTION_SERVICES).flatMap(([house, menu]) => Object.keys(menu).map((name) => ({ name, house })));
/** An account where every ware is at its usual price and enough of it is there. @param {string[]} crises @param {any} [more] @returns {any} */
const quietGoods = (crises, more = {}) => ({ goods: Object.fromEntries(WARES.map((w) => [w, { price: 1, there: 1 }])), plan: { open: 1, crises, direction: null, kinds: {}, size: 3 }, ...more });
const word = (/** @type {number | null} */ price) => (price === null ? null : stepOfPrice(price));
const kindOf = (/** @type {string} */ name) => Object.keys(SERVICE_KINDS).find((k) => name in SERVICE_KINDS[k].services);

describe('against the settled table', () => {
  const cases = [...Object.keys(CRISIS_SERVICES).map((c) => ({ crisis: c, direction: null })), { crisis: 'mass_migration', direction: 'arrivals' }, { crisis: 'mass_migration', direction: 'departures' }];
  it.each(cases)('$crisis $direction: every entry costs what the table says, or stops where it says so', ({ crisis, direction }) => {
    const account = quietGoods([crisis]);
    account.plan.direction = direction;
    expectNoSeedFailures(collectSeedFailures(ENTRIES, ({ name, house }) => {
      const act = crisisActOn(crisis, name, house, direction);
      const good = kindOf(name) === 'goods';
      const free = nobodyPaysFor(name, house) || housePaysFor(name, house);
      const told = free || (!good && act?.stops) ? null : good || !act ? 'usual' : stepOfPrice(Math.min(GOODS_NUMBERS.dearest, Math.max(GOODS_NUMBERS.cheapest, act.want / act.hands)));
      expect(word(servicePriceOf(account, name, house)), `${name} at ${house}`).toBe(told);
    }), `entries under ${crisis}`);
  });
});

describe('with the goods', () => {
  const besieged = drawnTowns(60, { crises: ['under_siege'] }).map((town) => ({ town, account: goodsAccountOf(town) }));
  it('in a siege rooms and stables are at half, whatever food and fodder cost', () => {
    expectNoSeedFailures(collectSeedFailures(besieged, ({ account }) => {
      for (const [name, house] of [['Lodging', 'Inn/Tavern'], ['Accommodation', 'Inn (multiple)'], ['Stabling', 'Inn/Tavern']]) expect(word(servicePriceOf(account, name, house)), name).toBe('half');
    }), 'besieged places');
  });
  it('an entry a crisis stops has no price, and stores none', () => {
    const account = quietGoods(['under_siege']);
    const stopped = ENTRIES.filter(({ name, house }) => crisisActOn('under_siege', name, house, null)?.stops);
    expect(stopped.length).toBeGreaterThan(5);
    for (const { name, house } of stopped.filter((e) => !nobodyPaysFor(e.name, e.house) && !housePaysFor(e.name, e.house))) expect([servicePriceOf(account, name, house), storedPriceOf(account, name, house)], name).toEqual([null, null]);
    expect(servicePriceOf(account, 'Lodging', 'Inn/Tavern')).toBeLessThan(1);
  });
  it('a letter by bird or by magic costs triple in a siege, however many carry them', () => {
    for (const messages of [0, 0.25, 1, 4]) {
      const a = quietGoods(['under_siege']);
      a.plan.kinds = { messages };
      a.plan.open = 0;
      const told = ENTRIES.filter(({ name, house }) => { const act = crisisActOn('under_siege', name, house, null); return kindOf(name) === 'messages' && act && !act.stops && act.want >= 3; });
      expect(told.map(({ name }) => name)).toEqual(expect.arrayContaining(['Bird message', 'Instant messaging']));
      for (const { name, house } of told) expect(word(servicePriceOf(a, name, house)), `${name}, ${messages} houses`).toBe('triple');
    }
  });
  it('offal is eaten: it costs more where meat does, though nobody buys the tallow', () => {
    const a = quietGoods(['under_siege']);
    a.goods.meat = { price: 3, there: 0.1 };
    a.goods.tallow = { price: 0.5, there: 1 };
    expect(servicePriceOf(a, 'Offal and by-products', 'Butcher')).toBeGreaterThan(1.5);
  });
  it('when food is dear, so is a night at the inn', () => {
    const a = quietGoods([]);
    for (const w of ['bread', 'meat']) a.goods[w] = { price: 1.72, there: 0.5 };
    expect(word(servicePriceOf(a, 'Lodging', 'Inn/Tavern'))).toBe('quarter_more');
  });
  it('one mill in a city doesn\'t make grinding dear: its flour says what is missing', () => {
    const a = quietGoods([]);
    a.plan.kinds = { processing: 0.25 };
    a.plan.size = 4;
    expect(servicePriceOf(a, 'Grain grinding', 'Mill')).toBe(1);
  });
  it('one weak house of smugglers makes smuggling no dearer than none known does', () => {
    const price = (/** @type {number} */ smuggling) => {
      const a = quietGoods([]);
      a.plan.kinds = { smuggling };
      a.plan.size = 5;
      return servicePriceOf(a, 'Contraband transport', '(smuggling)');
    };
    expect(price(0.25)).toBe(price(0));
  });
  it('swords for hire in a place cut off with weapons for half of them cost double, and the usual where all are armed', () => {
    const cut = (/** @type {number} */ there, /** @type {number} */ price) => {
      const a = quietGoods([]);
      a.plan.open = 0;
      a.goods.arms = { price, there };
      return word(servicePriceOf(a, 'Mercenary hire', 'Mercenary quarter'));
    };
    expect([cut(1, 1), cut(0.5, 1), cut(0.5, 1.78)]).toEqual(['usual', 'double', 'double']);
  });
  it('what stands on a row: nothing at the usual price, `none` where nobody pays or the institution does, else the step', () => {
    const a = quietGoods([]);
    a.goods.bread = { price: 2, there: 0.5 };
    expect(storedPriceOf(a, 'Stabling', 'Inn/Tavern')).toBeNull();
    expect(storedPriceOf(a, 'Fresh bread', 'Bakery')).toBe('double');
    const free = ENTRIES.find(({ name, house }) => nobodyPaysFor(name, house));
    const pays = ENTRIES.find(({ name, house }) => housePaysFor(name, house));
    for (const e of [free, pays]) expect(storedPriceOf(a, e?.name ?? '', e?.house ?? '')).toBe('none');
  });
  it('an entry of the maker\'s own is at the usual price', () => {
    expect(servicePriceOf(quietGoods(['famine']), 'Lantern blessing by the elder of the well', 'The Lantern House')).toBe(1);
    expect(storedPriceOf(quietGoods(['famine']), 'Lantern blessing by the elder of the well', 'The Lantern House')).toBeNull();
  });
  it('the parts of a price never make more than the whole of it', () => {
    const over = Object.entries(SERVICE_KINDS).filter(([kind, { priced }]) => priced && kind !== 'goods').flatMap(([kind, { services }]) => Object.entries(services)
      .flatMap(([name, own]) => [own].flat().filter((entry) => Object.values(goodsInPrice(kind, /** @type {any} */ (entry))).reduce((n, p) => n + p, 0) > 1).map(() => name)));
    expect(over).toEqual([]);
  });
  it('an institution offers the kinds of its menu that somebody pays for', () => {
    expect(kindsOfferedBy('Inn/Tavern')).toContain('rooms');
    expect(kindsOfferedBy('Inn/Tavern')).not.toContain('goods');
  });
});
