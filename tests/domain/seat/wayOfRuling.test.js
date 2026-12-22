/**
 * tests/domain/seat/wayOfRuling.test.js: the one roll (GOVERNMENT TWO 5), its draw and the roll of a new holder (R-14).
 */
import { describe, expect, test } from 'vitest';
import { GOVERNMENT_HOUSES, WAYS, WAY_ROWS, boxFor, boxHasTwoForms } from '../../../src/data/governmentGrid.js';
import { WAY_LEANINGS, leaningsThatHold, makeupOf, reasonsFor, reasonsTheSharesBear, rollWayOnce, wayAt, wayBoundBy, wayOdds, wayOfABirth } from '../../../src/domain/seat/wayOfRuling.js';

describe('the draw', () => {
  test('one number gives the way by weight and the place inside it; a closed way is never drawn', () => {
    expect(wayAt([0, 50, 0, 50, 0], 0)).toEqual({ way: 'office', share: 0 });
    expect(wayAt([0, 50, 0, 50, 0], 0.25)).toEqual({ way: 'office', share: 0.5 });
    expect(wayAt([0, 50, 0, 50, 0], 0.75)).toEqual({ way: 'assembly', share: 0.5 });
    expect(wayAt([0, 50, 0, 50, 0], 1)).toEqual({ way: 'assembly', share: 1 });
    expect(wayAt([0, 0, 0, 0, 0], 0.5)).toBeNull();
  });
});

describe('a new holder rolls its way once', () => {
  test('the same seed and event give the same answer, another event its own, and the row\'s weights hold', () => {
    const from = { kind: 'military', tier: 'city', seed: 'seed-1', at: 'coup:7' };
    expect(rollWayOnce(from)).toEqual(rollWayOnce(from));
    const seen = Object.fromEntries(WAYS.map((w) => [w, 0]));
    for (let i = 0; i < 4000; i += 1) seen[String(rollWayOnce({ ...from, at: i })?.way)] += 1;
    WAYS.forEach((w, i) => expect(Math.abs(seen[w] / 40 - WAY_ROWS.military.city[i])).toBeLessThan(3));
  });

  test('every answer names an open box, with a sex exactly where the box has two forms', () => {
    for (const kind of ['noble', 'merchant', 'religious', 'military', 'arcane', 'craft', 'criminal', 'government', 'occupation']) {
      for (const tier of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) for (let at = 0; at < 40; at += 1) {
        const rolled = rollWayOnce({ kind, tier, seed: 's', at });
        if (kind === 'noble' && tier === 'thorp') { expect(rolled).toBeNull(); continue; }
        const box = boxFor({ kind, tier, way: rolled?.way, share: rolled?.share });
        expect([kind, tier, box !== null]).toEqual([kind, tier, true]);
        expect(rolled?.sex !== null).toBe(boxHasTwoForms(box));
      }
    }
  });
});

