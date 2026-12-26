/**
 * domain/display/orderWordsShown.js: NOBODY PATROLS WHERE NOBODY KEEPS ORDER (round 2 of the readings, who rules).
 *
 * The safety profile's lines are written at the economy step (`generators/safetyProfile.js`): the lines on the kinds of crime name patrols, a shift and
 * inspectors without asking whether a force stands, and walls or a citadel alone opened the text of a "local guard". A settlement whose watch was taken out
 * keeps those lines too. Asked here where each is printed (`facts/patrols.js`). The record is not rewritten.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/display/orderWordsShown.test.js
 */
import { activeCrisisTypes } from '../facts/crisisKind.js';
import { defenceOf } from '../facts/defence.js';
import { isMakersWords } from './makersWords.js';
import { somebodyPatrols } from '../facts/patrols.js';
import { isEdited } from '../userEdits.js';

/** Sentences of the safety and the crime lines, each with what it says where nobody patrols. @type {ReadonlyArray<readonly [RegExp, string]>} */
const WITHOUT_PATROLS = Object.freeze([
  [/They have their routes, and they know when the patrols pass\./, 'They have their routes, and nobody patrols them.'],
  [/They get past the gates( and walls)? by bribing officials, by hidden ways in, or when the shift changes\./, 'They get past the gates$1 by bribing officials, or by hidden ways in.'],
  [/Smugglers do get caught and tried at the court, so the network is careful\./, 'A court and a prison stand here, but nobody brings a smuggler to either.'],
  [/Inspectors are overworked or bribed\./, 'Nobody inspects the loads.'],
  [/That spreads the sickness, and anyone caught is fined\./, 'That spreads the sickness, and nobody is there to stop them.'],
  [/Enforcement struggles to distinguish survival crime from organi[sz]ed theft\./, 'Nobody tries to tell survival crime from organized theft.'],
  [/Everyone comes in by the gates, where the guard sees them\./, 'Everyone comes in by the gates, and nobody stands guard there.'],
  [/The guard keeps the gates, but smugglers have ways in beneath the walls\./, 'The gates stand, but smugglers have ways in beneath the walls.'],
]);

/**
 * A line on safety or on a kind of crime, as it holds beside the force that stands.
 * @template T @param {T} line @param {unknown} settlement @returns {T}
 */
export function orderWordsShown(line, settlement) {
  if (typeof line !== 'string' || !WITHOUT_PATROLS.some(([said]) => said.test(line)) || isMakersWords(settlement, line) || somebodyPatrols(settlement)) return line;
  return /** @type {T} */ (/** @type {unknown} */ (WITHOUT_PATROLS.reduce((text, [said, now]) => text.replace(said, now), /** @type {string} */ (line))));
}

/** The body that walls or a citadel alone were given: the heads of the safety writer's own lines (`generators/safetyProfile.js`, `generators/safetyLineTruth.js`), as each opens the guard's text. */
const LOCAL_GUARD = new RegExp(`^(?:The local guard (?:${[
  "is well organi[sz]ed,? and (?:it )?works for the rulers' purses", 'exists on paper\\.', 'is (?:chronically underpaid|unpaid|paid, but poorly equipped|poorly equipped|thinly kept)\\b',
  'is well paid,? (?:and )?well equipped', 'is disciplined(?:,| but) ', 'is held for the defence, and few patrols', 'is kept busy by the unrest, and the old rounds', 'keeps what rounds it can while the supplies',
  'maintains standard patrol coverage\\.', 'patrols on a regular round, so', '(?:walks the usual|still walks the|walks only the) rounds\\b',
].join('|')})|Some of the local guard take bribes from whoever has coin\\.|You will see the local guard on the rounds most hours of the day; |Public law enforcement is largely a formality\\. .+\\blocal guard\\b)`);

/**
 * The guard's own line, where it tells of a "local guard" and none stands: the line of a place without a watch, in the forge's own words.
 * @param {string} line @param {unknown} settlement @returns {string}
 */
export function guardWhereOneStands(line, settlement) {
  if (!LOCAL_GUARD.test(line) || isMakersWords(settlement, line) || isEdited(/** @type {never} */ (settlement ?? {}), 'economicState.safetyProfile.guardEffectivenessDesc') || somebodyPatrols(settlement)) return line;
  const s = /** @type {any} */ (settlement);
  if (activeCrisisTypes(s).includes('occupied')) return 'Nobody from here is paid to keep order; the occupiers see to that themselves.';
  if (defenceOf(s).court) return 'There is no watch, only a court. When a quarrel turns violent, the neighbours or whoever is strongest nearby step in.';
  const small = ['thorp', 'hamlet', 'village'].includes(String(s?.tier));
  return small ? 'There is no watch. When someone does wrong, the neighbours deal with it themselves, and the oldest families have the last word.'
    : 'There is no watch and nobody in charge of order; people look after themselves and their own.';
}
