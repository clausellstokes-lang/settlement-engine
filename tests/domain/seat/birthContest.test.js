/**
 * tests/domain/seat/birthContest.test.js: who holds the seat at a birth (GOVERNMENT TWO 3): the ranking of the powers and
 * legitimacy, nothing else. The four forged towns are the chair's own reckoning of the rule.
 */
import { describe, expect, test } from 'vitest';
import { OFFICE_WEIGHT, oldOrderOf, seatOf, strongMagicWeight } from '../../../src/domain/seat/seatContest.js';

const seat = (own, over = {}) => seatOf({ own, office: 25, houses: [], legitimacy: 1, ...over });

describe('the contest', () => {
  test('the office by size', () => {
    expect(OFFICE_WEIGHT).toEqual({ thorp: 24, hamlet: 24, village: 24, town: 25, city: 26, metropolis: 28 });
  });

  test('the old order keeps the seat while its weight times its band is not below the strongest; a tie keeps it', () => {
    expect(seat({ military: 24 }).power).toBe('folk');
    expect(seat({ military: 25 }).power).toBe('folk');
    expect(seat({ military: 26 }).power).toBe('military');
    expect(seat({ military: 32 }, { legitimacy: 1.3 })).toEqual({ power: 'folk', standing: 'folk', why: 'good_name', standingWhy: 'good_name' });
    expect(seat({ military: 21 }, { legitimacy: 0.8 })).toMatchObject({ power: 'military', why: 'bad_name' });
    expect(seat({}).why).toBe('alone');
  });

  test('the four forged towns told by the rule', () => {
    expect(seat({ military: 32 }, { legitimacy: 1.15 }).power).toBe('military');
    expect(seat({ military: 32 }, { legitimacy: 1.3 }).power).toBe('folk');
    expect(seat({ military: 24 }, { office: 28, legitimacy: 0.8 }).power).toBe('military');
    expect(seat({ nobility: 37, religion: 45 }, { office: 28, houses: ['Noble governor'], legitimacy: 0.6 }).power).toBe('religion');
  });

  test('the government house that stands tells the old order, and a Lord\'s reeve does not make a Nobility', () => {
    expect(oldOrderOf(['Lord\'s steward'])).toBe('nobility');
    expect(oldOrderOf(['Royal seat', 'Merchant oligarchy'])).toBe('nobility');
    expect(oldOrderOf(['Merchant oligarchy'])).toBe('merchants');
    expect(oldOrderOf(['Guild governance'])).toBe('artisans');
    expect(oldOrderOf(['Guild consortium'])).toBe('artisans');
    expect(oldOrderOf(["Lord's reeve"])).toBe('folk');
    expect(oldOrderOf(['Town council', 'Tavern'])).toBe('folk');
  });

  test('a hall does not seat its power against the ranking (case 15 of the plan)', () => {
    expect(seat({ merchants: 20, military: 60 }, { houses: ['Merchant oligarchy'] }).power).toBe('military');
    expect(seat({ merchants: 20, military: 40 }, { houses: ['Merchant oligarchy'] }).power).toBe('merchants');
  });

  test('Organized Crime may hold the seat from birth; two level challengers take the forge\'s order', () => {
    expect(seat({ crime: 40, military: 30 }).power).toBe('crime');
    expect(seat({ religion: 40, military: 40 }).power).toBe('military');
  });

  test('an occupier holds it while it stands, and the standing seat is decided beneath', () => {
    expect(seat({ military: 40 }, { crisis: ['famine', 'occupied'] })).toEqual({ power: 'occupiers', standing: 'military', why: 'occupied', standingWhy: 'strongest' });
  });

  test('strong magic: three quarters of a point for each point above 60, in a city and a metropolis', () => {
    for (const tier of ['city', 'metropolis']) {
      expect(strongMagicWeight(60, tier)).toBe(0);
      expect(strongMagicWeight(80, tier)).toBe(15);
    }
    for (const tier of ['thorp', 'hamlet']) expect(strongMagicWeight(100, tier)).toBe(0);
  });
});