describe('the leanings', () => {
  test('the makeup is one of three or none, and nothing where one power stands alone', () => {
    expect(makeupOf(50, [20, 5])).toBe('far_ahead');
    expect(makeupOf(50, [21])).toBe(null);
    expect(makeupOf(40, [30])).toBe('near_equal');
    expect(makeupOf(22, [21, 20, 19, 18])).toBe('many_small');
    expect(makeupOf(100, [])).toBeNull();
  });

  test('each is read where it stands: walls to a town, the citadel above; the tower only for the Mages, and only alone', () => {
    const keys = (over) => leaningsThatHold({ kind: 'military', tier: 'town', seat: 50, others: [30], stands: {}, ...over }).map((l) => l.key);
    expect(keys({ stands: { walls: true, garrison: true, citadel: true } })).toEqual(['walls', 'garrison']);
    expect(keys({ tier: 'city', stands: { walls: true, garrison: true } })).toEqual([]);
    expect(keys({ tier: 'city', stands: { citadel: true } })).toEqual(['walls']);
    expect(keys({ stands: { loneTower: true, academy: true } })).toEqual([]);
    expect(keys({ kind: 'arcane', stands: { loneTower: true } })).toEqual(['lone_tower']);
    expect(keys({ kind: 'arcane', stands: { loneTower: true, academy: true } })).toEqual(['academy']);
    const past = [{ type: 'external_threat', severity: 'catastrophic', yearsAgo: 3 }, { type: 'tyranny', severity: 'minor', yearsAgo: 90 }, { type: 'tyranny', yearsAgo: 26 }, { type: 'wild_magic', severity: 'major', yearsAgo: 9 }];
    expect(leaningsThatHold({ kind: 'military', tier: 'town', seat: 50, others: [30], stands: {}, past })).toEqual([{ key: 'tyranny', years: 26 }]);
    expect(leaningsThatHold({ kind: 'arcane', tier: 'town', seat: 50, others: [30], stands: {}, past })).toEqual([{ key: 'tyranny', years: 26 }, { key: 'magic_disaster', years: 9 }]);
    expect(leaningsThatHold({ kind: 'military', tier: 'town', seat: 50, others: [30], stands: {}, past: [{ type: 'external_threat', severity: 'major', yearsAgo: 30 }] })).toEqual([{ key: 'siege_held', years: 30 }]);
  });

  test('the product stays between two fifths and two and a half, an open way keeps two in a hundred, a closed one stays closed', () => {
    const all = Object.keys(WAY_LEANINGS).map((key) => ({ key }));
    for (const byTier of Object.values(WAY_ROWS)) for (const row of Object.values(byTier)) for (const held of [[], all, [{ key: 'tyranny' }], [{ key: 'far_ahead' }, { key: 'monsters' }]]) {
      const odds = wayOdds(row, held);
      expect(odds.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
      row.forEach((w, i) => (w === 0 ? expect(odds[i]).toBe(0) : expect(odds[i]).toBeGreaterThanOrEqual(0.0199)));
    }
    expect(wayOdds([50, 50, 0, 0, 0], [{ key: 'lone_tower' }, { key: 'far_ahead' }])[0]).toBeCloseTo(125 / (125 + 65), 9);
    // the past fades
    const at = (years) => wayOdds([50, 0, 0, 50, 0], [{ key: 'tyranny', years }])[3];
    expect(at(10)).toBeGreaterThan(at(200));
    expect(at(200)).toBeGreaterThan(at(300));
  });

  test('a reason speaks for its way and is worth two points; two at most, the stronger first; a steward gives none', () => {
    const held = [{ key: 'walls' }, { key: 'garrison' }, { key: 'monsters' }, { key: 'port' }];
    const row = WAY_ROWS.military.town;
    expect(reasonsFor(row, held, 'office').map((r) => r.key)).toEqual(['monsters', 'garrison']);
    expect(reasonsFor(row, held, 'council').map((r) => r.key)).toEqual(['port']);
    expect(reasonsFor(row, held, 'steward')).toEqual([]);
    expect(reasonsTheSharesBear([{ key: 'far_ahead' }, { key: 'walls' }], 40, [35])).toEqual([{ key: 'walls' }]);
    expect(reasonsTheSharesBear([{ key: 'near_equal' }], 40, [35])).toEqual([{ key: 'near_equal' }]);
  });
});

describe('the way of a birth', () => {
  const from = { kind: 'arcane', tier: 'city', seed: 'birth-1', leanings: [{ key: 'lone_tower' }] };
  test('one seed, one answer; the odds hold over many seeds', () => {
    expect(wayOfABirth(from)).toEqual(wayOfABirth(from));
    const odds = wayOdds(WAY_ROWS.mages.city, from.leanings);
    const seen = Object.fromEntries(WAYS.map((w) => [w, 0]));
    for (let i = 0; i < 4000; i += 1) seen[String(wayOfABirth({ ...from, seed: `birth-${i}` })?.way)] += 1;
    WAYS.forEach((w, i) => expect(Math.abs(seen[w] / 4000 - odds[i])).toBeLessThan(0.03));
  });

  test('a house the maker forced binds the way whoever holds the seat; a closed box stays closed and the roll goes on; the plain houses bind nothing', () => {
    for (let i = 0; i < 30; i += 1) {
      const at = { ...from, seed: i, kind: 'military', leanings: [{ key: 'walls' }] };
      expect(wayOfABirth({ ...at, forced: ['Merchant oligarchy'] })).toMatchObject({ way: 'council', reasons: [] });
      expect(wayOfABirth({ ...at, forced: ['Royal seat'] })?.way).toBe('crown');
      expect(wayOfABirth({ ...at, forced: ['City administration'] })).toEqual(wayOfABirth(at));
      expect(wayOfABirth({ ...at, kind: 'criminal', forced: ['Royal seat'] })).toEqual(wayOfABirth({ ...at, kind: 'criminal' }));
    }
    expect(wayBoundBy(["Lord's reeve"], WAY_ROWS.folk.thorp)).toBe('steward');
    const binding = Object.entries(GOVERNMENT_HOUSES).filter(([, h]) => h.binds).map(([n]) => n);
    expect(binding).toHaveLength(13);
  });

  test('the ruler\'s sex is dealt only where the box has two forms, and both come', () => {
    const sexes = new Set();
    for (let i = 0; i < 40; i += 1) sexes.add(wayOfABirth({ ...from, seed: i, forced: ['Royal seat'] })?.sex);
    expect([...sexes].sort()).toEqual(['female', 'male']);
    expect(wayOfABirth({ ...from, forced: ['Merchant oligarchy'] })?.sex).toBeNull();
    expect(wayOfABirth({ ...from, kind: 'noble', tier: 'thorp' })).toBeNull();
  });
});
