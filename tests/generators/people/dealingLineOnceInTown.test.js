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
import { generateSettlementPipeline, regenNPCsPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { presentationOnce } from '../../../src/generators/npc/dealingGuard.js';
import { NPC_PRESENTATION_MODES } from '../../../src/data/npcData.js';
import { getStressHistory } from '../../../src/generators/npcGenerator.js';
import { enrichNpcCoherence } from '../../../src/generators/narrativeGenerator.js';
import { titleLinesFor } from '../../../src/generators/people/poolMap.js';
import { DEALING_POOL_OF_FIRST_LINE } from '../../../src/data/people/dealingLines.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';
import { mutateSettlement } from '../../../src/domain/events/mutate.js';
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

/**
 * THE PEOPLE REROLL (READER 128's finding 2; the chair's ruling 128-S7 F2): the guard is TOWN-scoped on every road that seats
 * people. `regenNPCsPipeline` deals a fresh roster and then seats the cards the DM keeps (a DM's edit sets `_authored`;
 * rebalance keeps canon), so a kept card's line must be HELD before the fresh cards deal, and the kept card never changes.
 * Red at 0ec4cf5fe/edcb04ae2: on these three rerolls a fresh card takes the kept card's own line (C dp-town-4 prints
 * "Helpful within the limits of their role…" twice). THE MUTANT: the kept lines not handed to the overlay reds all three.
 */
const OVERLAY_ROWS = new Set(Object.values(NPC_PRESENTATION_MODES).flat().map((p) => JSON.stringify(p)));
const keepsItsLineAlone = (seed, regenSeed) => {
  const town = born('town', seed);
  const at = town.npcs.findIndex((n) => OVERLAY_ROWS.has(JSON.stringify(n?.presentation)));
  expect(at).toBeGreaterThanOrEqual(0);
  const keeper = town.npcs[at];
  const edited = { ...town, npcs: town.npcs.map((n, i) => (i === at ? { ...n, _authored: true, _userEdits: { name: { value: n.name, originalValue: n.name, editedAt: '2026-12-01T00:00:00.000Z' } } } : n)) };
  const out = regenNPCsPipeline(edited, town.config, { seed: regenSeed, mode: 'rebalance' });
  const npcs = out?.npcs || out?.settlement?.npcs || [];
  const kept = npcs.filter((n) => n?._authored && n.name === keeper.name);
  expect(kept).toHaveLength(1);
  expect(kept[0].presentation).toEqual(keeper.presentation);
  const others = npcs.filter((n) => n !== kept[0]).map((n) => n?.presentation?.behaviour);
  expect(others.length).toBeGreaterThan(1);
  expect(others.filter((b) => b === keeper.presentation.behaviour), 'a fresh card took the kept card\'s line').toEqual([]);
};

describe('POINT 128 U4 (128-S7 F2): through a people reroll, a kept card\'s line is held first', () => {
  it('C town dp-town-4, reroll reader128-regen-2: no fresh card takes the kept card\'s line', () => { keepsItsLineAlone('dp-town-4', 'reader128-regen-2'); });
  it('C town dp-town-4, reroll reader128-regen-5: no fresh card takes the kept card\'s line', () => { keepsItsLineAlone('dp-town-4', 'reader128-regen-5'); });
  it('C town dp-town-13, reroll reader128-regen-3: no fresh card takes the kept card\'s line', () => { keepsItsLineAlone('dp-town-13', 'reader128-regen-3'); });
});

/**
 * EACH GUARDED MODE, PINNED (READER 128's finding 8, mutant M13b; the chair's ruling 128-S7 F8): U4's three births never
 * draw the compromised mode, so `presentationOnce(…compromised_presents_professional, null)` survived every test. Here each
 * mode getStressHistory guards is drawn with every row but one held: the one row left is the row it gives, on six streams.
 * THE MUTANT M13b: the compromised mode's held set dropped reds the second arm.
 */
describe('POINT 128 U4 (128-S7 F8): every mode the overlay guards refuses a line the town holds', () => {
  const leftOne = (mode, secret) => {
    const rows = NPC_PRESENTATION_MODES[mode];
    expect(rows.length).toBeGreaterThan(1);
    for (const [k, free] of rows.entries()) {
      for (const label of ['m-a', 'm-b', 'm-c', 'm-d', 'm-e', 'm-f']) {
        // a fresh set each call: the guard registers the row it gives in the set it is handed
        const held = new Set(rows.filter((_, i) => i !== k).map((r) => r.behaviour.trim()));
        const { out } = onStream(`${label}:${mode}:${k}`, () => getStressHistory({ what: secret }, held));
        expect(out?.behaviour, `${mode}: the one free row`).toBe(free.behaviour);
      }
    }
  };
  it('the dangerous mode (a secret of selling information) gives the one row the town does not hold', () => { leftOne('dangerous_presents_safe', 'Has been selling information to a rival town.'); });
  it('the compromised mode (a secret of side payments) gives the one row the town does not hold', () => { leftOne('compromised_presents_professional', 'Takes a side payment on every contract.'); });
});

/**
 * TWO UNFORCED REPEATS THROUGH A REROLL (READER 128 DELTA; the chair's ruling 128-S12 (2)). Each repeat below had a free
 * row of its own pool left, so it was not forced:
 *  - THE DISPLACED CARD: the fresh card a keeper takes the slot of still held its line while the others dealt, so a
 *    fresh card found every row of its mode held and stood on a kept card's line (C dp-city-1, five people kept). Cure:
 *    regenerationPreservation.js :: displacedSlotsOf (the merge's own slot rule), and enrichNpcCoherence holds nothing
 *    for those slots.
 *  - A TITLED FACE'S OWN ROW: a fresh face of a kept face's title drew the title's rows with nothing held and took the
 *    kept face's row (C dp-town-27, the mint master kept). Cure: on a reroll only, the face's title row is drawn by
 *    presentationOnce against the kept people's lines (representatives.js, npcGenerator.js); a birth holds none, so no
 *    birth moves (C and V, 1,800 of 1,800 equal).
 * Red at 8b8689e63 on both; THE MUTANTS: the displaced slots not handed on reds the first; the title row drawn with
 * nothing held reds the second.
 */
const rerollKeeping = (seed, size, regenSeed, pickKept) => {
  const town = born(size, seed);
  const kept = new Set(pickKept(town.npcs).map((n) => n.id));
  expect(kept.size).toBeGreaterThan(0);
  const edited = { ...town, npcs: town.npcs.map((n) => (kept.has(n.id) ? { ...n, _authored: true, _userEdits: { name: { value: n.name, originalValue: n.name, editedAt: '2026-12-01T00:00:00.000Z' } } } : n)) };
  const out = regenNPCsPipeline(edited, town.config, { seed: regenSeed, mode: 'rebalance' });
  return out?.npcs || out?.settlement?.npcs || [];
};
const keptLinesTakenAgain = (npcs) => {
  const keptLines = new Set(npcs.filter((n) => n?._authored).map((n) => n?.presentation?.behaviour));
  return npcs.filter((n) => !n?._authored && keptLines.has(n?.presentation?.behaviour)).map((n) => `${n.title || n.role}: ${n.presentation.behaviour}`);
};

describe('POINT 128 U4 (128-S12): a reroll gives no fresh card a kept line while a row of its pool is free', () => {
  it('C city dp-city-1, five people kept, reroll pt3-keep5-8: the displaced card holds nothing, no fresh card takes a kept line', () => {
    const npcs = rerollKeeping('dp-city-1', 'city', 'pt3-keep5-8', (all) => all.slice(0, 5));
    expect(keptLinesTakenAgain(npcs)).toEqual([]);
  });
  it('C town dp-town-27, the faces wearing their title\'s row kept, reroll pt3-keepT-3: no fresh face takes a kept face\'s row', () => {
    const npcs = rerollKeeping('dp-town-27', 'town', 'pt3-keepT-3', (all) => all.filter((n) => (titleLinesFor(n.title)?.presentations || []).some((p) => p.behaviour === n?.presentation?.behaviour)).slice(0, 5));
    expect(keptLinesTakenAgain(npcs)).toEqual([]);
  });
});

/**
 * THE MERGE REMOVES THE CARDS THE GUARD DID NOT HOLD (READER 128 DELTA's finding 1; the chair's ruling 128-S14 (3)).
 * 128-S12 named the displaced cards on the roster BEFORE the enrichment; the merge chose again on the ENRICHED roster,
 * which the enrichment re-orders and may lengthen, so in 394 of the reader's 440 rerolls it removed other cards: a kept
 * card's slot-mate kept its line unheld and a fresh card drew it. The reader's plant, by the product's own roads: K1 an
 * overlay card, K2 a titled face on its title's row, K3 a trait-line card (each the DM's secret edit), K4 an old padlock,
 * K5 a person the DM added (ADD_NPC); the store's reroll (no mode). C dp-city-23, reroll rdd-C-dp-city-23-1, printed
 * "Asks reasonable questions. Gives reasonable answers. Nothing out of the ordinary." twice with a row of its mode free.
 * Cure: the merge takes the guard's choice by card id (regenerationPreservation.js :: displacedPlanOf, `slotIds`).
 * Red at fea8cff6b; THE MUTANT: the merge handed no `slotIds` reds it.
 */
const POOLS_OF_LINE = (() => {
  const m = new Map();
  for (const rows of Object.values(NPC_PRESENTATION_MODES)) for (const r of rows) m.set(r.behaviour.trim(), rows.map((x) => x.behaviour.trim()));
  for (const lines of DEALING_POOL_OF_FIRST_LINE.values()) for (const l of lines) m.set(l.trim(), lines.map((x) => x.trim()));
  return m;
})();
/** Every line held twice whose own pool still had a row nobody holds (an UNFORCED repeat), title rows included. */
const unforcedRepeats = (npcs) => {
  const count = new Map(); for (const n of npcs) { const b = n?.presentation?.behaviour?.trim(); if (b) count.set(b, (count.get(b) || 0) + 1); }
  return [...count].filter(([, c]) => c > 1).flatMap(([line]) => {
    const titleRows = npcs.filter((n) => n?.presentation?.behaviour?.trim() === line).map((n) => (titleLinesFor(n.title)?.presentations || []).map((p) => p.behaviour.trim())).find((rows) => rows.includes(line));
    const pool = POOLS_OF_LINE.get(line) || titleRows || [line];
    return pool.some((row) => !count.has(row)) ? [line] : [];
  });
};

describe('POINT 128 U4 (128-S14 (3)): the merge removes exactly the cards the guard did not hold', () => {
  it('C city dp-city-23, the reader\'s plant (K1..K5 by the product\'s roads), reroll rdd-C-dp-city-23-1: no unforced repeat', () => {
    const town = JSON.parse(JSON.stringify(born('city', 'dp-city-23')));
    const npcs = town.npcs; const used = new Set();
    const find = (pred) => { const i = npcs.findIndex((c, k) => !used.has(k) && pred(c)); if (i >= 0) used.add(i); return i; };
    const line = (c) => c?.presentation?.behaviour?.trim();
    const k1 = find((c) => OVERLAY_ROWS.has(JSON.stringify(c?.presentation)) || Object.values(NPC_PRESENTATION_MODES).flat().some((r) => r.behaviour.trim() === line(c)));
    const k2 = find((c) => (titleLinesFor(c.title)?.presentations || []).some((p) => p.behaviour.trim() === line(c)));
    const k3 = find((c) => [...DEALING_POOL_OF_FIRST_LINE.values()].flat().some((l) => l.trim() === line(c)));
    for (const [k, tag] of [[k1, 'K1'], [k2, 'K2'], [k3, 'K3']]) if (k >= 0) applyUserEdit(npcs[k], 'secret.what', `READER-PLANT ${tag}: the DM's own secret for ${npcs[k].name}.`, { editedAt: '2026-12-02T00:00:00.000Z' });
    const k4 = find((c) => typeof line(c) === 'string' && !c._authored);
    if (k4 >= 0) npcs[k4].locked = true;
    const added = mutateSettlement({ settlement: town, event: { id: 'rr-add-dp-city-23', type: 'ADD_NPC', targetId: 'Reader Plant', payload: { name: 'Reader Plant', role: 'a traveller the DM added' } } });
    const edited = added && Array.isArray(added.npcs) && added.npcs.length === npcs.length + 1 ? added : town;
    expect([k1, k2, k3, k4].every((k) => k >= 0)).toBe(true);
    const out = regenNPCsPipeline(edited, edited.config, { seed: 'rdd-C-dp-city-23-1' });
    expect(unforcedRepeats(out.npcs || [])).toEqual([]);
  });
});

/**
 * THE DISPLACED CARD HOLDS NOTHING FROM THE START (READER 128 DELTA's surviving mutant E08; the chair's ruling 128-S14 (6)).
 * The overlay's starting held set counts every card's line but the displaced one's: the card a keeper replaces leaves the
 * town, so its line is free to the cards dealt before it as well as after. A staying card's line is not. One town
 * (C dp-town-27), its first three cards, each given a secret of selling information (the dangerous mode, three rows, so
 * never all held), the LAST card wearing that mode's first row (the cards before it are dealt while it still stands in
 * the starting set); the overlay run on 24 streams. THE MUTANT E08 (the displaced card's line counted again at the
 * start) deals that row to neither card before it.
 */
describe('POINT 128 U4 (128-S14 (6), E08): the displaced card\'s line is free to the town from the overlay\'s first deal', () => {
  it('C town dp-town-27: with the last card displaced a card before it is dealt its row; with it staying none is', () => {
    const town = born('town', 'dp-town-27');
    const row = NPC_PRESENTATION_MODES.dangerous_presents_safe[0];
    expect(NPC_PRESENTATION_MODES.dangerous_presents_safe.length).toBe(3);
    const npcs = town.npcs.slice(0, 3).map((n, i) => ({ ...n, secret: { ...(n.secret || {}), what: 'Has been selling information to a rival town.' }, ...(i === 2 ? { presentation: row } : {}) }));
    expect(npcs.slice(0, 2).filter((n) => n?.presentation?.behaviour === row.behaviour)).toEqual([]);
    const dealtAgain = (displaced) => ['e08-a', 'e08-b', 'e08-c', 'e08-d', 'e08-e', 'e08-f', 'e08-g', 'e08-h', 'e08-i', 'e08-j', 'e08-k', 'e08-l',
      'e08-m', 'e08-n', 'e08-o', 'e08-p', 'e08-q', 'e08-r', 'e08-s', 'e08-t', 'e08-u', 'e08-v', 'e08-w', 'e08-x']
      .filter((label) => onStream(label, () => enrichNpcCoherence({ ...town, npcs }, { displaced }))
        .out.some((n) => n?.id !== npcs[2].id && n?.presentation?.behaviour === row.behaviour));
    expect(dealtAgain(new Set()), 'the last card stays: its row is held').toEqual([]);
    expect(dealtAgain(new Set([2])).length, 'the last card displaced: its row is free').toBeGreaterThan(0);
  }, 120_000);
});

