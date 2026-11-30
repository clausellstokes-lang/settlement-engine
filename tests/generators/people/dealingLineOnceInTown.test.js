/**
 * tests/generators/people/dealingLineOnceInTown.test.js — POINT 128 U4 (PAGE-TRUTH, 2026-11-30): NO "HOW THEY DEAL" LINE TWICE
 * IN ONE TOWN (the twelfth chair's decision of 04:34 UTC, OWNER-ANSWERS-2026-11-30.md: a town-scoped no-repeat guard).
 *
 * MEASURED FIRST (this lane, the C and V corpora at b340f50a0): the trait-keyed line is given out in turn by the town pass E13b
 * (`people/dealingLinesOfTown.js`), so no repeat is one. Every repeat is a row a card takes WHOLE from the coherence overlay
 * (`npcGenerator.js :: getStressHistory`, NPC_PRESENTATION_MODES), drawn with no held refusal. The three towns below held one
 * at the base: C dp-town-27 ("Knows everyone, introduces you to people…" ×2), C dp-town-69 ("Answers questions. Asks
 * nothing…" ×3), C dp-town-32 ("Asks good questions about your journey…" ×2).
 *
 * THE GUARD (`npc/dealingGuard.js :: presentationOnce`): the ONE roll the draw always took, landing where a plain pick lands,
 * falling through the rows in seed order past a line the town holds, no further roll; every row held, the pick's row stands.
 * THE MUTANT: the town's held lines not handed to the overlay (narrativeGenerator.js :: enrichNpcCoherence) reds the first case.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { presentationOnce } from '../../../src/generators/npc/dealingGuard.js';
import { NPC_PRESENTATION_MODES } from '../../../src/data/npcData.js';
import { createPRNG } from '../../../src/kernel/prng.js';
import { setActiveRng, clearActiveRng, pick } from '../../../src/kernel/rngContext.js';

/** Born as SAMENESS-MEASURE births a C row (the size alone). */
const born = (size, seed) => generateSettlementPipeline(birthConfig({ settType: size }), null, { seed, customContent: {} });
const repeatsOf = (town) => {
  const count = new Map();
  for (const n of town.npcs || []) { const b = n?.presentation?.behaviour; if (typeof b === 'string') count.set(b, (count.get(b) || 0) + 1); }
  return [...count].filter(([, c]) => c > 1);
};
/** One draw on a fresh stream of `label`, and how many rolls it took (the next roll's value tells). */
const onStream = (label, draw) => {
  const rng = createPRNG(label);
  const prev = setActiveRng(rng);
  try { const out = draw(); return { out, next: rng.random() }; } finally { clearActiveRng(prev); }
};

beforeAll(async () => { await loadGenerationLawPayloads(); });

/** The three births, each its own plain test (no `each` table: the lighting census's each-family park debt only shrinks). */
const holdsEachLineOnce = (size, seed) => {
  const town = born(size, seed);
  expect(town.npcs.length).toBeGreaterThan(1);
  expect(repeatsOf(town)).toEqual([]);
};

describe('POINT 128 U4: a town holds each "How they deal" line once', () => {
  it('C town dp-town-27: no line held by two people', () => { holdsEachLineOnce('town', 'dp-town-27'); });
  it('C town dp-town-69: no line held by two people', () => { holdsEachLineOnce('town', 'dp-town-69'); });
  it('C town dp-town-32: no line held by two people', () => { holdsEachLineOnce('town', 'dp-town-32'); });
});

describe('POINT 128 U4: presentationOnce takes the one roll a plain pick took', () => {
  const rows = NPC_PRESENTATION_MODES.dangerous_presents_safe;
  const lineOf = (r) => r.behaviour;

  it('nothing held: the plain pick\'s row, and the stream after it unmoved', () => {
    for (const label of ['dg-a', 'dg-b', 'dg-c', 'dg-d', 'dg-e', 'dg-f']) {
      const plain = onStream(label, () => pick(rows));
      const guarded = onStream(label, () => presentationOnce(rows, new Set()));
      expect(guarded).toEqual(plain);
    }
  });

  it('the pick\'s row held: the next row in seed order, no further roll; the row kept is registered', () => {
    for (const label of ['dg-a', 'dg-b', 'dg-c']) {
      const plain = onStream(label, () => pick(rows));
      const at = rows.indexOf(plain.out);
      const held = new Set([lineOf(plain.out)]);
      const guarded = onStream(label, () => presentationOnce(rows, held));
      expect(guarded.out).toBe(rows[(at + 1) % rows.length]);
      expect(guarded.next).toBe(plain.next);
      expect(held.has(lineOf(guarded.out))).toBe(true);
    }
  });

  it('every row held: the plain pick\'s row stands (the unavoidable repeat), one roll', () => {
    const plain = onStream('dg-a', () => pick(rows));
    const guarded = onStream('dg-a', () => presentationOnce(rows, new Set(rows.map(lineOf))));
    expect(guarded).toEqual(plain);
  });
});
