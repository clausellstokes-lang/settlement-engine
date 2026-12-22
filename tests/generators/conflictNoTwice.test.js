/**
 * conflictNoTwice.test.js: NO CAUSE OF QUARREL STANDS TWICE IN A TOWN (TIES 1, unit (c); the owner's order of
 * 2026-12-21, "Update and expand ties and quarrels"). A cause another quarrel of the town already holds is
 * resolved again by the draw's own key, never by a new draw; a re-rolled cast does not repeat a born cause.
 */
import { describe, expect, test } from 'vitest';
import { generateConflicts } from '../../src/generators/powerGenerator.js';
import { carryBornQuarrels } from '../../src/generators/power/conflicts.js';
import { createPRNG } from '../../src/kernel/prng.js';
import { clearActiveRng, setActiveRng } from '../../src/kernel/rngContext.js';

const seeded = (/** @type {string} */ seed, /** @type {() => any} */ body) => {
  const previous = setActiveRng(createPRNG(seed));
  try { return body(); } finally { clearActiveRng(previous); }
};

// three noble powers: every pair is offered the same few causes, so a free pick repeats one often
const powers = [
  { faction: 'House Alder', category: 'noble' },
  { faction: 'House Birch', category: 'noble' },
  { faction: 'House Cedar', category: 'noble' },
];
const cast = ['Alder', 'Birch', 'Cedar'].map((house, i) => ({ id: `n${i}`, name: house, memberships: [{ power: `House ${house}`, rank: 1 }] }));
const rels = [
  { from: 'n0', to: 'n1', type: 'rival' },
  { from: 'n1', to: 'n2', type: 'rival' },
  { from: 'n2', to: 'n0', type: 'enemy' },
];

describe('no cause of quarrel stands twice in a town', () => {
  test('three quarrels of one town hold three causes, on 300 seeds', () => {
    let three = 0;
    for (let i = 0; i < 300; i += 1) {
      const conflicts = seeded(`no-twice-${i}`, () => generateConflicts(powers, rels, {}, [], cast));
      const issues = conflicts.map((/** @type {{ issue: string }} */ c) => c.issue);
      if (issues.length === 3) three += 1;
      expect(new Set(issues).size, `no-twice-${i}: ${issues.join(' | ')}`).toBe(issues.length);
    }
    expect(three, 'towns of three quarrels are among the seeds').toBeGreaterThan(40);
  });

  test('the same seed gives the same quarrels', () => {
    const once = seeded('no-twice-same', () => generateConflicts(powers, rels, {}, [], cast));
    expect(seeded('no-twice-same', () => generateConflicts(powers, rels, {}, [], cast))).toEqual(once);
  });

  test('a re-rolled cast does not repeat a cause the town was born with', () => {
    const born = [{ parties: ['House Alder', 'House Birch'], issue: 'A broken betrothal' }];
    const regen = [
      { parties: ['House Birch', 'House Cedar'], issue: 'A broken betrothal' },
      { parties: ['House Alder', 'House Cedar'], issue: 'Rents and dues owed on land' },
    ];
    const { conflicts, drawn } = carryBornQuarrels(born, regen);
    expect(conflicts.map((c) => c.issue)).toEqual(['A broken betrothal', 'Rents and dues owed on land']);
    expect(drawn.map((c) => c.issue)).toEqual(['Rents and dues owed on land']);
  });
});
