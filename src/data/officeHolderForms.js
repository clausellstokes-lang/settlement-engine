/**
 * data/officeHolderForms.js — CULTURE-TRUE 127 (the fourteenth chair's 127-25 / 127-27 of 2026-12-01): the office's holder form
 * and its key, a zero-import leaf so first paint (people/cardPowers.js :: cardHatsOf) reads the key without the office table
 * (officeTitles.js re-exports both as its own); since 127-31 (F4) also 127's title forms (`CULTURE_TRUE_127_FORMS`, holderTitleForms.js
 * imports it: one source), the mint (`officeForHolder`) and the hand-over (`roleHandedTo`), which first paint's transfers read.
 */

/**
 * THE OFFICE IN ITS HOLDER'S FORM (CULTURE-TRUE 127, the fourteenth chair's ruling 127-25 of 2026-12-01, under 127-15's signed
 * words table): an office whose word the 127 mint gives a woman's form. It is MINTED AT BIRTH into her stored office word (the
 * card's `role`, which her tie rows copy), like her title, from her STORED title (`holderTitleForms.js :: officeForHolder`); every
 * reader prints the stored word and derives nothing at print; the SEAT keeps the office's base name (a later holder may be a man).
 * A RULE that asks an office reads `officeKeyOf` (the form reads as its office). The owner's to veto (OWNER-VETO-127.md 5b3).
 * @type {Readonly<Record<string, Readonly<{ female: string }>>>}
 */
export const OFFICE_HOLDER_FORMS = Object.freeze({ 'Elder Priest': Object.freeze({ female: 'Elder Priestess' }) });
/** @type {ReadonlyMap<string, string>} a holder's form of an office -> the office */
const OFFICE_OF_FORM = new Map(Object.entries(OFFICE_HOLDER_FORMS).flatMap(([office, f]) => Object.values(f).map((form) => /** @type {[string, string]} */ ([form, office]))));
/** THE OFFICE'S KEY: a stored holder's form reads as its office ("Elder Priestess" -> "Elder Priest"), any other word as it
 *  stands. For rules only; a print reads the stored word. @param {unknown} office @returns {any} */
export function officeKeyOf(office) {
  return typeof office === 'string' ? OFFICE_OF_FORM.get(office) ?? office : office;
}

/** CULTURE-TRUE 127's six faces and their forms (one source: `CULTURE_TRUE_127_FACES` is its keys). @type {Readonly<Record<string, Readonly<{ female?: string, male?: string, any?: string }>>>} */
export const CULTURE_TRUE_127_FORMS = Object.freeze({
  // CULTURE-TRUE 127 (Q-F, the thirteenth chair's 127-2 of 2026-11-30, on the owner's "setting agnostic"): a face whose own word
  // belongs to one faith (the dean, the bishop, the hospitaller) or one nation (the reeve's three) takes, for EVERY holder,
  // the plain word for the office; `card.institution.title` keeps the registry face, so no key, matcher or table moves.
  // Every card of these faces is born with a gender (C 900 + V 900: 1,620 cards, none without); `any` is a holder of either sex.
  'the dean': Object.freeze({ male: 'the senior priest', female: 'the senior priestess' }),
  'the bishop': Object.freeze({ male: 'the chief priest', female: 'the chief priestess' }),
  'the hospitaller': Object.freeze({ any: 'the keeper of the sick' }),
  'the reeve': Object.freeze({ any: 'the overseer' }),
  'the granary reeve': Object.freeze({ any: 'the granary keeper' }),
  'the peat-reeve': Object.freeze({ any: 'the peat-master' }),
  // 127-14 / 127-15 (the chair's signed words table, 2026-11-30): the priest's and the elder priest's honorifics are a pair
  // (Priest / Priestess, Elder Priest / Elder Priestess), so a woman's sex is minted into her stored title, and both pages
  // (the players' card keeps no gender) print the honorific the title gives
  'the priest': Object.freeze({ female: 'the priestess' }),
  'the elder priest': Object.freeze({ female: 'the elder priestess' }),
});

/**
 * THE OFFICE MINTED IN ITS HOLDER'S FORM (CULTURE-TRUE 127, the fourteenth chair's 127-25 of 2026-12-01, replacing 127-21's
 * print-time `officeFormOf`, which read the sex through the honorific's fallback to a person's `gender`): AT BIRTH, the office a
 * dual-hat leader is given (`officeTitles.js`) takes its woman's form (`OFFICE_HOLDER_FORMS`) where her STORED title is a 127
 * face's woman's form ("the priestess", "the senior priestess", "the elder priestess": "Elder Priest" -> "Elder Priestess").
 * Read once, at the mint (people/castPowers.js); never `gender`; every reader prints the stored word.
 * @param {string} office @param {unknown} card @returns {string}
 */
export function officeForHolder(office, card) {
  const c = /** @type {Record<string, any> | null} */ (card && typeof card === 'object' ? card : null);
  const face = c?.institution?.title;
  const female = typeof face === 'string' && Object.hasOwn(CULTURE_TRUE_127_FORMS, face) ? CULTURE_TRUE_127_FORMS[face].female : undefined;
  return female && c?.title === female ? OFFICE_HOLDER_FORMS[office]?.female ?? office : office;
}

/** a 127 title form -> its face ("the priestess" -> "the priest") @type {ReadonlyMap<string, string>} */
const FORM_FACE = new Map(Object.entries(CULTURE_TRUE_127_FORMS).flatMap(([face, f]) => Object.values(f).filter((x) => x !== face).map((form) => /** @type {[string, string]} */ ([form, face]))));
/**
 * THE WORD A ROLE HANDS ON (CULTURE-TRUE 127, the fourteenth chair's 127-31 F4, READER 127's FINAL 3: a kept transfer wrote "Elder
 * Priestess" to a man): where a `role` passes from one holder to another (a kept seat's heir, a pulse successor, the DM's
 * successor prompt), it is written from its KEY (an office minted in a holder's form reads as its office; a 127 title form as its
 * face), in the RECEIVER's form by the receiver's own stored title (`officeForHolder`). Never `gender`.
 * @param {unknown} role the giver's stored role @param {unknown} receiver the card that takes it (null: a fresh card with no title)
 * @returns {any}
 */
export function roleHandedTo(role, receiver) {
  if (typeof role !== 'string') return role;
  return officeForHolder(FORM_FACE.get(role) ?? officeKeyOf(role), receiver);
}
