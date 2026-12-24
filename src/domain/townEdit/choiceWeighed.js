/**
 * domain/townEdit/choiceWeighed.js: A CHOICE WEIGHS AT ONCE, and not from the next change on. Who rules and by what government is a part of what
 * every power weighs: the institutions that serve whoever governs stand behind the ruler, and under a crown or a steward each owes the ruler a
 * part (`institutions/backingBase.js :: ruleFormOfSeat`). So a choice of the ruler (rulerChoose.js) and of the government (governmentChoose.js)
 * works the settlement over under the seat as it was and under the seat as it is, by the forge's own functions, and takes what the two differ on, as
 * every step that weighs does it (houseWorking.js).
 *
 * The conflicts stay as they stood (R82), and the government is the one the choice has laid. A settlement that cannot be worked over keeps its
 * figures.
 * @enforced-by tests/domain/townEdit/rulerChoose.test.js + tests/domain/townEdit/governmentChoose.test.js
 */
import { heldSeatOf } from './heldSeat.js';
import { holdsCustomContent, takeUnits, workTown } from './houseWorking.js';

/** @typedef {Record<string, any>} Rec */

/**
 * @param {Rec} before the record before the choice @param {Rec} settlement the record with the seat as chosen, written in place
 * @returns {string[]} the other parts of the record that moved with the powers
 */
export function weighedUnder(before, settlement) {
  if ((settlement._seed == null && settlement.id == null) || holdsCustomContent(settlement)) return [];
  const [first, second] = [before, settlement].map((s) => workTown(s, Array.isArray(s.institutions) ? s.institutions : [], { holdSeat: heldSeatOf(s) }));
  const { powerStructure, conflicts: _asTheyStood, ...parts } = takeUnits(before, first, second).parts;
  Object.assign(settlement, parts);
  if (powerStructure) { // the institutions' answers to a crisis go with the figures they made
    const { factions, publicLegitimacy, crisisMoves } = /** @type {Rec} */ (powerStructure);
    const { crisisMoves: _was, ...seated } = settlement.powerStructure;
    settlement.powerStructure = { ...seated, ...(crisisMoves ? { crisisMoves } : {}), factions, publicLegitimacy };
  }
  return Object.keys(parts);
}
