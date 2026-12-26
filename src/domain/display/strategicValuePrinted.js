/**
 * domain/display/strategicValuePrinted.js: THE GROUND'S STRATEGIC VALUE AS PRINTED (row 1529). The stored line reads
 * "Medium - agricultural heartland, but exposed to raids"; a page prints it as two sentences: "Medium. Agricultural
 * heartland, but exposed to raids." The stored line stays. A line with no " - " (a maker's own words) prints as given.
 *
 * A REASON THE PLACE DOES NOT BEAR IS NOT GIVEN (ROUND 3, COPIES): the line is written of the land, for every settlement on it. Ships of war put in
 * where boats come in, and a place is hard to besiege where works stand. Without them the grade stands with whatever else is said, or alone.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/foundry/journalPrintsThePage.test.js
 * @param {unknown} line @param {unknown} [settlement] the record it is printed for; without one every reason is given
 * @returns {string}
 */
export function strategicValuePrinted(line, settlement = null) {
  const said = typeof line === 'string' ? line.trim() : '';
  const at = said.indexOf(' - ');
  if (at < 1) return said;
  const rest = settlement ? NEEDS.reduce((words, [reason, bears]) => (reason.test(words) && !bears(settlement) ? words.replace(reason, '').replace(/^, /, '') : words), said.slice(at + 3).trim()) : said.slice(at + 3).trim();
  if (!rest) return said.slice(0, at);
  return `${said.slice(0, at)}. ${rest.charAt(0).toUpperCase()}${rest.slice(1)}${/[.!?]$/.test(rest) ? '' : '.'}`;
}

/** Do ships put in: the place trades as a port, or a harbour or docks stand. @param {any} s */
const boatsComeIn = (s) => s?.config?.tradeRouteAccess === 'port' || liveInstitutions(s).some((/** @type {any} */ i) => /\b(?:docks?|harbour|harbor|wharf|wharves|port)\b/i.test(String(i?.name ?? '')));

/** A reason of the table, and what it asks of the place. @type {ReadonlyArray<[RegExp, (settlement: any) => boolean]>} */
const NEEDS = Object.freeze([
  [/,? and ships of war can put in$/, (s) => boatsComeIn(s)],
  [/(?:^|, )difficult to besiege$/, (s) => defenseFactsOf(s).hasWalls],
]);

/**
 * Whether the record names a strategic value for the ground. The one reader: the Resources page prints its line ("Others want ... for what it
 * controls.") where this holds (`stateProse/economyStateProse.js :: strategicValuePoolKey`), and no Defence sentence calls such a place not
 * worth taking (`defenceTruths.js :: groundWanted`).
 * @param {unknown} line @returns {boolean}
 */
export const strategicValueNamed = (line) => typeof line === 'string' && line.trim() !== '';
import { defenseFactsOf } from '../defense/defenseFacts.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
