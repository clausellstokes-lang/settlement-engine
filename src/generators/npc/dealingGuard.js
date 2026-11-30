/**
 * npc/dealingGuard.js — A PRESENTATION ROW'S "HOW THEY DEAL" LINE, ONCE PER TOWN (POINT 128 U4, PAGE-TRUTH, 2026-11-30; the
 * twelfth chair's decision of 04:34 UTC, OWNER-ANSWERS-2026-11-30.md: "a town-scoped no-repeat guard (a repair)").
 *
 * THE DEFECT (SAMENESS-MEASURE 2, RESULTS.md follow-up 6): the card's "How they deal" line (`presentation.behaviour`) was
 * held word for word by two people of one town in 9.3% (C) and 7.2% (V) of towns. MEASURED FIRST (this lane, 900 + 900
 * births at b340f50a0): the trait-keyed line (`npcData.js :: dealingLineFor`) is already given out in turn by the town pass
 * E13b (`people/dealingLinesOfTown.js`, G39), so none of the repeats is one. They are the rows a card takes WHOLE: the
 * coherence overlay's stress-coloured presentation (`npcGenerator.js :: getStressHistory`, NPC_PRESENTATION_MODES, three
 * rows a mode, drawn with no held refusal) and a titled face's own rows (`people/poolMap.js :: titleLinesFor`).
 *
 * THE GUARD, the secrets' and goals' idiom (REVIEW-INTAKE-4): the row takes the ONE roll it always took, landing where a plain
 * pick lands (`hookVariety.js :: drawRefusingHeld`), and falls through the rows in seed order past one whose line the town
 * already holds, with no further roll. Every row held: the plain pick's row stands (the unavoidable repeat). So a town where
 * no two people met the same row is byte-identical, and no stream moves anywhere. The held set is the caller's (no set, no
 * guard), and the row kept is registered in it.
 */
import { drawRefusingHeld } from '../hookVariety.js';

/**
 * A presentation row, one roll, a row whose "How they deal" line the town holds refused.
 * @template {{ behaviour?: string }} P
 * @param {ReadonlyArray<P>} rows the pool (a mode's rows, a title's rows)
 * @param {Set<string> | null | undefined} held the lines the rest of the town holds
 * @returns {P}
 */
export function presentationOnce(rows, held) {
  const keyOf = (/** @type {P} */ p) => String(p?.behaviour ?? '').trim();
  const guard = held instanceof Set && !rows.every((p) => held.has(keyOf(p))) ? held : null;
  const row = /** @type {P} */ (drawRefusingHeld([...rows], guard, keyOf));
  if (held instanceof Set && keyOf(row)) held.add(keyOf(row));
  return row;
}
