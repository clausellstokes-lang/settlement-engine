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
import { keeperFormOf, seatKeeperOf } from '../people/seatKeeper.js';
import { isCrownFaceWord } from '../../data/people/crownFaceWords.js';
import { officeAsHeld } from '../../data/officeHolderForms.js';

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
 * THE OFFICIAL TITLE REPLACES THE TRADE (R90, the owner's word of 2026-12-22): what the ruling person is called wherever they are named with
 * their work. The seat's title; on a place saved before, the office their own card holds; for the one who keeps an empty seat, the keeper's
 * form of it ("Regent", "Acting Governor"). Null for every other person, and where the record gives the seat no title at all.
 * @param {any} settlement @param {any} card @returns {string | null}
 */
export function rulerTitleOn(settlement, card) {
  if (!settlement?.powerStructure?.seat || !card) return null;
  if (settlement.powerStructure.seat.vacant === true) {
    const keeper = seatKeeperOf(settlement);
    return keeper && keeper.id != null && keeper.id === card.id ? keeperFormOf(settlement) || null : null;
  }
  if (!sits(settlement, card)) return null;
  return officeAsHeld(card, seatTitleShownOf(settlement) || cardOfficeOf(card)) || null; // a folded seat states no sex: a woman's office prints as she holds it (127-33)
}

/**
 * THE PERSON AS A PAGE PRINTS THEM: the same card, but the ruler's with the official title in place of their work, in both words. For
 * printing alone: a rule, a pool and an edit read the record's own card. The same object for everyone else. `titled` tells a printer of a
 * stored copy of the role (`copiedRoleAsHeld.js`) that the copy gives way.
 * @template C @param {any} settlement @param {C} card @returns {C}
 */
export function personShownOf(settlement, card) {
  const title = rulerTitleOn(settlement, card);
  return title ? { .../** @type {any} */ (card), role: title, title, titled: true } : card;
}

/** Everyone as a page prints them. @param {any} settlement @returns {any[]} */
export const peopleShownOf = (settlement) => (Array.isArray(settlement?.npcs) ? settlement.npcs : []).map((/** @type {any} */ card) => personShownOf(settlement, card));

/** "Born to the title.": where it stands on a line of its own, in the place of the house another person comes from. */
export const BORN_TO_IT = 'Born to the title.';
/** The same as one part of a line ("Vilbirg Weise, Queen \u00b7 born to the title \u00b7 first of Military"), and where that line opens with it. */
export const BORN_IN_LINE = 'born to the title';
export const BORN_OPENS_LINE = 'Born to the title';
/** The seat's own card, as a birth mints it (representatives.js :: SEAT_CARD_ID). */
const CROWN_FACE = 'npc_seat';
/**
 * Was the one in the seat born to it? One who wears a crown and comes from no house of the town. A ruler a maker crowned has their own
 * house still, or the face of the power or the office they came from: made, not born.
 * @param {any} settlement @param {any} card @returns {boolean}
 */
export function bornToTheTitle(settlement, card) {
  const seat = settlement?.powerStructure?.seat;
  if (!sits(settlement, card) || seat.way !== 'crown' || seat.crisis?.government?.title) return false;
  const inst = card.institution;
  // the Royal seat's own face, whose card still has that house's word; one a maker crowned there has the power's (`changeOfRuler.js :: crownedByHand`)
  if (inst?.kind === 'house') return inst.family === 'Royal seat' && card.title === inst.title;
  return card.id === CROWN_FACE && isCrownFaceWord(inst?.title);
}

/** The words after the ruler's name: the title, alone. @param {any} settlement @param {string} name the person the page names @returns {string | null} */
export function rulerWordsOf(settlement, name) {
  const people = Array.isArray(settlement?.npcs) ? settlement.npcs : [];
  const card = people.find((/** @type {any} */ c) => c?.name === name && sits(settlement, c));
  return (card ? rulerTitleOn(settlement, card) : null) || seatTitleShownOf(settlement);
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
