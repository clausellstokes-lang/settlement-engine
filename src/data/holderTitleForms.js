/**
 * data/holderTitleForms.js — TAIL-TITLES K-C (RECORD-MEASURE-2 k): THE FORM OF A FACE'S WORD BY ITS HOLDER'S DRAWN SEX.
 * A face whose word names a sex ("the ferryman", "the abbot", "the foundling-mother") takes, for a holder of the other
 * sex, the form below (and a face whose word is one faith's or one nation's, CULTURE-TRUE 127, takes the plain word for
 * every holder): the plain neutral word a reader would not notice where one exists, a pair only where both words
 * are ordinary ("the lord" / "the lady"). A face not listed, and a holder of the face's own sex, keep the face as it is.
 * An office's title (officeTitles.js: Lord Marshal, Lord Mayor …) is the office's, never listed here.
 * Read once, at the mints (people/representatives.js, people/castPowers.js), after every draw the face keys: the card's
 * `title` AND `role` take the form (M-1b: a representative's role IS its institution's title, one word); the card's
 * `institution.title` keeps the registry face, which the honorific, hook and goal tables and the structural ladder key
 * (`faceOfRole`). Pure data, no draw.
 */

import { OFFICE_HOLDER_FORMS, officeKeyOf } from './officeHolderForms.js'; // CULTURE-TRUE 127 (127-25): the office's holder form, one table (a zero-import leaf)

