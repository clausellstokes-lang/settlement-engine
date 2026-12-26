/**
 * domain/display/hiddenHouseClauses.js — ON A PLAYERS' PAGE, THE DEFENCE CARD'S LINES WRITTEN FOR THE GAME MASTER ARE ANSWERED ON
 * THE HOUSES THE PAGE ITSELF SHOWS (GUARD-LINE, the fifteenth chair's ruling A of 2026-12-05).
 *
 * Four clauses of the safety profile are chosen at birth by the houses on the roster (`domain/facts/beneathTheWalls.js`):
 *   1. the guard line's gate clause (`gatesSmugglersLine`);
 *   2. the Very Safe line's gate clause (`verySafeGatesClause`);
 *   3. the Safe line's foothold clause (`footholdClause`, read on a roster by `facts/criminalStructureKey.js :: footholdHouseOn`);
 *   4. the criminal-governance line's subject (`criminalGovernanceLead`).
 * On the owner's page the stored line prints as stored. On a players' page (and wherever no audience is stated: it fails
 * closed) each clause is answered by the SAME function fed the live roster of the record the page renders, which on a shared
 * page is the veil's projection: a house the page does not show chooses nothing the page prints, and a house the owner lifts
 * onto the page chooses its clause again. The whole line cannot be drawn again at view (its head is a seeded draw, re-read at
 * assembly), so only the clause moves, and only where the line holds EXACTLY that function's own output; the answer is that
 * clause's twin, so the leaf can only make a page say less.
 *
 * WHAT A READER IS TOLD OF THE GATES IS TRUE OF EVERY PLACE (ROUND 3, COPIES): "Everyone comes and goes by the gates, so smugglers
 * have to get past the garrison" says that there is no other way in, which a reader's page cannot know. So on every reader's page
 * alike, whether its copy carries the stamp or was saved before it, the two gate clauses speak of the road alone; the maker's page keeps the birth's.
 *
 * THE THREE STATES OF A READER'S PAGE (`ownWords.js`): a stamp that marks the field the game master's own: printed as written
 * (his words, his choice); a stamp that does not: the view-time re-reads, then this leaf (clause 3 is answered here BEFORE
 * the crime key's re-read, `guardLineUnderTheLaw.js :: safetyLineAsPrinted`, which keeps the last word); NO stamp (the
 * field's words unknown, presumed his): the stored line with this leaf only, no re-read.
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/security/houseChosenClausesOnPlayersPage.test.jsx
 */
import {
  beneathTheWalls, criminalGovernanceLead, footholdClause, gatesKeptBeneath, gatesSmugglersLine, GATES_KEPT_SMUGGLERS_BENEATH,
  verySafeGatesClause,
} from '../facts/beneathTheWalls.js';
import { causeHouseStands } from '../facts/causeHouses.js';
import { footholdHouseOn } from '../facts/criminalStructureKey.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { ownWordsOf } from './publicProse.js';

/** A marker no force noun holds, to read where the force sits in the gate clause's own output. */
const FORCE_SLOT = '\u0000';

/**
 * Each gate clause the birth wrote where a house moves goods beneath the walls, answered on `roster`. Located by the function's
 * own output: its words before and after the force, the force between them.
 * @param {string} text @param {ReadonlyArray<unknown>} roster @returns {string}
 */
function gateClausesOn(text, roster) {
  let out = text;
  for (const many of [true, false]) {
    const [lead, tail] = gatesKeptBeneath(FORCE_SLOT, many).split(FORCE_SLOT);
    let at = out.indexOf(tail);
    while (at !== -1) {
      const start = out.lastIndexOf(lead, at);
      const force = start === -1 ? '' : out.slice(start + lead.length, at);
      if (force && !/[.;:]/.test(force) && out.slice(start, at + tail.length) === gatesKeptBeneath(force, many)) {
        const answered = gatesSmugglersLine(force, many, /** @type {never} */ (roster));
        out = out.slice(0, start) + answered + out.slice(at + tail.length);
        at = out.indexOf(tail, start + answered.length);
      } else {
        at = out.indexOf(tail, at + tail.length);
      }
    }
  }
  return out;
}

/** The gate clauses that know no other way in, and what a reader's page says in their place, everywhere the same (ROUND 3, COPIES). */
const NO_OTHER_WAY = /** @type {const} */ ([[/ Everyone comes and goes by the gates, so smugglers have to get past the [^.;:]+\./g, ' Everyone who comes by road comes through the gates.'],
  [/ Everyone comes in by the gates, where the guard sees them\./g, ' Everyone who comes by road comes in by the gates, where the guard sees them.']]);
