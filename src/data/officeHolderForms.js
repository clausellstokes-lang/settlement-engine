/**
 * data/officeHolderForms.js — CULTURE-TRUE 127 (the fourteenth chair's ruling 127-33 of 2026-12-01): THE OFFICE AS ITS HOLDER
 * HOLDS IT, AT PRINT. A zero-import leaf, so first paint carries the door and its small map without the forms tables.
 *
 * STORED, every person's `role` (and the tie rows' `npc1Role` / `npc2Role`, which copy it) is the office's BASE word ("Elder
 * Priest"), exactly as the line writes it: every rule that reads a role reads what it read before 127 (the mint into `role`,
 * 127-25 to 127-32, is dropped: a kept person's reroll slot read the printed word).
 * PRINTED, every printer of a person's office or role asks `officeAsHeld`: the office in its holder's form where her STORED
 * TITLE is a minted woman's title (127-15's words: "the priestess" beside "Elder Priest" prints "Elder Priestess"); a role that
 * is her house's face word (127-35: 127's faces keep it in `role`, as the line does) prints as her stored title; else the role
 * as stored. Never the card's drawn sex: a saved town's "the priest" holds no sex and prints the base office beside it.
 * The owner's to veto (docs/chair/2026-11-30/culture-titles/OWNER-VETO-127.md 5b3).
 */

/**
 * The office's form for a woman holder (127-15's signed words). @type {Readonly<Record<string, Readonly<{ female: string }>>>}
 */
export const OFFICE_HOLDER_FORMS = Object.freeze({ 'Elder Priest': Object.freeze({ female: 'Elder Priestess' }) });

/**
 * THE MINTED WOMEN'S TITLES (the woman's forms of `holderTitleForms.js :: CULTURE_TRUE_127_FORMS`: 127-15's words and Q-F's), as
 * KEYS: a lookup of her stored title, never a printed line. Held equal to that table's woman's forms by
 * tests/domain/titleKeyDoor127.test.js (the table is not in first paint; this door is). @type {Readonly<Record<string, true>>}
 */
export const WOMAN_TITLES = Object.freeze({ 'the senior priestess': true, 'the chief priestess': true, 'the priestess': true, 'the elder priestess': true });

/**
 * 127'S FACES (127-35): the faces whose holder's form 127 mints into the TITLE alone; their `role` keeps the face word, as on the
 * line. As KEYS (a lookup, never a printed line); held equal to `holderTitleForms.js :: CULTURE_TRUE_127_FACES` by
 * tests/domain/titleKeyDoor127.test.js (that table is not in first paint; this leaf is). @type {Readonly<Record<string, true>>}
 */
export const FACES_127 = Object.freeze({ 'the dean': true, 'the bishop': true, 'the hospitaller': true, 'the reeve': true, 'the granary reeve': true, 'the peat-reeve': true, 'the priest': true, 'the elder priest': true });

/**
 * THE WORDS A PERSON'S ROLE ANSWERS A SEARCH BY (127-35 (5)): as printed (the door) and as stored, so a DM who types "Elder
 * Priestess" or "Elder Priest", "the senior priestess" or "the dean", finds her. Both searches read it (the people list's box,
 * dossierSearch.js). @param {unknown} card @returns {string[]}
 */
export function roleSearchWordsOf(card) {
  const c = /** @type {Record<string, any> | null} */ (card && typeof card === 'object' ? card : null);
  return [...new Set([officeAsHeld(c), c?.role].filter((w) => typeof w === 'string' && w !== ''))];
}

/**
 * THE ONE PRINT DOOR of a person's office or role (127-33): `role` (the card's own, or a copy of it such as a tie row's
 * `npc1Role`) as `card` holds it: the office's woman's form where her STORED title is a minted woman's title, else `role` as it
 * stands. A pure function of the card's STORED words; never a rule's input.
 * @param {unknown} card the person @param {unknown} [role] the role to print (default: the card's own `role`) @returns {any}
 */
export function officeAsHeld(card, role) {
  const c = /** @type {Record<string, any> | null} */ (card && typeof card === 'object' ? card : null);
  const word = role === undefined ? c?.role : role;
  if (typeof word !== 'string' || typeof c?.title !== 'string') return word;
  // the OFFICE: its woman's form where her stored title is a minted woman's title
  if (Object.hasOwn(OFFICE_HOLDER_FORMS, word)) return Object.hasOwn(WOMAN_TITLES, c.title) ? OFFICE_HOLDER_FORMS[word].female : word;
  // the TITLE-ROLE (127-35): a role that is one of 127's faces and her house's face word (stored as on the line) prints as her
  // stored title where the title differs (the holder's form 127 mints into the title alone: "the dean" -> "the senior priestess")
  return Object.hasOwn(FACES_127, word) && word === c.institution?.title && c.title !== word ? c.title : word;
}
