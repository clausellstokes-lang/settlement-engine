/**
 * tieKindLean.test.js: THE TWO FORCED TESTS OF THE TIE ROLL LEAN, THEY DO NOT FORCE (TIES 2; the chair's ruling of
 * 06:13 UTC on 2026-12-21 under the owner's order "Update and expand ties and quarrels").
 *
 * The measure behind it: a pair whose power stands four or more apart was ALWAYS dealt Mentor and Successor or
 * Outstanding Debt, and a pair with one pragmatic card ALWAYS Mutual Leverage, so three kinds held half of every
 * town's ties. The rule: both give way to the roll's own weighted table, with the old kinds' weights leaned
 * threefold, so they stay the likeliest and no longer the only ones.
 */
import { describe, expect, it } from 'vitest';
import { createPRNG } from '../../../src/kernel/prng.js';
import { clearActiveRng, random, setActiveRng } from '../../../src/kernel/rngContext.js';
import { computeRelTension } from '../../../src/generators/power/relationshipArchetypes.js';

const FLAGS = { criminalEffective: 50, economyOutput: 50, militaryEffective: 50 };
const plain = { dominant: 'stoic', flaw: null, modifier: 'plain' };
const card = (/** @type {string} */ category, /** @type {number} */ power, personality = plain) => ({ category, power, personality });

/** The labels of `n` rolls for one pair, on one seeded stream. */
const rolls = (/** @type {string} */ seed, /** @type {any} */ a, /** @type {any} */ b, n = 600) => {
  const previous = setActiveRng(createPRNG(seed));
  try { return Array.from({ length: n }, () => computeRelTension(a, b, {}, FLAGS).label); } finally { clearActiveRng(previous); }
};
const shareOf = (/** @type {string[]} */ labels, /** @type {string[]} */ kinds) => labels.filter((l) => kinds.includes(l)).length / labels.length;

describe('the tie roll leans, it does not force', () => {
  it('a pair four or more apart in power is dealt other kinds too, mentor and debt still the likeliest pair', () => {
    const labels = rolls('tie-lean-gap', card('other', 9), card('magic', 1));
    const share = shareOf(labels, ['Mentor and Successor', 'Outstanding Debt']);
    expect(new Set(labels).size, 'more kinds than the two').toBeGreaterThan(4);
    expect(share, 'mentor and debt lean').toBeGreaterThan(0.3);
    expect(share, 'mentor and debt do not force').toBeLessThan(0.6);
    expect(shareOf(labels, ['Outstanding Debt']), 'debt leads a plain kind').toBeGreaterThan(shareOf(labels, ['Wary Alliance']));
  });

  it('a pair with one pragmatic card is dealt other kinds too, leverage still the likeliest', () => {
    const labels = rolls('tie-lean-pragmatic', card('other', 5, { dominant: 'pragmatic', flaw: null, modifier: 'plain' }), card('magic', 5));
    const share = shareOf(labels, ['Mutual Leverage']);
    expect(new Set(labels).size, 'more kinds than the one').toBeGreaterThan(4);
    expect(share, 'leverage leans').toBeGreaterThan(0.25);
    expect(share, 'leverage does not force').toBeLessThan(0.55);
    for (const other of new Set(labels)) if (other !== 'Mutual Leverage') expect(share).toBeGreaterThan(shareOf(labels, [other]));
  });

  it('a pair with neither is rolled as before (the plain table)', () => {
    const labels = rolls('tie-lean-plain', card('other', 5), card('magic', 5));
    expect(shareOf(labels, ['Mutual Leverage'])).toBeLessThan(0.25);
    expect(shareOf(labels, ['Mentor and Successor', 'Outstanding Debt'])).toBeLessThan(0.3);
  });

  it('a pair four or more apart still takes one number of the stream, as before', () => {
    const next = (/** @type {boolean} */ roll) => {
      const previous = setActiveRng(createPRNG('tie-lean-one-draw'));
      try {
        if (roll) computeRelTension(card('other', 9), card('magic', 1), {}, FLAGS); else random();
        return random();
      } finally { clearActiveRng(previous); }
    };
    expect(next(true)).toBe(next(false));
  });
});
