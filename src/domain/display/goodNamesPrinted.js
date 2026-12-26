/**
 * domain/display/goodNamesPrinted.js: THE PRINTED NAME OF A GOOD (SPELLING 5, step (1); group (E) of the one spelling,
 * the chair's ruling of 09:59 UTC on 2026-12-20, AA-13 point 10 (a), and the ruling A of the seating of SPELLING 5; the
 * owner's word of 2026-12-19, "Do British spelling everywhere", the -ize ending kept).
 *
 * A PRINT STEP: a stored name of a trade good, a resource's good or a chain's output comes back as the word a person
 * reads; every other value comes back as given. It is called AT THE PRINT SITES ONLY, never inside a seam: a key, a
 * toggle, a match and every comparison keep the stored name (rule (b), rule (d)). "Divine favor" is not in the table (it
 * is never printed). A maker's own typed words (a custom chain's name, a custom good) are never re-spelt: the table
 * holds the catalogue's stored names alone.
 *
 * Pure: no import, no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/goodNamesPrinted.test.js
 */

/** A stored name (its key, letter for letter) to the name printed in its place. */
/** @type {Readonly<Record<string, string>>} */
export const GOOD_NAMES_PRINTED = Object.freeze({
  'Advanced weapons and armor': 'Advanced weapons and armour',
  'advanced weapons and armor': 'advanced weapons and armour',
  'Fine metalwork and jewelry': 'Fine metalwork and jewellery',
  'Draft horses': 'Draught horses',
  'Draft animals': 'Draught animals',
  'Draft camels': 'Draught camels',
  Sulfur: 'Sulphur',
  'Sulfur and alum': 'Sulphur and alum',
  'Sulfur and brimstone': 'Sulphur and brimstone',
  'woolen cloth': 'woollen cloth',
  // The goods a land's own work ends in, as the print names them (row 1516).
  jewelry: 'jewellery',
  armor: 'armour',
  'Livestock for meat and draft': 'Livestock for meat and draught',
});

/** A good printed under another word, not another spelling (the second pass's rows 415 and 422): an export is not called an
 * import, and one good has one word. */
/** @type {Readonly<Record<string, string>>} */
export const GOOD_NAMES_REWORDED = Object.freeze({
  'Exotic imports': 'Exotic goods',
  'Milled lumber': 'Milled timber',
  'Grain (a little, beside its own harvest)': 'Grain (beside its own harvest)',
});

/** WHERE NO MAGIC EXISTS (round 3 of 2026-12-26, lands.md class 15) a good is told without it: what the alchemist sells is a remedy, and the grove gives
 * sacred herbs. The keys stand. */
/** @type {Readonly<Record<string, string>>} */
export const GOOD_NAMES_WITHOUT_MAGIC = Object.freeze({
  'Ritual components': 'Sacred herbs',
  'Potions and elixirs': 'Remedies and tinctures',
  'Alchemical trade (potions, reagents)': 'Alchemical trade (remedies, reagents)',
  'Arcane reagents': 'Reagents',
  Potions: 'Remedies',
  potions: 'draughts',
  'healing potions': 'remedies',
  'Healing potions': 'Remedies',
});

/** Whether the world this record stands in has no magic at all, as its maker set it. @param {unknown} record @returns {boolean} */
const withoutMagic = (record) => /** @type {{ config?: { magicExists?: unknown } | null } | null | undefined} */ (record)?.config?.magicExists === false;

/**
 * The printed name of a good: the table's word for an exact key, every other value as given.
 * @template T
 * @param {T} name
 * @param {unknown} [record] the settlement whose page prints it: where it has no magic, the good is told without it
 * @returns {T | string}
 */
export const goodNamePrinted = (name, record) =>
  typeof name !== 'string' ? name : withoutMagic(record) && Object.hasOwn(GOOD_NAMES_WITHOUT_MAGIC, name) ? GOOD_NAMES_WITHOUT_MAGIC[name] : Object.hasOwn(GOOD_NAMES_PRINTED, name) ? GOOD_NAMES_PRINTED[name]
    : Object.hasOwn(GOOD_NAMES_REWORDED, name) ? GOOD_NAMES_REWORDED[name] : name;
