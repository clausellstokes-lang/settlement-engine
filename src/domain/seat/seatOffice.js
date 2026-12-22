/**
 * domain/seat/seatOffice.js: WHAT THE SEAT GIVES THE ONE WHO SITS IN IT (GOVERNMENT ONE 7). A title is not a class (the owner's word on
 * the Wizard King: "It's a title not necessarily tied to a class"): a CROWN's title, of any power, is the seat's alone. It is
 * never written into a person's `role` or `title`, and a text that still holds one says nothing of that person's trade. An
 * office's or a steward's title may be written as before; a council's and an assembly's people keep their own posts.
 *
 * Every reader here answers null, or what it was handed, for a record that names no seat, so a place made under an older law and
 * a place saved before read as they did. Pure: no roll, no clock.
 * @enforced-by tests/domain/seat/seatOffice.test.js
 */
import { GOVERNMENT_BOXES } from '../../data/governmentGrid.js';

/**
 * @typedef {Object} SeatOffice
 * @property {string} kind        the archetype of the power in the seat
 * @property {string} government  the standing government's name
 * @property {string | null} title the title the seat gives; null under a council or an assembly
 * @property {string | null} first the title of a body's first member; null where one person rules
 * @property {boolean} crown      the title is a crown's: printed from the seat, never written on a card
 * @property {'male' | 'female' | null} sex  set where the title has two forms
 * @property {boolean} vacant
 * @property {boolean} sendsItsOwn the one in the seat is sent by it, and is not the head of a house of the town
 */

/** @param {any} powerStructure @returns {SeatOffice | null} */
export function seatOfficeOf(powerStructure) {
  const seat = powerStructure?.seat;
  if (!seat || typeof seat !== 'object') return null;
  const regent = seat.crisis?.government?.title || null;
  const body = seat.way === 'council' || seat.way === 'assembly';
  const box = body ? GOVERNMENT_BOXES.find((b) => b.key === seat.box && b.name === seat.name) || GOVERNMENT_BOXES.find((b) => b.key === seat.box) : null;
  const kind = String(seat.kind || '');
  return {
    kind, government: String(seat.name || ''), title: regent || (body ? null : seat.title || null), first: box ? box.ruler : null,
    crown: !regent && seat.way === 'crown', sex: seat.sex === 'male' || seat.sex === 'female' ? seat.sex : null, vacant: seat.vacant === true,
    // a steward keeps the place for another; an occupier's officer and a crown's governor over the nobility's land are sent
    sendsItsOwn: seat.way === 'steward' || kind === 'occupation' || (kind === 'noble' && seat.way === 'office'),
  };
}

/** The power in the seat where the record names its seat, for a reader that asks whose first the seat's person is; else null. @param {any} powerStructure @returns {string | null} */
export const seatedRulerOf = (powerStructure) => (powerStructure?.seat && typeof powerStructure.seat === 'object' && typeof powerStructure.governingName === 'string' ? powerStructure.governingName : null);

/** The crowns' titles that hold a mage's word. */
const WIZARD_CROWNS = /\bwizard\s+(?:king|queen|lord|lady)\b/gi;
/**
 * A text without the four titles that hold a mage's word and name no mage: Wizard King, Queen, Lord, Lady (also in small letters, and
 * in a possessive). Asked before a person's words are read for a trade.
 * @param {string} text @returns {string}
 */
export const withoutCrownTitles = (text) => text.replace(WIZARD_CROWNS, ' ');

/**
 * The seat's title where this card is the one who sits in it and its own words do not say it: the first of the power in the seat.
 * null for any other card, for a body, for an empty seat and for a record that names no seat.
 * @param {any} settlement @param {any} card @returns {string | null}
 */
export function seatTitleOnCard(settlement, card) {
  const office = seatOfficeOf(settlement?.powerStructure);
  if (!office?.title || office.vacant) return null;
  const power = settlement.powerStructure.governingName;
  if (!Array.isArray(card?.memberships) || !card.memberships.some((/** @type {any} */ m) => m?.power === power && m?.rank === 1)) return null;
  const own = `${card.role || ''} ${card.title || ''} ${card.institution?.title || ''}`.toLowerCase();
  return own.includes(office.title.toLowerCase()) ? null : office.title;
}