/**
 * The finished line on a reader's page, asked last of all (`defenseDisplay.js`), so a page whose place is reached by water keeps what is said of the water.
 * @param {unknown} text @param {'owner' | 'reader' | undefined} [audience] the page's; unstated reads as a reader's @returns {unknown}
 */
export function wayInForReaders(text, audience) {
  return answers(text, audience) ? NO_OTHER_WAY.reduce((said, [was, is]) => said.replace(was, is), /** @type {string} */ (text)) : text;
}

/** Every occurrence of `from` in `text` as `to`. @param {string} text @param {string} from @param {string} to */
const swapped = (text, from, to) => (from === to ? text : text.split(from).join(to));

/** The live roster of the record the page renders (a shared page's is the veil's projection). @param {unknown} record */
function shownRosterOf(record) {
  return /** @type {ReadonlyArray<unknown>} */ (liveInstitutions(/** @type {never} */ (record && typeof record === 'object' ? record : {})) || []);
}

/** Is the text to be answered here: a reader's page (or none stated), a line. @param {unknown} text @param {unknown} audience */
const answers = (text, audience) => audience !== 'owner' && typeof text === 'string' && text !== '';

/**
 * THE GUARD LINE (`safetyProfile.guardEffectivenessDesc`): its gate clause, answered on the page's roster.
 * @param {unknown} text the line as printed so far @param {unknown} record the record the page renders
 * @param {'owner' | 'reader' | undefined} [audience] the page's; unstated reads as a reader's
 * @returns {unknown}
 */
export function guardClausesAsShown(text, record, audience) {
  if (!answers(text, audience)) return text;
  const roster = shownRosterOf(record);
  return beneathTheWalls(/** @type {never} */ (roster)) ? text : gateClausesOn(/** @type {string} */ (text), roster);
}

/**
 * THE SAFETY LINE'S FOOTHOLD CLAUSE (clause 3), answered on the page's roster; called BEFORE the crime key's re-read.
 * @param {unknown} text the stored line @param {unknown} record the record the page renders
 * @param {'owner' | 'reader' | undefined} [audience] the page's; unstated reads as a reader's
 * @returns {unknown}
 */
export function footholdAsShown(text, record, audience) {
  if (!answers(text, audience)) return text;
  return swapped(/** @type {string} */ (text), footholdClause(true), footholdClause(footholdHouseOn(shownRosterOf(record))));
}

/**
 * THE SAFETY LINE (`safetyProfile.safetyDesc`): the Very Safe gate clause and the criminal-governance subject, answered on the
 * page's roster (its foothold clause by `footholdAsShown`, before the re-reads).
 * @param {unknown} text the line as printed so far @param {unknown} record the record the page renders
 * @param {'owner' | 'reader' | undefined} [audience] the page's; unstated reads as a reader's
 * @returns {unknown}
 */
export function safetyClausesAsShown(text, record, audience) {
  if (!answers(text, audience)) return text;
  const roster = shownRosterOf(record);
  const out = swapped(/** @type {string} */ (text), GATES_KEPT_SMUGGLERS_BENEATH, verySafeGatesClause(/** @type {never} */ (roster)));
  const guildShown = causeHouseStands({ institutions: roster }, 'thievesGuild');
  return swapped(out, criminalGovernanceLead(true), criminalGovernanceLead(guildShown));
}

/**
 * Does the page KNOW whether the field holds the game master's own words: the owner's page always (its ledger), a reader's
 * only by the stamp's `ownWords` key. A field `isOwnWords` presumes his on a page that does not know is answered by this leaf
 * alone. @param {unknown} record @param {'owner' | 'reader' | undefined} audience @returns {boolean}
 */
function ownWordsKnown(record, audience) {
  if (audience === 'owner') return true;
  const own = ownWordsOf(record);
  return !!own && typeof own === 'object' && !Array.isArray(own);
}

/**
 * A guard line `isOwnWords` keeps as written: as written where the page knows it his; answered by this leaf where it does not.
 * @param {unknown} text @param {unknown} record @param {'owner' | 'reader' | undefined} [audience] @returns {unknown}
 */
export function guardLineKeptAsWritten(text, record, audience) {
  return ownWordsKnown(record, audience) ? text : wayInForReaders(guardClausesAsShown(text, record, audience), audience);
}

/**
 * A safety line `isOwnWords` keeps as written: as written where the page knows it his; answered by this leaf where it does not.
 * @param {unknown} text @param {unknown} record @param {'owner' | 'reader' | undefined} [audience] @returns {unknown}
 */
export function safetyLineKeptAsWritten(text, record, audience) {
  return ownWordsKnown(record, audience) ? text : wayInForReaders(safetyClausesAsShown(footholdAsShown(text, record, audience), record, audience), audience);
}
