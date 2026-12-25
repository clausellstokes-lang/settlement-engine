/**
 * domain/townEdit/powerCards.js: EVERY POWER'S CARD SAYS WHERE THE POWER STANDS TODAY. The door asks it once at a step's end, on the
 * finished figures (door.js, after placesAnew.js).
 *
 * A power's description is its own line, then the sentences on its place among the powers (generators/power/factionStanding.js). A birth
 * writes both on its finished figures; a change moves the figures, the list or the seat after them, so the card is laid again:
 *
 *   THE OWN LINE    the power that rules says what it is as the ruler (seatedRoster.js :: HOLDER_LINES), Religion without anybody of the
 *                   clergy by a ready line; any other has a line that is so beside the ruler, as a birth's end has it
 *                   (generators/power/ownLines.js :: ownLinesToday): a claim that a weak power's word denies takes the line of that word, a
 *                   council is named only where one sits, and nothing speaks of a watch, a garrison, a church, a priest or a guild that is
 *                   gone. A crisis's sentence on the line stands and goes by the same rule.
 *   THE SENTENCES   those true today (rosterText.js :: standingToday), in place of those it had.
 *
 * Under the grid's law alone, where the marked row is a power. A description its maker wrote stays, and so does every card where the step
 * moved no power, no word of strength, no seat and nothing the lines rest on (ownLines.js :: standsHere). Pure and draw-free; the same record where nothing moves.
 * @enforced-by tests/domain/townEdit/powerCards.test.js
 */
import { gridPowerOf } from '../../data/governmentGrid.js';
import { RANK_STANDINGS } from '../../generators/power/factionStanding.js';
import { ownLinesToday, standsHere } from '../../generators/power/ownLines.js';
import { standingToday } from '../../generators/power/rosterText.js';
import { HOLDER_LINES } from '../../generators/power/seatedRoster.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { nameOf } from '../rulingPower.js';
import { ANY_WORDS, RIVAL_NOTES } from '../seat/readerFace.js';
import { ruledByTheGrid } from '../seat/seatLaw.js';
import { isEdited } from '../userEdits.js';

/** @typedef {Record<string, any>} Rec */

/** What a power sent in by an occupation says of its way (factionStanding.js :: occupierStanding). */
const SENT_IN = /It does not bargain for its way: [^.]+, whatever its numbers\./;
/** Every sentence on a power's place: the rank lines, and what one power's card says of another (the reader's list of them, without its patterns for any words). */
const SENTENCES = [...RANK_STANDINGS, SENT_IN, ...Object.values(RIVAL_NOTES).flat().filter((p) => !p.startsWith(ANY_WORDS)).map((p) => new RegExp(p))];

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const rowsOf = (/** @type {Rec} */ s) => list(s?.powerStructure?.factions);
/** What the cards are read from. @param {Rec} s */
const readsOf = (s) => JSON.stringify([rowsOf(s).map((f) => [nameOf(f), f.power, f.powerLabel, f.isGoverning === true, f.desc]), s?.powerStructure?.seat?.kind, s?.powerStructure?.seat?.way, s?.powerStructure?.publicLegitimacy?.score, s?.powerStructure?.criminalCaptureState, s && standsHere(s)]);

/** A description without its sentences on the power's place. @param {unknown} desc @returns {string} */
export const ownLineOf = (desc) => SENTENCES.reduce((said, re) => said.replace(re, ''), String(desc ?? '')).replace(/\s+/g, ' ').trim();

/** The own line of the power that rules, as the ruler; the occupiers' stays theirs. @param {Rec} s @param {string} own @returns {string} */
function rulersLine(s, own) {
  const kind = s.powerStructure.seat?.kind;
  return kind === 'occupation' ? own : HOLDER_LINES[gridPowerOf(kind)] ?? own;
}

/**
 * @template {Rec} T @param {Rec} before the record at the step's start @param {T} after the record the step leaves, everybody in their place
 * @returns {T} the record with every power's card as it stands today
 */
export function powerCardsAnew(before, after) {
  const rows = rowsOf(after);
  if (!ruledByTheGrid(after) || !after.powerStructure?.seat || !rows.length || readsOf(before) === readsOf(after)) return after;
  const houses = liveInstitutions(after);
  const kept = (/** @type {Rec} */ row) => typeof row.desc !== 'string' || isEdited(row, 'desc');
  const own = ownLinesToday(after, rows.map((row) => (kept(row) ? row : { ...row, desc: row.isGoverning === true ? rulersLine(after, ownLineOf(row.desc)) : ownLineOf(row.desc) })));
  const told = rows.map((row, i) => {
    if (kept(row)) return row;
    const desc = [own[i].desc, standingToday(after.powerStructure, houses, nameOf(/** @type {any} */ (row)), after.npcs)].filter(Boolean).join(' ');
    return desc === row.desc ? row : { ...row, desc };
  });
  return told.every((row, i) => row === rows[i]) ? after : { ...after, powerStructure: { ...after.powerStructure, factions: told } };
}
