/**
 * domain/people/linesOfVolunteers.js: A HEAD OF ARMS SPEAKS OF THOSE WHO BEAR THEM (ROUND 2, force, class 8, 2026-12-25;
 * docs/chair/2026-12-25/round-2/force.md). The lines of a commander were chosen by the trouble the place is in and never by whether the force
 * is on wages, so a militia of householders was short of pay. Each line of a paid force has one twin for volunteers: they are short of gear,
 * of hands and of time, never of pay. Who bears the arms decides (`facts/orderForce.js`): the force keeps nobody on wages.
 *
 * ONE READER, both ways, through the card's whole row (`cardPlaceShown.js :: cardRowShown`, which leaves what a maker wrote): the birth's last
 * word writes the line as the force stands, after the same draw, and a page asks again, for a settlement saved before and for one whose
 * garrison came or went.
 * Pure: no draw, no write.
 * @enforced-by tests/domain/coherence/round2Force.test.js
 */
import { orderForceOf } from '../facts/orderForce.js';
import { activeCrisisTypes } from '../facts/crisisKind.js';

/** The line of a paid force, and of volunteers. @type {ReadonlyArray<readonly [string, string]>} */
export const PAID_AND_VOLUNTEERS = Object.freeze(/** @type {Array<[string, string]>} */ ([
  // money short
  ['Keeps order on less pay than before, and there is more trouble to stop.', 'Keeps order with neighbours who have less time to give, and there is more trouble to stop.'],
  ['Cannot ask much of people whose pay has been cut.', 'Cannot ask much of people who have their own work to do.'],
  ['Leads a squad that is short of pay, gear and hands.', 'Leads a squad that is short of gear and hands.'],
  ['Hide how short of pay and gear their squad has become before someone tests it.', 'Hide how short of gear and hands their squad has become before someone tests it.'],
  // calm
  ['Keep the drills, the patrols and the pay going, and the old hands in charge of them.', 'Keep the drills and the patrols going, and the old hands in charge of them.'],
  ['Cannot get the coin or the say that worse trouble would call for.', 'Cannot get the gear or the say that worse trouble would call for.'],
  ['Commands those under arms; the work is the rounds, the roll and the pay.', 'Commands those under arms; the work is the rounds, the roll and the gear.'],
  ["Needs the council's leave for more hands or more pay, and seldom gets it.", "Needs the council's leave for more hands or more gear, and seldom gets it."],
  // bribes
  ['Commands those under arms, some of whom are paid by criminals.', 'Commands those under arms, some of whom take money from criminals.'],
  ['Find out which of their own officers are on the take, before the payers notice.', 'Find out which of their own people are on the take, before the payers notice.'],
  ['Leads a squad in a force where some officers are known to take bribes.', 'Leads a squad in a force where some are known to take bribes.'],
]));
const FED_AND_PAID = /^Must keep (.+) fed and paid on what the seat allows\.$/;
const FED_AND_ARMED = /^Must keep (.+) fed and armed on what the seat allows\.$/;

const TO_VOLUNTEERS = new Map(PAID_AND_VOLUNTEERS);
const TO_PAID = new Map(PAID_AND_VOLUNTEERS.map(([paid, unpaid]) => [unpaid, paid]));

/** What the one who defends wants in a siege (`crisis/castWants.js`): under an occupation the line is not theirs to hold, and the people still are (ROUND 2, force, 4). */
const HOLDS_THE_LINE = /^([Hh])old the line through (the [^.]+?) with the people they have\./;
/** @param {string} line @param {unknown} settlement @returns {string} */
const withoutTheLine = (line, settlement) => (activeCrisisTypes(/** @type {object} */ (settlement)).includes('occupied') ? line.replace(HOLDS_THE_LINE, (_, h, crisis) => `${h === 'H' ? 'L' : 'l'}ook after the people they have through ${crisis}.`) : line);

/**
 * A commander's line as the force that stands bears it; any other line, and every line where no force is kept, comes back as it is.
 * @template T @param {T} line @param {unknown} settlement @returns {T}
 */
export function lineOfTheForce(line, settlement) {
  if (typeof line === 'string' && HOLDS_THE_LINE.test(line)) return /** @type {T} */ (/** @type {unknown} */ (withoutTheLine(line, settlement)));
  if (typeof line !== 'string' || !(TO_VOLUNTEERS.has(line) || TO_PAID.has(line) || FED_AND_PAID.test(line) || FED_AND_ARMED.test(line))) return line;
  const force = orderForceOf(settlement);
  const said = force.volunteers ? TO_VOLUNTEERS.get(line) ?? line.replace(FED_AND_PAID, 'Must keep $1 fed and armed on what the seat allows.')
    : force.paid ? TO_PAID.get(line) ?? line.replace(FED_AND_ARMED, 'Must keep $1 fed and paid on what the seat allows.') : line;
  return /** @type {T} */ (/** @type {unknown} */ (said));
}
