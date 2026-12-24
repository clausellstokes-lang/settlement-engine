/**
 * domain/townEdit/crisisWeighed.js: IN A CRISIS THE POWERS ARE WEIGHED WITH EVERYBODY IN PLACE. What an institution gives in a crisis turns on its
 * people, on their ties and on the conflicts between the powers (generators/power/crisisBonds.js), so a step can weigh the powers to the end
 * only once it has put everybody in their place (placesAnew.js, which asks this).
 *
 * A STEP THE FORGE WORKS (crimeRule.js :: WORKING_KINDS) works the settlement over once more with those people, and takes the powers from that
 * working: what the next step will find, so nothing is left to jump there. What a maker's sliders give is laid on it by the end every step has
 * (backsFeed.js :: stepEnd), and what a maker wrote on a power stays.
 * ANY OTHER STEP, and a settlement that cannot be worked over, asks the institutions alone, by the function a birth ends with, as asked again.
 *
 * In quiet times, and in a record of an older law, nothing is asked.
 * @enforced-by tests/domain/townEdit/crisisWeighed.test.js
 */
import { settleCrisisMoves } from '../../generators/power/crisisBonds.js';
import { sameJson } from '../../kernel/sameJson.js';
import { standingCrises } from '../institutions/crisisMoves.js';
import { nameOf } from '../rulingPower.js';
import { stepEnd } from './backsFeed.js';
import { crimeRuleAt } from './crimeRule.js';
import { heldSeatOf } from './heldSeat.js';
import { holdsCustomContent, withMakersWords, workTown } from './houseWorking.js';

/** @typedef {Record<string, any>} Rec */

const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => sameJson(a ?? null, b ?? null);
const figuresOf = (/** @type {Rec} */ s) => (s.powerStructure?.factions ?? []).filter(Boolean).map((/** @type {any} */ f) => [nameOf(f), f.power]).sort();

/** The record with a part of it, or without. @param {Rec} s written in place @param {string} part @param {unknown} value */
const lay = (s, part, value) => { if (value === undefined) delete s[part]; else if (!same(value, s[part])) s[part] = value; };

/**
 * @param {Rec} before the record at the step's start, its figures without the unity of the powers @param {Rec} s the record with everybody in their
 *   place, figures likewise; written in place @param {boolean} work the step is one the forge works
 */
export function weighedInCrisis(before, s, work) {
  const powers = s.powerStructure;
  if (powers?.seat?.from !== 'born' || !standingCrises(s.stress).length || !Array.isArray(powers.factions)) return;
  if (!work || (s._seed ?? s.id) == null || holdsCustomContent(s)) {
    const asked = /** @type {Rec} */ (settleCrisisMoves(s, { again: true }));
    if (asked.powerStructure !== powers) s.powerStructure = asked.powerStructure;
    lay(s, 'crisisHolds', asked.crisisHolds);
    return;
  }
  const worked = workTown(s, Array.isArray(s.institutions) ? s.institutions : [], { holdSeat: heldSeatOf(s) });
  const { factions, publicLegitimacy, crisisMoves } = /** @type {Rec} */ (worked.powerStructure);
  const { crisisMoves: _was, ...seated } = powers;
  const laid = withMakersWords(powers, { ...seated, ...(crisisMoves ? { crisisMoves } : {}), factions, publicLegitimacy });
  const ended = /** @type {Rec} */ (stepEnd(/** @type {any} */ (before), crimeRuleAt({ ...s, powerStructure: laid })));
  if (!same(figuresOf(ended), figuresOf(s)) || !same(powers.crisisMoves, crisisMoves)) Object.assign(s, ended);
  lay(s, 'crisisHolds', worked.crisisHolds);
}
