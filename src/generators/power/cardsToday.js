/**
 * power/cardsToday.js: EVERY POWER'S CARD AS IT IS SO TODAY, asked by a birth's end (tiesToday.js) and by every change (domain/townEdit/
 * powerCards.js), so the two give one card.
 *
 * A card is the power's own line, then the sentences on its place among the powers (factionStanding.js):
 *
 *   THE OWN LINE    the power that rules says what it is as the ruler (seatedRoster.js :: HOLDER_LINES), Religion without anybody of the
 *                   clergy by a ready line; any other has a line that is so beside the ruler (ownLines.js :: ownLinesToday).
 *   THE SENTENCES   those true today (rosterText.js :: standingToday), in place of those it had.
 *
 * Under the grid's law alone, where the record has a seat. A description its maker wrote stays. Pure and draw-free.
 * @enforced-by tests/domain/townEdit/powerCards.test.js
 */
import { gridPowerOf } from '../../data/governmentGrid.js';
import { ANY_WORDS, RIVAL_NOTES } from '../../data/powerPlaceNotes.js';
import { activeCrisisTypes } from '../../domain/facts/crisisKind.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { ruledByTheGrid } from '../../domain/seat/seatLaw.js';
import { isEdited } from '../../domain/userEdits.js';
import { tieReadsBought } from '../factionDynamics.js';
import { RANK_STANDINGS } from './factionStanding.js';
import { ownLinesToday, standsHere } from './ownLines.js';
import { presenceOf, standingToday } from './rosterText.js';
import { HOLDER_LINES } from './seatedRoster.js';

/** @typedef {Record<string, any>} Rec */

/** What a power sent in by an occupation says of its way (factionStanding.js :: occupierStanding). */
const SENT_IN = /It does not bargain for its way: [^.]+, whatever its numbers\./;
/** Every sentence on a power's place: the rank lines, and what one power's card says of another (the reader's list of them, without its patterns for any words). */
const SENTENCES = [...RANK_STANDINGS, SENT_IN, ...Object.values(RIVAL_NOTES).flat().filter((p) => !p.startsWith(ANY_WORDS)).map((p) => new RegExp(p))];

/** A description without its sentences on the power's place. @param {unknown} desc @returns {string} */
export const ownLineOf = (desc) => SENTENCES.reduce((said, re) => said.replace(re, ''), String(desc ?? '')).replace(/\s+/g, ' ').trim();

/** The own line of the power that rules, as the ruler; the occupiers' stays theirs. @param {Rec} s @param {string} own @returns {string} */
function rulersLine(s, own) {
  const kind = s.powerStructure.seat?.kind;
  return kind === 'occupation' ? own : HOLDER_LINES[gridPowerOf(kind)] ?? own;
}

/**
 * ALL THAT A CARD RESTS ON beside the powers' own rows, for a step that asks whether a card must be laid again (townEdit/powerCards.js): what
 * `ownLinesToday` and `standingToday` read. @param {Rec} s @returns {unknown[]}
 */
export const groundsOf = (s) => [s?.powerStructure?.seat?.kind, s?.powerStructure?.seat?.way, s?.powerStructure?.publicLegitimacy, s?.powerStructure?.criminalCaptureState, tieReadsBought(s?.powerStructure?.factionRelationships),
  s?.tier, s && [...activeCrisisTypes(s)].sort(), s && standsHere(s), s && presenceOf(liveInstitutions(s), s.npcs)];

/** Does a card stay as it is: none is written, or its maker wrote it? @param {Rec} row @returns {boolean} */
export const cardStays = (row) => typeof row.desc !== 'string' || isEdited(row, 'desc');

/** @param {Rec} s the settlement @param {Rec[]} rows its powers @returns {Rec[]} the powers, each with its card as it is so today; the same row where none moves */
export function cardsToday(s, rows) {
  if (!ruledByTheGrid(s) || !s.powerStructure?.seat) return rows;
  const houses = liveInstitutions(s);
  const own = ownLinesToday(s, rows.map((row) => (cardStays(row) ? row : { ...row, desc: row.isGoverning === true ? rulersLine(s, ownLineOf(row.desc)) : ownLineOf(row.desc) })));
  return rows.map((row, i) => {
    if (cardStays(row)) return row;
    const desc = [own[i].desc, standingToday(s.powerStructure, houses, String(row.faction ?? row.name ?? ''), s.npcs)].filter(Boolean).join(' ');
    return desc === row.desc ? row : { ...row, desc };
  });
}
