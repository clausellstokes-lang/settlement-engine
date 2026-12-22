/**
 * domain/dossier/houseConnections.js: WHO KEEPS EACH HOUSE, IN THE WORDS OF THE PAGE'S CONNECTION LINE (row 1532): the house's
 * face, or the holder of the seat where a house leads, then every other person the record gives the house, in the order the
 * maker added them. It reads the record it is handed and nothing else, so a players' copy names the people that copy still
 * ties to the house, and no other. The words are the page's one function's (`people/seatKeeperDisplay.js :: connectionOf`).
 * Pure.
 */
import { cardHouseOf, cardOfficeOf, facesByHouse } from '../people/cardPowers.js';
import { connectionOf } from '../people/seatKeeperDisplay.js';
import { seatHouseFaceOf } from './seatHolder.js';

/**
 * @param {any} settlement the record the page or the book is handed
 * @returns {(house: unknown) => string | null} the line for a roster row's stored name; null where the house has nobody
 */
export function houseConnectionLines(settlement) {
  const people = Array.isArray(settlement?.npcs) ? settlement.npcs : [];
  const faces = facesByHouse(people);
  return (house) => {
    const key = String(house || '');
    if (!key) return null;
    const own = /** @type {any} */ (faces.get(key) || null);
    const face = own || /** @type {any} */ (seatHouseFaceOf(settlement, key));
    if (!face?.name) return null;
    const words = (/** @type {any} */ card, /** @type {boolean} */ seatFaced) => { const c = connectionOf(card, settlement, seatFaced); return `${c.name}${c.tail}`; };
    const others = people.filter((/** @type {any} */ p) => p?.name && p !== own && cardHouseOf(p) === key);
    return `${others.length ? 'Connections' : 'Connection'}: ${[words(face, !own && !!cardOfficeOf(face)), ...others.map((/** @type {any} */ p) => words(p, false))].join(', ')}`;
  };
}
