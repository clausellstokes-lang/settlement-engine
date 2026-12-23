/**
 * tests/domain/seat/birthContest.test.js: who holds the seat at a birth (GOVERNMENT TWO 3): the ranking of the powers and
 * legitimacy, and not always the strongest. The mark adds nothing to a power's figure.
 */
import { describe, expect, test } from 'vitest';
import { FOLK_WEIGHT, OFFICE_WEIGHT, oldOrderOf, whyOnTheList, seatOf, strongMagicWeight } from '../../../src/domain/seat/seatContest.js';

const seat = (own, over = {}) => seatOf({ own: { folk: 23, ...own }, office: 22, houses: [], legitimacy: 1, ...over });

describe('the contest', () => {
  test('the folk\'s own weight by size, and the office where a government house stands and where none does', () => {
    expect(FOLK_WEIGHT).toEqual({ thorp: 22, hamlet: 22, village: 22, town: 23, city: 24, metropolis: 26 });
    expect(OFFICE_WEIGHT).toEqual({ housed: 22, bare: 6 });
  });

  test('they keep the seat while their weight and the office, times the band, is not below the strongest other; a tie keeps it', () => {
    expect(seat({ military: 45 })).toMatchObject({ power: 'folk', kept: true, why: 'old_order_over' });
    expect(seat({ military: 46 })).toMatchObject({ power: 'military', kept: false, why: 'strongest' });
    expect(seat({ military: 30 }, { office: 6 })).toMatchObject({ power: 'military' });
    expect(seat({ military: 29 }, { office: 6 })).toMatchObject({ power: 'folk' });
  });

  test('the key of the reason', () => {
    expect(seat({}).why).toBe('alone');
    expect(seat({ military: 22 }).why).toBe('strongest');
    expect(seat({ military: 23 }).why).toBe('old_order');
    expect(seat({ military: 40 }, { legitimacy: 1.15 }).why).toBe('good_name');
    expect(seat({ military: 24 }, { legitimacy: 0.8 }).why).toBe('old_order_over');
    expect(seat({ military: 40 }, { legitimacy: 0.6 })).toMatchObject({ power: 'military', why: 'bad_name' });
    expect(seat({ military: 60, religion: 60 }, { legitimacy: 0.6 })).toMatchObject({ power: 'military', why: 'none_stronger' });
  });

  test('the government house that stands tells who held it before, and a Lord\'s reeve does not make a Nobility', () => {
    expect(oldOrderOf(["Lord's steward"])).toBe('nobility');
    expect(oldOrderOf(['Royal seat', 'Merchant oligarchy'])).toBe('nobility');
    expect(oldOrderOf(['Merchant oligarchy'])).toBe('merchants');
    expect(oldOrderOf(['Guild governance'])).toBe('artisans');
    expect(oldOrderOf(['Guild consortium'])).toBe('artisans');
    expect(oldOrderOf(["Lord's reeve"])).toBe('folk');
    expect(oldOrderOf(['Town council', 'Tavern'])).toBe('folk');
  });

  test('the folk challenge nobody: where a house tells another holder, they do not stand', () => {
    expect(seat({ merchants: 5 }, { houses: ['Merchant oligarchy'], legitimacy: 0.6 })).toMatchObject({ power: 'merchants', why: 'alone' });
  });

  test('a hall does not seat its power against the ranking (case 15 of the plan)', () => {
    expect(seat({ merchants: 20, military: 60 }, { houses: ['Merchant oligarchy'] }).power).toBe('military');
    expect(seat({ merchants: 20, military: 40 }, { houses: ['Merchant oligarchy'] }).power).toBe('merchants');
  });

  test('Organized Crime may hold the seat from birth; two level challengers take the forge\'s order', () => {
    expect(seat({ crime: 50, military: 30 }).power).toBe('crime');
    expect(seat({ religion: 50, military: 50 }).power).toBe('military');
  });

  test('an occupier holds it while it stands, and the standing seat is decided beneath', () => {
    expect(seat({ military: 50 }, { crisis: ['famine', 'occupied'] })).toEqual({ power: 'occupiers', standing: 'military', kept: false, why: 'occupied', standingWhy: 'strongest' });
  });

  test('strong magic: three quarters of a point for each point above 60, in a city and a metropolis; less in a village and a town (R-16); none below', () => {
    for (const tier of ['city', 'metropolis']) {
      expect(strongMagicWeight(60, tier)).toBe(0);
      expect(strongMagicWeight(80, tier)).toBe(15);
    }
    for (const tier of ['village', 'town']) expect(strongMagicWeight(100, tier)).toBeCloseTo(18, 9);
    for (const tier of ['thorp', 'hamlet']) expect(strongMagicWeight(100, tier)).toBe(0);
  });
});

describe('the reason asked again on the finished list', () => {
  const ask = (why, own, others, more = {}) => whyOnTheList(why, { own, others, trusted: false, ...more });
  const MOVES = ['alone', 'strongest', 'none_stronger', 'old_order', 'good_name', 'old_order_over'];
  test('alone only where no other power stands', () => {
    for (const why of MOVES) expect(ask(why, 40, []), why).toBe('alone');
  });
  test('else what the figures and the trust say', () => {
    for (const why of MOVES) {
      expect(ask(why, 40, [30, 20]), why).toBe('strongest');
      expect(ask(why, 30, [20, 40]), why).toBe('old_order_over');
      expect(ask(why, 30, [20, 40], { trusted: true }), why).toBe('good_name');
      expect(ask(why, 30, [30]), why).toBe(why === 'none_stronger' ? 'none_stronger' : 'old_order');
    }
    expect(ask('strongest', 30, [30], { kept: false })).toBe('none_stronger');
  });
  test('an occupation, a lost trust and no reason stay', () => {
    for (const why of ['occupied', 'bad_name', null]) for (const others of [[], [10], [90]]) expect(ask(why, 40, others)).toBe(why);
  });
});
