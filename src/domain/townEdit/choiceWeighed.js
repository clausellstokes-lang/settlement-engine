/**
 * domain/townEdit/choiceWeighed.js: A CHOICE WEIGHS AT ONCE, and not from the next change on. Who rules and by what government is a part of what
 * every power weighs: the institutions that serve whoever governs stand behind the ruler, and under a crown or a steward each owes the ruler a
 * part (`institutions/backingBase.js :: ruleFormOfSeat`). So a choice of the ruler (rulerChoose.js) and of the government (governmentChoose.js)
 * works the settlement over under the seat as it was and under the seat as it is, by the forge's own functions, and takes what the two differ on, as
 * every step that weighs does it (houseWorking.js).
 *
 * The working moves no conflict (R82), and the government is the one the choice has laid. A conflict whose power the choice took off the list
 * ends at the step's end, or passes with the seat (peaceEnds.js). A settlement that cannot be worked over keeps its figures.
 * @enforced-by tests/domain/townEdit/rulerChoose.test.js + tests/domain/townEdit/governmentChoose.test.js
 */
import { heldSeatOf } from './heldSeat.js';
import { holdsCustomContent, takeUnits, workTown } from './houseWorking.js';
import { givenTo } from './makersNames.js';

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
    // one that stands again with the choice is no row of the record before it, so what its maker wrote on it is laid on the row the working gives
    const again = new Map(seated.factions.map((/** @type {Rec} */ row) => [row.faction, row]));
    for (const { faction } of before.powerStructure.factions) again.delete(faction);
    settlement.powerStructure = { ...seated, ...(crisisMoves ? { crisisMoves } : {}), factions: factions.map((/** @type {Rec} */ row) => (again.has(row.faction) ? { ...row, ...givenTo(again.get(row.faction)) } : row)), publicLegitimacy };
  }
  return Object.keys(parts);
}
