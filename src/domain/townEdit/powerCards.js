/**
 * domain/townEdit/powerCards.js: EVERY POWER'S CARD SAYS WHERE THE POWER STANDS TODAY. The door asks it once at a step's end, on the
 * finished figures (door.js, after placesAnew.js).
 *
 * A birth lays every card on its finished figures; a change moves the figures, the list, the seat or who stands here after them, so the
 * card is laid again, whole, by the same function (generators/power/cardsToday.js, whose head says what a card holds).
 *
 * A POWER ITS MAKER RENAMED is of its kind still, and the writers know a kind by the forge's name: the cards are laid under the forge's
 * names and take the maker's by the renaming's own rule (makersNames.js), so a renaming moves nothing on a card but the name.
 *
 * Under the grid's law alone, where the marked row is a power. A description its maker wrote stays, and so does every card where the step
 * moved no power, no word of strength, no seat and nothing the lines rest on (ownLines.js :: standsHere). Pure and draw-free; the same record where nothing moves.
 * @enforced-by tests/domain/townEdit/powerCards.test.js
 */
import { cardStays, cardsToday, ownLineOf } from '../../generators/power/cardsToday.js';
import { standsHere } from '../../generators/power/ownLines.js';
import { applyFactionRenameToSettlement } from '../factionRename.js';
import { nameOf } from '../rulingPower.js';
import { ruledByTheGrid } from '../seat/seatLaw.js';
import { makersNamesOf, underForgeNames } from './makersNames.js';

export { ownLineOf };

/** @typedef {Record<string, any>} Rec */

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const rowsOf = (/** @type {Rec} */ s) => list(s?.powerStructure?.factions);
/** What the cards are read from. @param {Rec} s */
const readsOf = (s) => JSON.stringify([rowsOf(s).map((f) => [nameOf(f), f.power, f.powerLabel, f.isGoverning === true, f.desc]), s?.powerStructure?.seat?.kind, s?.powerStructure?.seat?.way, s?.powerStructure?.publicLegitimacy?.score, s?.powerStructure?.criminalCaptureState, s && standsHere(s)]);

/** Every power's card today, under the maker's names. @param {Rec} s @param {Rec[]} rows its powers @returns {Rec[]} */
function cardsUnderTheirNames(s, rows) {
  const stand = new Set(rows.map((row) => nameOf(/** @type {any} */ (row))));
  const names = makersNamesOf(s).filter(({ forge, row }) => row.formerNames && !stand.has(forge));
  if (!names.length) return cardsToday(s, rows);
  const forged = underForgeNames(s, names);
  const laid = { ...forged, powerStructure: { ...forged.powerStructure, factions: cardsToday(forged, rowsOf(forged)) } };
  for (const { forge, own } of [...names].reverse()) applyFactionRenameToSettlement(laid, forge, own);
  return rows.map((row, i) => { const { desc } = laid.powerStructure.factions[i]; return cardStays(row) || desc === row.desc ? row : { ...row, desc }; });
}

/**
 * @template {Rec} T @param {Rec} before the record at the step's start @param {T} after the record the step leaves, everybody in their place
 * @returns {T} the record with every power's card as it stands today
 */
export function powerCardsAnew(before, after) {
  const rows = rowsOf(after);
  if (!ruledByTheGrid(after) || !after.powerStructure?.seat || !rows.length || readsOf(before) === readsOf(after)) return after;
  const told = cardsUnderTheirNames(after, rows);
  return told.every((row, i) => row === rows[i]) ? after : { ...after, powerStructure: { ...after.powerStructure, factions: told } };
}
