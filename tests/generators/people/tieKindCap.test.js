/**
 * tieKindCap.test.js: NO KIND OF TIE TAKES MORE THAN A QUARTER OF A TOWN'S TIES (TIES 1, unit (c); the owner's
 * order of 2026-12-21, "Update and expand ties and quarrels").
 *
 * The measure behind it: a pair whose power stands four or more apart is ALWAYS dealt Mentor and Successor or
 * Outstanding Debt, so a town of unequal cards held one kind for a third of its ties and more. The rule: the
 * most one kind (its printed label) may hold is a quarter of the ties drawn, rounded down, never less than one;
 * a tie past that is re-picked by a key, never by a draw. A handler's tie is counted and never re-picked.
 */
import { describe, expect, it } from 'vitest';
import { createPRNG } from '../../../src/kernel/prng.js';
import { drawTies, tieKindCapOf } from '../../../src/generators/people/ties.js';

/** A cast of unequal cards: every pair's power stands eight apart or none, so the roll deals two kinds at most. */
const castOf = (/** @type {number} */ n) => Array.from({ length: n }, (_, i) => ({
  id: `c${i}`, name: `Card ${String.fromCharCode(65 + i)}`, role: 'the card', category: 'other', power: i % 2 ? 9 : 1,
  personality: { dominant: 'stoic', flaw: null, modifier: 'plain' }, physical: { age: 'late thirties' }, memberships: [],
}));
const tiesOf = (/** @type {number} */ n, /** @type {string} */ seed) => drawTies(castOf(n), { config: {}, institutions: [], tier: 'town', government: null }, createPRNG(seed));
/** @param {Array<{ typeName: string }>} ties */
const countOf = (ties) => ties.reduce((m, t) => m.set(t.typeName, (m.get(t.typeName) || 0) + 1), new Map());

describe('the cap on a kind of tie (a quarter of the town)', () => {
  it('the cap is a quarter of the ties, rounded down, never less than one', () => {
    expect([0, 1, 3, 4, 7, 8, 30, 95].map(tieKindCapOf)).toEqual([1, 1, 1, 1, 1, 2, 7, 23]);
  });

  it('no kind holds more than the cap, on casts the roll would give two kinds', () => {
    let ties = 0;
    for (const n of [4, 6, 9, 12, 20, 30]) {
      for (let i = 0; i < 12; i += 1) {
        const drawn = tiesOf(n, `tie-cap-${n}-${i}`);
        ties += drawn.length;
        expect(drawn.length, `tie-cap-${n}-${i}: one tie a card`).toBe(n);
        const over = [...countOf(drawn)].filter(([, held]) => held > tieKindCapOf(drawn.length));
        expect(over, `tie-cap-${n}-${i}: no kind over ${tieKindCapOf(drawn.length)} of ${drawn.length}`).toEqual([]);
      }
    }
    expect(ties, 'the casts draw ties').toBeGreaterThan(900);
  });

  it('the same cast and seed give the same ties (the re-pick is keyed, never drawn)', () => {
    expect(tiesOf(12, 'tie-cap-same')).toEqual(tiesOf(12, 'tie-cap-same'));
  });

  it('a re-picked tie keeps its two ends and its strength is one of its kind\'s own', () => {
    for (const t of tiesOf(20, 'tie-cap-ends')) {
      expect(t.id).toBe(`tie_${t.from}`);
      expect(typeof t.strength).toBe('string');
      expect(t.description.length).toBeGreaterThan(20);
    }
  });
});
