/**
 * data/basePowerNames.js: THE BASE POWERS' NAMES, IN ONE HOME (POWER LAW 5; the owner's order: the base powers get
 * simpler names). A town's birth writes the NEW name; a saved town keeps the name it was born with, and nothing stored is
 * rewritten. Every reader that took a meaning from an old name's WORDS reads the new name AS IT READS THE OLD NAME this
 * table pairs it with (`bornNameOf`), so a town born before reads exactly as it did. The road of `data/boughtHallNames.js`.
 *
 * The closed list, letter for letter. "Thieves' Guild" is a house; the POWER of the criminals is "Organized Crime" (the
 * owner's word of 2026-12-22), read by every reader as the power "Thieves' Guild" was. The house keeps its own name. The power
 * of the mages is "Arcane" (the owner's word of the same day: "Mages should just be Arcane"); its people stay mages.
 *
 * Two old names fold into "Military" and two into "Nobility". No birth holds both of a pair (the military twins exclude
 * each other by the sibling table, `data/factionLabelSiblings.js`; the noble name is one a size), so the new name is read
 * as ONE old name: the twin that presumes no guard, and the city's noble name. No reader of the old names tells the two
 * noble names apart by a rule the other lacks where both are named.
 *
 * A leaf of the data layer: its one import is the blocs' table, a leaf; pure, no randomness, no clock.
 * @enforced-by tests/data/basePowerNamesWords.test.js
 * @enforced-by tests/data/basePowerNames.test.js
 */

import { blocOldName } from './blocNames.js'; // the governments, ONE 13: a bloc's new name reads as its old name

/** The old name -> the name a birth writes now. */
export const BASE_POWER_RENAMES = Object.freeze({
  'Religious Authorities': 'Religion',
  'Merchant Guilds': 'Merchants',
  'Craft Guilds': 'Artisans',
  'Military/Guard': 'Military',
  'Military Party': 'Military',
  'Arcane Orders': 'Arcane',
  'Noble Houses': 'Nobility',
  'Noble Families': 'Nobility',
  'Landed Gentry': 'Gentry',
  'Manor Household': 'Manor',
  "Thieves' Guild": 'Organized Crime',
});

/** The new name -> the ONE old name its readers read it as. */
const BORN_NAME = Object.freeze({
  Religion: 'Religious Authorities',
  Merchants: 'Merchant Guilds',
  Artisans: 'Craft Guilds',
  Military: 'Military Party',
  Arcane: 'Arcane Orders',
  Nobility: 'Noble Families',
  Gentry: 'Landed Gentry',
  Manor: 'Manor Household',
  'Organized Crime': "Thieves' Guild",
});

/**
 * THE SIMPLER NAMES IN A SENTENCE (the chair's ruling of 2026-12-21): each new name's article and number, the one table
 * every door that names a base power in a sentence reads (`data/people/powerSentenceName.js`). A sentence says "the
 * Merchants", "the Military", but "Religion" with no article; a plural name takes a plural verb ("the Merchants gain"), a
 * singular one a singular verb ("Religion tells people", "the Military loses most"). The old names are not here: a town
 * stored before reads its old names exactly as it did. The three plain names of who holds a place that no other power
 * holds, or that an occupier holds, stand here too: they replace no old name, so they have no row in the two tables above.
 * @type {Readonly<Record<string, Readonly<{ article: boolean, plural: boolean }>>>}
 */
export const BASE_POWER_WORDS = Object.freeze({
  Religion: Object.freeze({ article: false, plural: false }),
  Merchants: Object.freeze({ article: true, plural: true }),
  Artisans: Object.freeze({ article: true, plural: true }),
  Military: Object.freeze({ article: true, plural: false }),
  Arcane: Object.freeze({ article: true, plural: false }),
  Nobility: Object.freeze({ article: true, plural: false }),
  Gentry: Object.freeze({ article: true, plural: false }),
  Manor: Object.freeze({ article: true, plural: false }),
  'Organized Crime': Object.freeze({ article: false, plural: false }),
  Elders: Object.freeze({ article: true, plural: true }),
  Officials: Object.freeze({ article: true, plural: true }),
  Occupiers: Object.freeze({ article: true, plural: true }),
});

/**
 * A new base name's article and number (the exact name, or the name after its own "the"); null for any other value.
 * @param {unknown} name @returns {Readonly<{ article: boolean, plural: boolean }> | null}
 */
export function basePowerWordsOf(name) {
  const raw = typeof name === 'string' ? name.trim().replace(/^the\s+/i, '') : '';
  return Object.hasOwn(BASE_POWER_WORDS, raw) ? BASE_POWER_WORDS[raw] : null;
}

/** The nine new names. */
export const BASE_POWER_NEW_NAMES = Object.freeze(Object.keys(BORN_NAME));

/**
 * The name a birth writes for an old base name; any other name as it is.
 * @param {string} name @returns {string}
 */
export function basePowerNameAtBirth(name) {
  return Object.hasOwn(BASE_POWER_RENAMES, name) ? BASE_POWER_RENAMES[/** @type {keyof typeof BASE_POWER_RENAMES} */ (name)] : name;
}

/**
 * THE READERS' DOOR: a new base name as the old name its readers know (exact name only, the whole name); every other
 * value, an old name among them, as it is; a bloc's new name as its old one (`blocNames.js`, the governments, ONE 13). A reader of a power's words reads `bornNameOf(name)` where it read `name`.
 * @template T @param {T} name @returns {T | string}
 */
export function bornNameOf(name) {
  return typeof name === 'string' && Object.hasOwn(BORN_NAME, name) ? BORN_NAME[/** @type {keyof typeof BORN_NAME} */ (name)] : blocOldName(name);
}

/**
 * Every old name a name stands for: for a new base name, itself and each old name that became it; for any other name, itself.
 * @param {string} name @returns {string[]}
 */
export function oldNamesOf(name) {
  const olds = Object.keys(BASE_POWER_RENAMES).filter((old) => BASE_POWER_RENAMES[/** @type {keyof typeof BASE_POWER_RENAMES} */ (old)] === name);
  if (olds.length) return [name, ...olds];
  const bloc = blocOldName(name);
  return bloc === name ? [name] : [name, bloc];
}

/**
 * Whether a name is the given old base name or the new name a birth writes for it.
 * @param {unknown} name @param {keyof typeof BASE_POWER_RENAMES} oldName @returns {boolean}
 */
export function isBasePower(name, oldName) {
  return name === oldName || (typeof name === 'string' && name === BASE_POWER_RENAMES[oldName]);
}
