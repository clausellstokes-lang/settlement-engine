/**
 * data/basePowerNames.js: THE BASE POWERS' NAMES, IN ONE HOME (POWER LAW 5; the owner's order: the base powers get
 * simpler names). A town's birth writes the NEW name; a saved town keeps the name it was born with, and nothing stored is
 * rewritten. Every reader that took a meaning from an old name's WORDS reads the new name AS IT READS THE OLD NAME this
 * table pairs it with (`bornNameOf`), so a town born before reads exactly as it did. The road of `data/boughtHallNames.js`.
 *
 * The closed list, letter for letter. "Thieves' Guild" keeps its name and is not here.
 *
 * Two old names fold into "Military" and two into "Nobility". No birth holds both of a pair (the military twins exclude
 * each other by the sibling table, `data/factionLabelSiblings.js`; the noble name is one a size), so the new name is read
 * as ONE old name: the twin that presumes no guard, and the city's noble name. No reader of the old names tells the two
 * noble names apart by a rule the other lacks where both are named.
 *
 * A leaf of the data layer: no import, pure, no randomness, no clock.
 * @enforced-by tests/data/basePowerNames.test.js
 */

/** The old name -> the name a birth writes now. */
export const BASE_POWER_RENAMES = Object.freeze({
  'Religious Authorities': 'Religion',
  'Merchant Guilds': 'Merchants',
  'Craft Guilds': 'Artisans',
  'Military/Guard': 'Military',
  'Military Party': 'Military',
  'Arcane Orders': 'Mages',
  'Noble Houses': 'Nobility',
  'Noble Families': 'Nobility',
  'Landed Gentry': 'Gentry',
  'Manor Household': 'Manor',
});

/** The new name -> the ONE old name its readers read it as. */
const BORN_NAME = Object.freeze({
  Religion: 'Religious Authorities',
  Merchants: 'Merchant Guilds',
  Artisans: 'Craft Guilds',
  Military: 'Military Party',
  Mages: 'Arcane Orders',
  Nobility: 'Noble Families',
  Gentry: 'Landed Gentry',
  Manor: 'Manor Household',
});

/** The eight new names. */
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
 * value, an old name among them, as it is. A reader of a power's words reads `bornNameOf(name)` where it read `name`.
 * @template T @param {T} name @returns {T | string}
 */
export function bornNameOf(name) {
  return typeof name === 'string' && Object.hasOwn(BORN_NAME, name) ? BORN_NAME[/** @type {keyof typeof BORN_NAME} */ (name)] : name;
}

/** The new name -> the old name a birth wrote in its place (the military name is the declared label; the noble name is one a size). */
const BIRTH_KEY = Object.freeze({ ...BORN_NAME, Military: 'Military/Guard' });

/**
 * THE BIRTH KEY, THE ONE DOOR OF EVERY DRAW, ID AND TITLE KEYED ON A POWER'S NAME: the old name a birth of this size
 * wrote where it writes the new name now, so the same seed deals the same people, ties, quarrels and titles under the
 * simpler names (the owner ordered simpler names, not other people). Every other value, an old name among them, as it is.
 * The printed name is never this: a page prints the power's own name.
 * @template T @param {T} name @param {unknown} [tier] the town's size, where the caller holds it @returns {T | string}
 */
export function birthKeyOf(name, tier) {
  if (typeof name !== 'string' || !Object.hasOwn(BIRTH_KEY, name)) return name;
  if (name === 'Nobility' && tier === 'metropolis') return 'Noble Houses';
  return BIRTH_KEY[/** @type {keyof typeof BIRTH_KEY} */ (name)];
}

/**
 * HOW A BASE POWER SITS IN A SENTENCE (the owner's order, ruled by the powers' chair): each is named as the roster lists
 * it, after "the" ("the Nobility", "the Merchants", "the Artisans", "the Mages", "the Gentry", "the Manor", "the
 * Military"), but for the names listed here, which take NO ARTICLE and a SINGULAR verb ("Religion wants", "the Merchants
 * and Religion vote together", "at odds with Religion"). The one table; `data/people/powerSentenceName.js` reads it.
 */
export const BASE_POWER_NO_ARTICLE = Object.freeze(['Religion']);

/** Whether a power's name takes no article in a sentence. @param {unknown} name @returns {boolean} */
export function takesNoArticle(name) {
  return typeof name === 'string' && BASE_POWER_NO_ARTICLE.includes(name.trim());
}

/**
 * A composed sentence with the article struck before each name that takes none ("the Religion" -> "Religion", "The
 * Religion" -> "Religion"), for a template whose own text writes the article before its slot. @param {unknown} text @returns {string}
 */
export function withoutBarredArticles(text) {
  let out = String(text ?? '');
  for (const name of BASE_POWER_NO_ARTICLE) out = out.replace(new RegExp(`\\b[Tt]he ${name}\\b`, 'g'), name);
  return out;
}

/**
 * Every old name a name stands for: for a new base name, itself and each old name that became it; for any other name, itself.
 * @param {string} name @returns {string[]}
 */
export function oldNamesOf(name) {
  const olds = Object.keys(BASE_POWER_RENAMES).filter((old) => BASE_POWER_RENAMES[/** @type {keyof typeof BASE_POWER_RENAMES} */ (old)] === name);
  return olds.length ? [name, ...olds] : [name];
}

/**
 * Whether a name is the given old base name or the new name a birth writes for it.
 * @param {unknown} name @param {keyof typeof BASE_POWER_RENAMES} oldName @returns {boolean}
 */
export function isBasePower(name, oldName) {
  return name === oldName || (typeof name === 'string' && name === BASE_POWER_RENAMES[oldName]);
}
