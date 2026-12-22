/**
 * domain/seat/rulerTitleShown.js: THE RULER'S TITLE AS IT IS PRINTED (GOVERNMENT ONE 6 and 7). It is the seat's, worked out from the
 * seat alone (`data/cultureOfficeTitles.js :: officeTitleOfSeat`): the crown's, the office's, the steward's, the regent's of a crisis,
 * or, under a council or an assembly, its first member's. So no council's first reads "Mayor" because an older record wrote it.
 * A record that names no seat answers null and is read as before. Pure.
 * @enforced-by tests/domain/seat/seatOffice.test.js
 */
import { officeTitleOfSeat } from '../../data/cultureOfficeTitles.js';
import { nameWithoutPeoplesTitle } from '../../data/people/nameFormPoolsAfrican.js';
import { resolveSettlementCulture } from '../resolveCulture.js';
import { cardOfficeOf } from '../people/cardPowers.js';

/** Does this card sit in the seat: the first of the power in it, and the seat not empty? @param {any} settlement @param {any} card @returns {boolean} */
function sits(settlement, card) {
  const ps = settlement?.powerStructure;
  return !!ps?.seat && ps.seat.vacant !== true && Array.isArray(card?.memberships)
    && card.memberships.some((/** @type {any} */ m) => m?.power === ps.governingName && m?.rank === 1);
}

/** The title the seat gives today, a crisis's regent first; null where the record names no seat or the grid does not know it. @param {any} settlement @returns {string | null} */
export function seatTitleShownOf(settlement) {
  const seat = settlement?.powerStructure?.seat;
  if (!seat || typeof seat !== 'object') return null;
  return seat.crisis?.government?.title || officeTitleOfSeat(seat);
}

/**
 * The seat's title for the line of a card that sits in it, or null where the card's own words say it, for every other card, and for an
 * empty seat. A title an older record wrote on the card gives way to the seat's.
 * @param {any} settlement @param {any} card @returns {string | null}
 */
export function seatTitleOnCard(settlement, card) {
  if (!sits(settlement, card)) return null;
  const title = seatTitleShownOf(settlement);
  if (!title) return null;
  const own = `${card.role || ''} ${card.title || ''} ${card.institution?.title || ''}`.toLowerCase();
  return own.includes(title.toLowerCase()) ? null : title;
}

/**
 * The words after the ruler's name: the seat's title; under a council or an assembly the person's own work stands beside it, in the form
 * the page has for one who wears two hats ("the watch captain and First Captain").
 * @param {any} settlement @param {string} name the person the page names @returns {string | null}
 */
export function rulerWordsOf(settlement, name) {
  const title = seatTitleShownOf(settlement);
  if (!title) return null;
  const way = settlement.powerStructure.seat.way;
  const people = Array.isArray(settlement?.npcs) ? settlement.npcs : [];
  const card = (way === 'council' || way === 'assembly') && !settlement.powerStructure.seat.crisis?.government?.title
    ? people.find((/** @type {any} */ c) => c?.name === name && sits(settlement, c)) : null;
  const work = card?.institution?.kind === 'house' ? String(card.title || '').trim() : '';
  return work && work.toLowerCase() !== title.toLowerCase() && !work.toLowerCase().endsWith(title.toLowerCase()) ? `${work} and ${title}` : title;
}

/**
 * THE NAME OF THE ONE IN THE SEAT AS IT IS PRINTED BESIDE THEIR TITLE. The two African-inspired cultures set a title before the name
 * itself ("Oba Ajayi"); a ruler never wears two, so the name gives its own up and the seat's title stands. Every other card's name, and
 * the stored one, are as they were. @param {any} settlement @param {any} card @returns {string}
 */
export function rulerNameShown(settlement, card) {
  const name = String(card?.name ?? '');
  return sits(settlement, card) ? rulerNameBeside(settlement, name) : name;
}

/** The same, where the page has already said that this is the ruler. @param {any} settlement @param {string} name @returns {string} */
export const rulerNameBeside = (settlement, name) => (seatTitleShownOf(settlement) ? nameWithoutPeoplesTitle(name, resolveSettlementCulture(settlement)) : name);

/** The role a page prints where it prints one: an office an older record wrote on the one in the seat gives way to the seat's title. @param {any} settlement @param {any} card @param {string} role @returns {string} */
export const roleShownOf = (settlement, card, role) => (cardOfficeOf(card) && seatTitleOnCard(settlement, card)) || role;
