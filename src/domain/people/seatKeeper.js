/**
 * domain/people/seatKeeper.js — WHO KEEPS AN EMPTY SEAT, AS THE PAGE PRINTS IT (COHERENCE-POWERS-3, F7; REVIEW-POWERS
 * F7; the chair's ruling of 2026-11-12, the owner's to veto). Where a succession leaves the seat empty (the governing
 * power's `vacant` modifier, stressFactions.js), the first of the governing power is its CARETAKER: the card, the seat's
 * house's Connection row and the Power tab's seat row print the caretaker's form of the office
 * (cardPowers.js :: caretakerFormOf), so the three agree that no one holds the office. Read at print time: no key is
 * written, and a seat filled in play prints the office again. ENGINE-SAFE: the seat row (powerStrata.js, engine core) reads
 * it, so the keeper's honorific reads the record's own culture and nothing lazily loaded (the card's place guard,
 * cardDoor.js, is the display module's: seatKeeperDisplay.js).
 */
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { caretakerFormOf, cardOfficeOf } from './cardPowers.js';
import { honorificOfTitle, savedFaceHonorific } from '../../data/faceHonorifics.js';
import { storedFormOf } from '../facts/powerKind.js';
import { HOUSEHOLD_FORM } from '../seat/formPatterns.js';
import { seatVacantOf } from '../seat/governmentRecord.js';
import { seatOfficeOf } from '../seat/seatOffice.js';

/** @typedef {import('../rulingPower.js').RulingPowerSettlement} RulingPowerSettlement */
/** The record as the seat's readers read it. @typedef {RulingPowerSettlement & { npcs?: unknown, culturalIdentity?: { key?: string | null } | null }} KeeperSettlement */
/**
 * A card as the seat's readers read it (the fields they touch).
 * @typedef {{ id?: string, name?: string, title?: string, gender?: string, institution?: { key?: string, title?: string } | null,
 *   memberships?: ReadonlyArray<{ power?: string, rank?: number } | null | undefined> }} KeeperCard
 */

/**
 * Does the governing power's seat stand empty (its `vacant` modifier)?
 * @param {unknown} settlement @returns {boolean}
 */
export function isSeatVacant(settlement) {
  const governing = governingFactionOf(/** @type {RulingPowerSettlement | null} */ (settlement));
  return !!governing && (seatVacantOf(/** @type {any} */ (settlement)) || (Array.isArray(governing.modifiers) && governing.modifiers.includes('vacant'))); // the seat's own word first (GOVERNMENT ONE 7)
}

/**
 * DOES NOBODY GOVERN HERE? The one question of a line that says so: the seat stands empty, and no government of the crisis stands in for it.
 * A regency answers no: its regent governs, though the seat is empty. @param {unknown} settlement @returns {boolean}
 */
export const nobodyGoverns = (settlement) => isSeatVacant(settlement) && !/** @type {{ powerStructure?: { seat?: { crisis?: { government?: unknown } | null } | null } | null } | null} */ (settlement)?.powerStructure?.seat?.crisis?.government;

/**
 * The card that keeps the empty seat: the governing power's first; null where the seat is held or none stands.
 * @param {unknown} settlement @returns {KeeperCard | null}
 */
export function seatKeeperOf(settlement) {
  if (!isSeatVacant(settlement)) return null;
  const s = /** @type {KeeperSettlement | null} */ (settlement);
  const power = nameOf(governingFactionOf(s));
  const cards = /** @type {ReadonlyArray<KeeperCard | null | undefined>} */ (Array.isArray(s?.npcs) ? s.npcs : []);
  return cards.find((card) => !!card && Array.isArray(card.memberships) && card.memberships.some((m) => m?.power === power && m?.rank === 1)) || null;
}

/** @param {unknown} settlement @returns {string | null} */
export function governmentOf(settlement) {
  const office = seatOfficeOf(/** @type {any} */ (settlement)?.powerStructure); // a record that names its seat: the government's name, never the power's
  if (office) return office.government || null;
  const g = governingFactionOf(/** @type {RulingPowerSettlement | null} */ (settlement));
  // R2 (the chair's ruling of 20:35 UTC on 2026-11-29: kind.form's `household`): the caretaker's word reads the seat's form, and a
  // renamed seat answers by its stored verdict (the form the caretaker reads, or none), never by its new name
  const stored = storedFormOf(g);
  if (stored) return stored.household === true ? HOUSEHOLD_FORM : null;
  return nameOf(g) || null;
}

