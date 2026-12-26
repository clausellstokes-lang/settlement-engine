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
import { isMakersWords } from './makersWords.js';
import { somebodyPatrols } from '../facts/patrols.js';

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
