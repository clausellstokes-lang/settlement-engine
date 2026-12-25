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
 * A CLAIM STAYS WITH ITS WORD: a step works the powers anew on figures that may dip on the way; where a power's word of strength, the seat,
 * the crises and the place itself (its size, road, land and resources) are at the end what they were before, a claim of its ladder that the step let fall is on the card again, if it is still so.
 *
 * Under the grid's law alone, where the marked row is a power. A description its maker wrote stays, and so does every card where the step
 * moved no power, no word of strength, no seat and nothing a card rests on (cardsToday.js :: groundsOf). Pure and draw-free; the same record where nothing moves.
 * @enforced-by tests/domain/townEdit/powerCards.test.js
 */
import { cardStays, cardsToday, groundsOf, ownLineOf } from '../../generators/power/cardsToday.js';
import { opensWithClaim } from '../../generators/power/claimStanding.js';
import { activeCrisisTypes } from '../facts/crisisKind.js';
import { applyFactionRenameToSettlement } from '../factionRename.js';
import { powerOfRow } from '../seat/majorPowers.js';
import { ruledByTheGrid } from '../seat/seatLaw.js';
import { makersNamesOf, underForgeNames } from './makersNames.js';

export { ownLineOf };

/** @typedef {Record<string, any>} Rec */

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const nameIn = (/** @type {Rec} */ row) => String(row.faction || row.name || '').trim();
const rowsOf = (/** @type {Rec} */ s) => list(s?.powerStructure?.factions);
/** What the cards are read from. @param {Rec} s */
const readsOf = (s) => JSON.stringify([rowsOf(s).map((f) => [nameIn(f), f.power, f.powerLabel, f.isGoverning === true, f.desc]), groundsOf(s)]);

/** Every power's card today, under the maker's names. @param {Rec} s @param {Rec[]} rows its powers @returns {Rec[]} */
function cardsUnderTheirNames(s, rows) {
  const stand = new Set(rows.map((row) => nameIn(row)));
  const names = makersNamesOf(s).filter(({ forge, row }) => row.formerNames && !stand.has(forge));
  if (!names.length) return cardsToday(s, rows);
  const forged = underForgeNames(s, names);
  const laid = { ...forged, powerStructure: { ...forged.powerStructure, factions: cardsToday(forged, rowsOf(forged)) } };
  for (const { forge, own } of [...names].reverse()) applyFactionRenameToSettlement(laid, forge, own);
  return rows.map((row, i) => { const { desc } = laid.powerStructure.factions[i]; return cardStays(row) || desc === row.desc ? row : { ...row, desc }; });
}

/** The claims that speak of houses no reader of a card asks after (warehouses, a port's houses, those of magic): where a step let one fall, it stays so. @param {Rec} row */
const speaksOfHouses = (row) => powerOfRow(row) === 'mages' || ['International merchant houses', 'Maritime traders'].some((opening) => row.desc.startsWith(opening)) || row.desc.includes('warehousing');
/** The place itself: its size, its road, its land and what the land gives. A claim can rest on any of them. @param {Rec} s */
const placeOf = (s) => [s.tier, ...['tradeRouteAccess', 'tradeRoute', 'terrainType', 'terrainOverride', 'nearbyResources', 'nearbyResourcesDepleted'].map((key) => s.config?.[key] ?? null)];
/** The powers after a step, each with the claim it had before where its word stands as it did (see the head). @param {Rec} before @param {Rec} after @returns {Rec[]} */
function withClaimsKept(before, after) {
  const same = (/** @type {(s: Rec) => unknown} */ read) => JSON.stringify(read(before) ?? null) === JSON.stringify(read(after) ?? null);
  const rows = rowsOf(after);
  if (!before?.powerStructure || !same((s) => s.powerStructure.seat?.kind) || !same((s) => [...activeCrisisTypes(s)].sort()) || !same(placeOf)) return rows;
  const then = new Map(rowsOf(before).map((row) => [nameIn(row), row]));
  return rows.map((row) => {
    const old = then.get(nameIn(row));
    const keeps = old && !cardStays(row) && !cardStays(old) && row.isGoverning !== true && old.isGoverning !== true && old.powerLabel === row.powerLabel && opensWithClaim(old.desc) && !speaksOfHouses(old) && !opensWithClaim(row.desc);
    return keeps ? { ...row, desc: old.desc } : row;
  });
}

/**
 * @template {Rec} T @param {Rec} before the record at the step's start @param {T} after the record the step leaves, everybody in their place
 * @returns {T} the record with every power's card as it stands today
 */
export function powerCardsAnew(before, after) {
  const rows = rowsOf(after);
  if (!ruledByTheGrid(after) || !after.powerStructure?.seat || !rows.length || readsOf(before) === readsOf(after)) return after;
  const kept = withClaimsKept(before, after);
  const told = cardsUnderTheirNames({ ...after, powerStructure: { ...after.powerStructure, factions: kept } }, kept).map((row, i) => (row.desc === rows[i].desc ? rows[i] : row));
  return told.every((row, i) => row === rows[i]) ? after : { ...after, powerStructure: { ...after.powerStructure, factions: told } };
}
