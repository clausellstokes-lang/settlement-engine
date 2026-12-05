/**
 * domain/facts/beneathTheWalls.js — the safety profile's clauses that a house on the roster chooses, in ONE home both the
 * birth and the page read (GUARD-LINE, the fifteenth chair's ruling A of 2026-12-05).
 *
 * The birth (`generators/safetyProfile.js`, through `generators/safetyLineTruth.js`, which re-exports this file) writes each
 * clause from the record's roster. A players' page answers the same clause from the roster the page shows
 * (`display/hiddenHouseClauses.js`), by these same functions, so the page never says more than it shows. Moved here from
 * `safetyLineTruth.js` so the display may call them without a domain → generators edge
 * (`tests/build/domainGeneratorsBoundary.test.js`). Each output is byte for byte what the birth wrote before the move.
 *
 * Pure: no draw, no clock, no write.
 */
import { lineText } from './drawDeclared.js';

/**
 * TAIL-DISPLAY-CIVIC-4 (V7, the chair's ruling of 2026-11-15): "Everyone comes and goes by the gates, so smugglers have to get
 * past the garrison" is false where a house on the roster moves goods beneath the walls (a smuggling network's or a smuggling
 * operation's tunnels and false cellars, an underground network, an underground city: 135 of the line's 250 towns on the
 * census's 720 at 6cf555801): that town takes the twin. Walls with gates, no siege (the caller's branch).
 * @param {string} lawRef the force noun @param {boolean} many whether it takes a plural verb
 * @param {ReadonlyArray<{ name?: unknown } | null | undefined>} institutions the roster
 * @returns {string}
 */
export function gatesSmugglersLine(lawRef, many, institutions) {
  return beneathTheWalls(institutions) ? gatesKeptBeneath(lawRef, many) : gatesPassedBy(lawRef);
}
/** The gate clause where a house moves goods beneath the walls. @param {string} lawRef @param {boolean} many @returns {string} */
export function gatesKeptBeneath(lawRef, many) {
  return lineText({ text: ` The ${lawRef} ${many ? 'keep' : 'keeps'} the gates, but smugglers have ways in beneath the walls.`, needs: ['gate', 'walls'] });
}
/** The gate clause where none does. @param {string} lawRef @returns {string} */
export function gatesPassedBy(lawRef) {
  return ` Everyone comes and goes by the gates, so smugglers have to get past the ${lawRef}.`;
}
const BENEATH_THE_WALLS = /smuggling (?:network|operation)|underground (?:network|city)/i;

/** BAR3-DEFECON: does a house on the roster move goods beneath the walls (the gates line's own reading, V7 above). @param {ReadonlyArray<{ name?: unknown } | null | undefined>} institutions @returns {boolean} */
export function beneathTheWalls(institutions) {
  return (institutions || []).some((i) => BENEATH_THE_WALLS.test(String(i?.name ?? '')));
}
/** C20212 C26238: the Very Safe line's "Everyone comes in by the gates, where the guard sees them" where smugglers have ways in
 * beneath the walls (8 of its 20 towns on the census's 720 at 8b45191a5): the twin. */
export const GATES_KEPT_SMUGGLERS_BENEATH = lineText({ text: ' The guard keeps the gates, but smugglers have ways in beneath the walls.', needs: ['gate', 'walls'] });
/** The Very Safe line's gate clause where no house moves goods beneath the walls (the key `safetyProfile.js` resolves through
 * its sibling table). */
export const GATES_SEEN_BY_THE_GUARD = ' Everyone comes in by the gates, where the guard sees them.';
/**
 * The Very Safe line's gate clause, for a place whose walls have gates: the twin where a house moves goods beneath the walls.
 * @param {ReadonlyArray<{ name?: unknown } | null | undefined>} institutions the roster
 * @param {(line: string) => string} [said] the caller's sibling resolution of the clause (the birth's; the page's is none)
 * @returns {string}
 */
export function verySafeGatesClause(institutions, said = (line) => line) {
  return beneathTheWalls(institutions) ? GATES_KEPT_SMUGGLERS_BENEATH : said(GATES_SEEN_BY_THE_GUARD);
}

/**
 * TAIL-DISPLAY-CIVIC-4 (V10, the chair's ruling of 2026-11-15): "Petty theft is the primary risk; organized crime has a limited
 * foothold." where no criminal house stands on the roster (16 of its 33 tab towns at 6cf555801, each beside the Defense tab's "No
 * criminal infrastructure has been identified"): no foothold.
 * @param {boolean} criminalHouse whether a criminal house stands @returns {string}
 */
export function footholdWord(criminalHouse) {
  return criminalHouse ? 'a limited foothold' : 'found no foothold';
}

/** The Safe line's foothold clause as the birth writes it (`safetyProfile.js`). @param {boolean} criminalHouse @returns {string} */
export function footholdClause(criminalHouse) {
  return `organized crime has ${footholdWord(criminalHouse)}.`;
}

/**
 * The criminal-governance safety line's lead: its subject is the thieves' guild where one stands, else organised crime.
 * @param {boolean} guildStands @returns {string}
 */
export function criminalGovernanceLead(guildStands) {
  return `The criminals are the government here. ${guildStands ? "The thieves' guild" : 'Organized crime'} keeps its own kind of order: `;
}
