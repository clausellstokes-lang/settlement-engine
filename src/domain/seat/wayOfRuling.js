/**
 * domain/seat/wayOfRuling.js: THE ONE ROLL (GOVERNMENT TWO 5). Which power holds the seat follows from the ranking of the
 * powers and from legitimacy; HOW it rules (a crown, an office, a council, an assembly, a steward) is drawn once, by weight,
 * out of that power's own row of the grid (`data/governmentGrid.js`).
 *
 * Pure: every draw is a keyed stream of the settlement's own seed, so no other draw moves.
 * @enforced-by tests/domain/seat/wayOfRuling.test.js
 */
import { createPRNG } from '../../kernel/prng.js';
import { WAYS, boxFor, boxHasTwoForms, wayRowOf } from '../../data/governmentGrid.js';

/** @typedef {import('../../data/governmentGrid.js').Way} Way */
/** @typedef {import('../../data/governmentGrid.js').GridFacts} GridFacts */
/** @typedef {{ way: Way, share: number, sex: 'male'|'female'|null }} RolledWay
 *   share: where the number fell inside the way it drew (0 to 1), which names the box where two names stand in it */

/**
 * The way five weights give for one number of 0 to 1; null where every weight is 0.
 * @param {ReadonlyArray<number>} weights in the order of WAYS @param {number} n
 * @returns {{ way: Way, share: number } | null}
 */
export function wayAt(weights, n) {
  const total = weights.reduce((a, b) => a + b, 0);
  if (!(total > 0)) return null;
  let left = n * total;
  let last = -1;
  for (let i = 0; i < WAYS.length; i += 1) {
    if (!(weights[i] > 0)) continue;
    if (left < weights[i]) return { way: WAYS[i], share: left / weights[i] };
    left -= weights[i];
    last = i;
  }
  return { way: WAYS[last], share: 1 };
}

/**
 * THE WAY OF A NEW HOLDER (R-14): a power that takes the seat in the Realm rolls its way once, out of its own row and with no
 * leaning, on the stream the settlement's seed and the event name. The caller stores the answer; an undo and a replay read it.
 * @param {{ kind: string, tier: string, seed: string|number, at: string|number, facts?: GridFacts }} from
 *   at: what names the event; facts: what stands in the place (`boxFor`), where the caller knows it
 * @returns {RolledWay | null} null where the power has no row at that size
 */
export function rollWayOnce({ kind, tier, seed, at, facts }) {
  const row = wayRowOf({ kind, tier, facts });
  const rng = createPRNG(`${seed}::way-of-ruling::${at}`);
  const drawn = row && wayAt(row, rng.random());
  if (!drawn) return null;
  const sexed = boxHasTwoForms(boxFor({ kind, tier, ...drawn, facts }));
  return { ...drawn, sex: sexed ? (rng.random() < 0.5 ? 'female' : 'male') : null };
}
