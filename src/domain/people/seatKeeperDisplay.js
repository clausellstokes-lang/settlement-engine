/**
 * domain/people/seatKeeperDisplay.js — the card's honorific row and the seat's house's Connection row as the page prints
 * them (COHERENCE-POWERS-3, F7). The display half of seatKeeper.js: it reads the card's place guard (cardDoor.js), which
 * the engine core never imports.
 */
import { cardOfficeOf } from './cardPowers.js';
import { nameHoldsRole } from './nameHoldsRole.js'; // point 124c K10: a name that already holds its role
import { cardHonorificOf, faceNameOf } from './cardDoor.js';
import { keeperHonorificOf, seatKeeperOf } from './seatKeeper.js';
import { OFFICE_WORDS } from '../../data/officeTitles.js';
import { OFFICE_FACES, seatOfficeInFace } from './officeFace.js'; // NAMES PAIR 2: the office's door, in its face

/** @typedef {import('../rulingPower.js').RulingPowerSettlement} RulingPowerSettlement */
/** @typedef {import('./seatKeeper.js').KeeperCard} KeeperCard */

/** @param {unknown} settlement @returns {string | null} */
// R2: the caretaker's word reads the seat's form through seatKeeper.js :: governmentOf (the stored `household` first)

/**
 * The card's honorific row as the page prints it: the keeper of an empty seat whose office is its own face's prints
 * the caretaker's form (seatKeeper.js :: keeperHonorificOf, the same words as the seat row); the dual-hat leader whose
 * house's honorific is an office's title, its house's own words (F10); every other card its house's honorific
 * (cardDoor.js).
 * @param {unknown} card @param {unknown} settlement @param {unknown} [place] the place whose coast and culture pick the pool
 * @returns {string}
 */
export function shownHonorificOf(card, settlement, place = settlement) {
  const keeper = keeperHonorificOf(card, settlement);
  if (keeper) return keeper;
  const honorific = cardHonorificOf(card, place);
  // COHERENCE-POWERS-3 (F10): the dual-hat leader's card composes the two hats as the seat row does ("the boat-headman
  // and Elder"): where its house's honorific is itself an office's title ("Headman"), the row prints the house's own
  // words ("Boat-headman"), never a second office beside the one held
  if (honorific && cardOfficeOf(card) && OFFICE_WORDS.includes(honorific)) {
    const title = String(/** @type {KeeperCard | null} */ (card)?.title || '').replace(/^(the|a|an)\s+/i, '').trim();
    if (title) return title.charAt(0).toUpperCase() + title.slice(1);
  }
  return honorific;
}

/**
 * THE SEAT'S HOUSE'S CONNECTION ROW, its name and its tail: the dual-hat leader names both hats ("Reeve Egilbert
 * Neumann" + ", the miller"), any other face its honorific and name; the keeper of an empty seat its caretaker's form.
 * The tail never repeats a title the name already carries (a disambiguated name, "Gebhard Schneider (the exchange
 * master)"). COHERENCE-POWERS-5 (N6; REVIEW-POWERS-2 at e86d069be): the leader's OWN house's row composes the same way
 * (it read "Headman Cosij Chan" there while the seat row and the seat's house said "Elder"), so every row naming the
 * leader opens on the office held; it reads the card's office (cardPowers.js :: cardOfficeOf) and title.
 * @param {KeeperCard} face @param {unknown} settlement @param {boolean} seatFaced the face is the seat
 * holder's, not the house's own @returns {{ name: string, tail: string }}
 */
export function connectionOf(face, settlement, seatFaced) {
  const keeper = seatKeeperOf(settlement);
  const keeps = !!keeper && keeper.id === face?.id;
  if (seatFaced || cardOfficeOf(face)) {
    const shown = seatOfficeInFace(face, settlement, OFFICE_FACES.OWN, keeps); // NAMES PAIR 2: the office before the name, the own title (the keeper's caretaker form of it)
    const title = String(face?.title || '');
    return { name: `${shown} ${face.name}`, tail: title && !nameHoldsRole(face.name, title) ? `, ${title}` : '' }; // K10: the one helper
  }
  if (!keeps) return { name: faceNameOf(face, settlement), tail: '' };
  const honorific = keeperHonorificOf(face, settlement);
  return { name: honorific ? `${honorific} ${face.name}` : String(face?.name || ''), tail: '' };
}


/**
 * THE KEEPER'S FORM IN ITS FACE (NAMES PAIR 2; the caretaker's form stands before a name: the own title, as the chair
 * ruled): `seatKeeper.js :: keeperFormOf` with a dual-hat keeper's office through the office's door in `face`; a keeper
 * that holds no office keeps its honorific's caretaker form; '' where the seat is held.
 * @param {unknown} settlement @param {'pair' | 'own' | 'plain'} face @returns {string}
 */
export function keeperFormInFace(settlement, face) {
  const keeper = seatKeeperOf(settlement);
  if (!keeper) return '';
  if (!cardOfficeOf(keeper)) return keeperHonorificOf(keeper, settlement);
  return String(seatOfficeInFace(keeper, settlement, face, true) || '');
}

/**
 * THE SEAT ROW'S WORDS IN THEIR FACES (NAMES PAIR 3, N-135 point 5: ONE OFFICE HAS ONE WORD ON ONE PAGE): the options
 * `powerStrata.js :: rulingChainOf` takes from a caller outside the engine's core, which imports no door. The holder's
 * hats name the office as a card does, THE PAIR; the keeper of an empty seat stands before its name in the caretaker's
 * form of THE OWN TITLE, as the house row prints it (`connectionOf`).
 * @param {unknown} settlement @returns {{ officeOf: (card: unknown) => string, keeperForm: string }}
 */
export function seatRowFacesOf(settlement) {
  return {
    officeOf: (card) => String(seatOfficeInFace(card, settlement, OFFICE_FACES.PAIR) || ''),
    keeperForm: keeperFormInFace(settlement, OFFICE_FACES.OWN),
  };
}