/** CULTURE-TRUE 127's six faces and their forms (one source: `CULTURE_TRUE_127_FACES` is its keys). @type {Readonly<Record<string, Readonly<{ female?: string, male?: string, any?: string }>>>} */
const CULTURE_TRUE_127_FORMS = Object.freeze({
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

/** face → { female?: string, male?: string, any?: string } the holder's form (`any`: a holder of either sex). @type {Readonly<Record<string, Readonly<{ female?: string, male?: string, any?: string }>>>} */
export const HOLDER_TITLE_FORMS = Object.freeze({
  // a man's word, for a woman: the neutral word
  'the ferryman': Object.freeze({ female: 'the ferry keeper' }),
  'the boat-headman': Object.freeze({ female: 'the boat-master' }),
  'the headman': Object.freeze({ female: 'the chief' }),
  'the camp foreman': Object.freeze({ female: 'the camp overseer' }),
  'the front man': Object.freeze({ female: 'the nominal owner' }),
  "the newcomers' spokesman": Object.freeze({ female: "the newcomers' speaker" }),
  // a pair, both words ordinary
  'the lord': Object.freeze({ female: 'the lady' }),
  'the abbot': Object.freeze({ female: 'the abbess' }),
  'the senior abbot': Object.freeze({ female: 'the senior abbess' }),
  'the high priest': Object.freeze({ female: 'the high priestess' }),
  // a woman's word, for a man: the neutral word
  'the foundling-mother': Object.freeze({ male: 'the foundling-keeper' }),
  'the alewife': Object.freeze({ male: 'the brewster' }),
  'the madam': Object.freeze({ male: 'the keeper of the house' }),
  'the district madam': Object.freeze({ male: 'the keeper of the houses' }),
  ...CULTURE_TRUE_127_FORMS, // CULTURE-TRUE 127 (Q-F): the six faces' forms, for every holder (declared above the table)
});

/** The title a holder of `gender` bears for the face `title`. @param {unknown} title @param {unknown} gender @returns {any} */
export function titleForHolder(title, gender) {
  if (typeof title !== 'string') return title;
  const forms = Object.hasOwn(HOLDER_TITLE_FORMS, title) ? HOLDER_TITLE_FORMS[title] : null;
  const form = forms && (gender === 'female' ? forms.female ?? forms.any : gender === 'male' ? forms.male ?? forms.any : undefined);
  return form || title;
}

/**
 * The word a role-keyed reader keys on: the card's FACE (`institution.title`) where its role is that face's holder
 * form, else the role as it stands (an office's title on a dual-hat leader, a pool's role). The readers' key is
 * unmoved by the holder's form. @param {unknown} card @returns {any}
 */
export function faceOfRole(card) {
  const c = /** @type {Record<string, any> | null} */ (card && typeof card === 'object' ? card : null);
  const role = c?.role;
  const face = c?.institution?.title;
  if (typeof face !== 'string' || typeof role !== 'string' || role === face) return role;
  const forms = Object.hasOwn(HOLDER_TITLE_FORMS, face) ? HOLDER_TITLE_FORMS[face] : null;
  return forms && (forms.female === role || forms.male === role || forms.any === role) ? face : role;
}

/**
 * CULTURE-TRUE 127 (U3 (i), the thirteenth chair's 127-3 of 2026-11-30): `faceOfRole`'s twin for the card's `title`, which
 * carries the same holder's form (the mints write both). The word a title-keyed reader keys on: the FACE where the title is
 * that face's holder form, else the title as it stands. @param {unknown} card @returns {any}
 */
export function faceOfTitle(card) {
  const c = /** @type {Record<string, any> | null} */ (card && typeof card === 'object' ? card : null);
  const title = c?.title;
  const face = c?.institution?.title;
  if (typeof face !== 'string' || typeof title !== 'string' || title === face) return title;
  const forms = Object.hasOwn(HOLDER_TITLE_FORMS, face) ? HOLDER_TITLE_FORMS[face] : null;
  return forms && (forms.female === title || forms.male === title || forms.any === title) ? face : title;
}

/** CULTURE-TRUE 127's six faces (Q-F): the faces whose holder's form 127 writes for every holder. */
export const CULTURE_TRUE_127_FACES = Object.freeze(Object.keys(CULTURE_TRUE_127_FORMS));

/**
 * CULTURE-TRUE 127 (U3 (i)): the face key for 127's six faces ONLY, else the role as it stands. For a matcher where
 * `faceOfRole` would also move an answer today's older forms give (data/stressInstitutionEffects.js :: crisisHolderAdmits:
 * a woman headman's role "the chief" is no head word today, her face "the headman" is one; whether she SHOULD count as the
 * town's head is a generation question, named by the chair's 127-3, not built). @param {unknown} card @returns {any}
 */
export function cultureTrueFaceOfRole(card) {
  const face = faceOfRole(card);
  // 127-31 (READER 127's FINAL 3, F1): an office minted in its holder's form ("Elder Priestess", 127-25) reads as its OFFICE KEY
  // here, the one door every 127 matcher reads, before any holder test (the crisis head, the rare masters): "Elder Priestess"
  // misses no rule "Elder Priest" met
  return CULTURE_TRUE_127_FACES.includes(face) ? face : officeKeyOf(/** @type {Record<string, any> | null} */ (card && typeof card === 'object' ? card : null)?.role);
}

/**
 * THE HONORIFIC'S SEX (127-14, the chair's rule (c), 2026-11-30): for every face this table holds forms for, the sex an
 * honorific pair is read by comes from the STORED TITLE alone (the holder's form of the face: "the senior priestess", "the priestess"), never the card's
 * `gender`, which the players' card does not carry (`publicSafe.js :: toPublicSafe`): so both pages print one honorific.
 * A title that is no woman's form (a man's, or a town saved before its face had one) reads as the pair's first half, on
 * both pages (a face's own word where the table holds one sex's form reads as the other sex). Every face the table does not
 * hold reads `card.gender` as before (the gendered pools whose title holds no sex are a named,
 * shrink-only list in arm B, for a later point). @param {unknown} card @returns {unknown} 'female', 'male', null, or the card's gender
 */
export function honorificSexOf(card) {
  const c = /** @type {Record<string, any> | null} */ (card && typeof card === 'object' ? card : null);
  const face = c?.institution?.title;
  if (typeof face !== 'string' || !Object.hasOwn(HOLDER_TITLE_FORMS, face)) return c?.gender;
  const forms = HOLDER_TITLE_FORMS[face]; const t = c?.title;
  if (forms.female && t === forms.female) return 'female';
  if (forms.male && t === forms.male) return 'male';
  // the face's own word where the table holds ONE sex's form: the other sex ("the abbot" is a man's, "the alewife" a woman's)
  if (t === face && !forms.any) return forms.female && !forms.male ? 'male' : forms.male && !forms.female ? 'female' : null;
  return null;
}

/** CULTURE-TRUE 127 (127-17 (7)): `faceOfTitle`'s twin for 127's faces ONLY, else the title as it stands (an older holder form
 *  keeps the answer it gives today). @param {unknown} card @returns {any} */
export function cultureTrueFaceOfTitle(card) {
  const face = faceOfTitle(card);
  return CULTURE_TRUE_127_FACES.includes(face) ? face : /** @type {Record<string, any> | null} */ (card && typeof card === 'object' ? card : null)?.title;
}

/** 127's printed form (lower-cased) -> its face. @type {ReadonlyMap<string, string>} */
const FORM_TO_FACE = new Map([...Object.entries(CULTURE_TRUE_127_FORMS).flatMap(([face, f]) => Object.values(f).filter((x) => x !== face).map((form) => /** @type {[string, string]} */ ([form, face]))),
  // 127-25: an office minted in its holder's form reads as its office ("Elder Priestess" -> "Elder Priest"), one table (officeTitles.js)
  ...Object.entries(OFFICE_HOLDER_FORMS).flatMap(([office, f]) => Object.values(f).map((form) => /** @type {[string, string]} */ ([form.toLowerCase(), office])))]);
const FORM_RE = new RegExp(`\\b(${[...FORM_TO_FACE.keys()].sort((a, b) => b.length - a.length).map((f) => f.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&')).join('|')})\\b`, 'gi');

/**
 * THE TITLE DOOR (127-17 (3), (4), (7) and 127-18, 2026-11-30): a RULE that reads a person's role or title by its printed
 * words (an archetype, a slot, a tier, a class) reads it through here: each of 127's printed forms in the text ("the senior
 * priestess", "the overseer", "the priestess") reads as its FACE ("the dean", "the reeve", "the priest"), so a rule answers
 * for 127's forms exactly as it answered for the faces before them; every other word, an older holder form included, is
 * returned UNCHANGED. Only for rules: a print never reads this. @param {unknown} text @returns {string}
 */
export function titleWordKey(text) {
  return String(text ?? '').replace(FORM_RE, (m) => FORM_TO_FACE.get(m.toLowerCase()) ?? m);
}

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
  const female = typeof face === 'string' && CULTURE_TRUE_127_FACES.includes(face) ? CULTURE_TRUE_127_FORMS[face].female : undefined;
  return female && c?.title === female ? OFFICE_HOLDER_FORMS[office]?.female ?? office : office;
}
