/**
 * domain/people/seatKeeperDisplay.js — the card's honorific row and the seat's house's Connection row as the page prints
 * them (COHERENCE-POWERS-3, F7). The display half of seatKeeper.js: it reads the card's place guard (cardDoor.js), which
 * the engine core never imports.
 */
import { caretakerFormOf, cardOfficeOf } from './cardPowers.js';
import { nameHoldsRole } from './nameHoldsRole.js'; // point 124c K10: a name that already holds its role
import { cardHonorificOf, faceNameOf } from './cardDoor.js';
import { seatedKeeperForm, governmentOf, keeperHonorificOf, seatKeeperOf } from './seatKeeper.js';
import { rulerNameBeside, rulerTitleOn, seatTitleOnCard } from '../seat/rulerTitleShown.js';
import { OFFICE_WORDS } from '../../data/officeTitles.js';
import { officeAsHeld } from '../../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-33): the one print door

/** @typedef {import('../rulingPower.js').RulingPowerSettlement} RulingPowerSettlement */
/** @typedef {import('./seatKeeper.js').KeeperCard} KeeperCard */

/**
 * A house's own words as a title is written, as every other honorific's are ("Village Elder", "Boat-Headman", "Master of the
 * Hunt"): each word and each part of a hyphened word opens on a capital, the small joining words but the first left small.
 * @param {string} words @returns {string}
 */
const titleInCapitals = (words) => words.replace(/[^\s-]+/g, (word, at) => (at > 0 && /^(of|the|and|to|in|for)$/.test(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)));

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
  // words ("Boat-Headman"), never a second office beside the one held
  if (honorific && cardOfficeOf(card) && OFFICE_WORDS.includes(honorific)) {
    const title = String(/** @type {KeeperCard | null} */ (card)?.title || '').replace(/^(the|a|an)\s+/i, '').trim();
    if (title) return titleInCapitals(title);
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
  const ruler = rulerTitleOn(settlement, face); // R90: the ruler by the title alone; the trade is their own entry's to say
  if (ruler) return { name: `${ruler} ${rulerNameBeside(settlement, String(face.name))}`, tail: '' };
  if (seatFaced || cardOfficeOf(face)) {
    const office = officeAsHeld(face, cardOfficeOf(face)); // CULTURE-TRUE 127 (127-33): the office as its holder holds it (print)
    // GOVERNMENT ONE 7: where the record names its seat the title is the seat's; a body gives none, so its first stands by their own words
    const seat = !!(/** @type {{ powerStructure?: { seat?: unknown } } | null | undefined} */ (settlement)?.powerStructure?.seat);
    const shown = !seat ? (keeps ? caretakerFormOf(office, governmentOf(settlement)) : office) : (keeps ? seatedKeeperForm(settlement) || (office ? caretakerFormOf(office, governmentOf(settlement)) : '') : seatTitleOnCard(settlement, face) || office) || '';
    if (seat && !shown) return { name: keeps ? String(face?.name || '') : faceNameOf(face, settlement), tail: '' };
    const title = String(face?.title || '');
    return { name: `${shown} ${rulerNameBeside(settlement, String(face.name))}`, tail: title && !nameHoldsRole(face.name, title) ? `, ${title}` : '' }; // K10: the one helper
  }
  if (!keeps) return { name: faceNameOf(face, settlement), tail: '' };
  const honorific = keeperHonorificOf(face, settlement);
  return { name: honorific ? `${honorific} ${face.name}` : String(face?.name || ''), tail: '' };
}

