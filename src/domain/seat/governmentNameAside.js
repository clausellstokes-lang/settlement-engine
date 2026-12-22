/**
 * domain/seat/governmentNameAside.js: THE GOVERNMENT'S NAME IN THE RENAME CASCADE (GOVERNMENT ONE 8; `factionRename.js` alone reads it). On a
 * record that names its seat the power and its government are two names: a power's rename leaves the government's be, in its keys and in
 * every sentence ("Military" renamed never writes into "the Military Council"), and the government's own rename moves those keys and no
 * power's. On a record that names no seat the governing row bore that very name, so the two go together, as before. Pure.
 * @enforced-by tests/domain/townEdit/governmentRename.test.js
 */
import { printedGovernmentName } from '../../data/governmentGrid.js';
import { powerNameHits } from '../powerNameMatch.js';

/** The seat's own keys. @type {ReadonlyArray<{ path: string, kind: 'key', why: string }>} */
export const SEAT_RENAME_SURFACES = Object.freeze([
  { path: 'powerStructure.seat.name', kind: 'key', why: 'the standing government\'s name, moved by its own rename' },
  { path: 'powerStructure.seat.crisis.government.name', kind: 'key', why: 'the crisis government\'s name, moved by its own rename' },
  { path: 'powerStructure.seat.standing.power', kind: 'key', why: 'under an occupation, the power the seat goes back to: moved with that power' },
]);

/** @param {any} v @returns {string} */
const text = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {any} power @returns {any} */
const seatOf = (power) => (power?.seat && typeof power.seat === 'object' ? power.seat : null);

/**
 * The names of the seat's governments that a power's rename holds aside, longest first: each as stored and as printed, that has the
 * power's name inside it and is not the one being renamed. @param {any} power the `powerStructure` @param {string} oldName @returns {string[]}
 */
export function governmentNamesHeld(power, oldName) {
  const seat = seatOf(power);
  if (!seat) return [];
  const names = [power.government, seat.name, seat.crisis?.government?.name, seat.standing?.government?.name, seat.folk?.name].map(text)
    .filter(Boolean).flatMap((n) => [n, String(printedGovernmentName(n))]);
  return [...new Set(names)].filter((n) => n !== oldName && powerNameHits(n, oldName)).sort((a, b) => b.length - a.length);
}

/** A sentence rewritten with these names held aside. @param {string} said @param {string[]} names @param {(text: string) => string} rewrite @returns {string} */
export function withNamesAside(said, names, rewrite) {
  const held = names.filter((name) => said.includes(name));
  if (!held.length) return rewrite(said);
  const masked = held.reduce((t, name, i) => t.replaceAll(name, `\uE000${i}\uE001`), said);
  return rewrite(masked).replace(/\uE000(\d+)\uE001/g, (_whole, i) => held[Number(i)]);
}

/**
 * The government's keys and the seat's, for one rename. @param {any} power the draft's `powerStructure` @param {string} oldName @param {string} newName
 * @returns {string[]} the paths that moved
 */
export function renameSeatKeys(power, oldName, newName) {
  /** @type {string[]} */ const moved = [];
  const move = (/** @type {any} */ at, /** @type {string} */ key, /** @type {string} */ path) => {
    if (text(at?.[key]) !== oldName) return;
    at[key] = newName;
    moved.push(path);
  };
  const seat = seatOf(power);
  const ofPower = (Array.isArray(power.factions) ? power.factions : []).some((/** @type {any} */ r) => text(r?.faction || r?.name) === newName || text(r?.faction || r?.name) === oldName);
  if (!seat) { move(power, 'government', 'powerStructure.government'); return moved; }
  move(seat.standing, 'power', SEAT_RENAME_SURFACES[2].path);
  if (ofPower || text(power.government) !== oldName) return moved;
  move(power, 'government', 'powerStructure.government');
  move(seat, 'name', SEAT_RENAME_SURFACES[0].path);
  move(seat.crisis?.government, 'name', SEAT_RENAME_SURFACES[1].path);
  return moved;
}

/**
 * THE RULER'S TITLE IS NOT THE GOVERNMENT'S NAME, though one word may be both (High Guildmaster, Archmage, Wizard King): where a government is
 * renamed, a title that is that very word stays the person's. @param {any} settlement @param {string} oldName
 * @returns {() => void} what puts the titles back once the rename has run
 */
export function titlesHeld(settlement, oldName) {
  const power = settlement?.powerStructure;
  const seat = seatOf(power);
  const named = !!seat && [power.government, seat.name].some((n) => text(n) === oldName);
  if (!named || (Array.isArray(power.factions) ? power.factions : []).some((/** @type {any} */ r) => text(r?.faction || r?.name) === oldName)) return () => {};
  /** @type {Array<[any, string]>} */ const held = [];
  const hold = (/** @type {any} */ of, /** @type {string[]} */ keys) => { for (const row of Array.isArray(of) ? of : []) for (const key of keys) if (row && text(row[key]) === oldName) held.push([row, key]); };
  hold(settlement.npcs, ['role', 'title']);
  hold(settlement.relationships, ['npc1Role', 'npc2Role']);
  return () => { for (const [row, key] of held) row[key] = oldName; };
}
