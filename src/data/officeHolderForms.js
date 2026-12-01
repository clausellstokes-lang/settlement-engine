/**
 * data/officeHolderForms.js — CULTURE-TRUE 127 (the fourteenth chair's 127-25 / 127-27 of 2026-12-01): the office's holder form
 * and its key, a zero-import leaf so first paint (people/cardPowers.js :: cardHatsOf) reads the key without the office table
 * (officeTitles.js re-exports both as its own).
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

/**
 * THE WORD A ROLE HANDS ON (CULTURE-TRUE 127, the fourteenth chair's 127-31 F4 and 127-32, READER 127's FINAL 3: a kept transfer
 * wrote "Elder Priestess" to a man): where a `role` passes from one holder to another (a kept seat's heir, a pulse successor, the
 * DM's successor prompt), it is written as the office's bare KEY ("Elder Priestess" -> "Elder Priest"), never the giver's form and
 * never by `gender`; no forms table rides in first paint (127-32). A woman receiver then prints the base office beside her own title:
 * NAMED in the limits (a hand-over in the pulse; the line's own reading for every woman holder).
 * @param {unknown} role the giver's stored role @returns {any}
 */
export function roleHandedTo(role) {
  return officeKeyOf(role);
}