/**
 * The keeper's honorific in the caretaker's form, as all three places print it: a face whose office is its own (one
 * hat: a monarch, a steward, the eldest) takes its title's honorific (data/faceHonorifics.js, read with the record's
 * own culture) in the caretaker's form; '' for a card that is not the keeper or wears the dual hat (its office is in
 * its power line).
 * @param {unknown} card @param {unknown} settlement @returns {string}
 */
export function keeperHonorificOf(card, settlement) {
  const keeper = seatKeeperOf(settlement);
  const c = /** @type {KeeperCard} */ (card || {});
  if (!keeper || keeper.id !== c.id || cardOfficeOf(card)) return '';
  const inst = c.institution && typeof c.institution === 'object' ? c.institution : null;
  if (!inst?.title) return '';
  const seated = seatedKeeperForm(settlement);
  if (seated) return seated;
  const culture = /** @type {KeeperSettlement | null} */ (settlement)?.culturalIdentity?.key ?? null;
  const seed = `${String(c.id || c.name || '')}::${String(inst.key || '')}`;
  const honorific = savedFaceHonorific(inst.title, c.title, seed) ?? honorificOfTitle(inst.title, honorificSexOf(c), seed, { culture }); // 127-14: the sex from the stored title; 127-17 (6): a saved town's old title, its old honorific
  return caretakerFormOf(honorific, governmentOf(settlement));
}

/**
 * The keeper's form by the seat itself, where the record names one with a title: a crown is kept by a regent, any other title by one
 * who acts in it; '' where the seat gives no title. @param {unknown} settlement @returns {string}
 */
export function seatedKeeperForm(settlement) {
  const office = seatOfficeOf(/** @type {any} */ (settlement)?.powerStructure);
  if (!office?.title) return '';
  return office.crown ? 'Regent' : caretakerFormOf(office.title, office.government);
}

/**
 * THE KEEPER'S WORDS (COHERENCE-POWERS-5, N7; REVIEW-POWERS-2 at e86d069be): the caretaker's form the seat row prints
 * before the keeper's name — "Acting Burgomaster" for a dual-hat keeper (its office in the caretaker's form), else its
 * title's honorific in that form ("Regent", "Acting Steward") — so the DM block's label and the seat row agree; '' where
 * the seat is held or the keeper has neither.
 * @param {unknown} settlement @returns {string}
 */
export function keeperFormOf(settlement) {
  const keeper = seatKeeperOf(settlement);
  if (!keeper) return '';
  const seated = seatedKeeperForm(settlement);
  if (seated) return seated;
  const office = officeAsHeld(keeper, cardOfficeOf(keeper)); // CULTURE-TRUE 127 (127-33): the office as its holder holds it (print)
  return office ? caretakerFormOf(office, governmentOf(settlement)) : keeperHonorificOf(keeper, settlement);
}

/**
 * The seat row's keeper sentence: "Acting Burgomaster Tserenpuntsag Barlas keeps the seat meanwhile." / "Regent Biljana Nikolić keeps the seat meanwhile."; '' where the seat is held or no one keeps it.
 * @param {unknown} settlement @returns {string}
 */
export function seatKeeperLineOf(settlement) {
  const keeper = seatKeeperOf(settlement);
  if (!keeper) return '';
  const form = keeperFormOf(settlement);
  return `${form ? `${form} ` : ''}${keeper.name} keeps the seat meanwhile.`;
}

/**
 * THE KEEPER, STYLED, IN ONE CALL (COHERENCE-POWERS-8, for the chair's ruling of 2026-11-13: one home for how an empty
 * seat's keeper is styled; the Tonight sheet and the conflict card read it): "Acting Burgomaster Tserenpuntsag Barlas",
 * "Regent Biljana Nikolić" — the caretaker's form the seat row prints (keeperFormOf), then the name; the bare name where
 * the keeper has no form; '' where the seat is held or no one keeps it.
 * @param {unknown} settlement @returns {string}
 */
export function seatKeeperStyledNameOf(settlement) {
  const keeper = seatKeeperOf(settlement);
  if (!keeper) return '';
  const form = keeperFormOf(settlement);
  return form ? `${form} ${String(keeper.name || '')}` : String(keeper.name || '');
}

import { honorificSexOf } from '../../data/holderTitleForms.js'; // CULTURE-TRUE 127 (127-14)
import { officeAsHeld } from '../../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-33): the one print door
