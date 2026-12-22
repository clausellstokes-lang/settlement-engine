/**
 * data/governmentNameAliases.js — THE GOVERNMENT NAMES' RENAMES, IN ONE HOME (CULTURE-TRUE 127, U6b: the thirteenth chair's
 * rulings 127-5 and 127-7 of 2026-11-30, option (g1), on the owner's "setting agnostic"). Three governing bodies were born
 * under one faith's or one nation's word; the birth now writes the plain name, and the OLD name stays readable:
 *
 *   "Church Council"         -> "Temple Council"        (a village's or a town's religious seat)
 *   "Ecclesiastical Council" -> "High Temple Council"   (a city's religious seat, and the religious row's alternate)
 *   "Council of Aldermen"    -> "Council of Notables"   (the bought hall of a town: data/boughtHallNames.js, whose own
 *                                                         old name "Corrupt Council" stands behind it)
 *
 * ⭐ ONE TABLE, READ WHERE A NAME RESOLVES TO ITS GOVERNMENT: every reader that keys on a government's name (the seat
 * table's form reader and pair check, `cultureOfficeTitles.js :: governmentFamilyOf` and its office title,
 * `representatives.js`'s office title, the bought hall's old name, the fixer's title, the birth's own tables) reads
 * `currentGovernmentName(name)` first, so a town that holds an OLD name, from whatever door it came in by (a saved town,
 * an import, a gallery share), resolves to the same government as one that holds the new name. Its tables are keyed by
 * the NEW names only. A name this table does not hold passes UNCHANGED (a DM's own government keeps its words).
 * Every edge entry includes this module through `domain/seat/seatTable.js` (engine, aiCharter, aiGrounding,
 * aiOutputSchema).
 *
 * A zero-import leaf.
 * @enforced-by tests/data/governmentNameAliases127.test.js
 */

/** @typedef {{ readonly name: string, readonly oldNames: ReadonlyArray<string> }} GovernmentRename */

/** The three renames: the name the birth writes, and the names it replaces. @type {ReadonlyArray<GovernmentRename>} */
export const GOVERNMENT_NAME_RENAMES = Object.freeze([
  Object.freeze({ name: 'Temple Council', oldNames: Object.freeze(['Church Council']) }),
  Object.freeze({ name: 'High Temple Council', oldNames: Object.freeze(['Ecclesiastical Council']) }),
  Object.freeze({ name: 'Council of Notables', oldNames: Object.freeze(['Council of Aldermen']) }),
]);

/** old name -> the name the birth writes now. @type {ReadonlyMap<string, string>} */
const CURRENT = new Map(GOVERNMENT_NAME_RENAMES.flatMap((r) => r.oldNames.map((o) => /** @type {[string, string]} */ ([o, r.name]))));

/**
 * The name a government resolves as: an OLD name (exact, trimmed; a transfer's " Ascendant" suffix kept) reads as the
 * name the birth writes now; every other value is returned UNCHANGED (a non-string included).
 * @template T @param {T} name @returns {T | string}
 */
export function currentGovernmentName(name) {
  if (typeof name !== 'string') return name;
  const t = name.trim();
  const m = /^(.*?)( Ascendant)?$/.exec(t);
  const bare = m ? m[1] : t;
  return CURRENT.has(bare) ? `${CURRENT.get(bare)}${m && m[2] ? m[2] : ''}` : name;
}

/** new name -> the old name it replaces (the first, where a rename holds several). @type {ReadonlyMap<string, string>} */
const OLD = new Map(GOVERNMENT_NAME_RENAMES.map((r) => /** @type {[string, string]} */ ([r.name.toLowerCase(), r.oldNames[0]]))); // keyed lower-case: the door matches any case

/**
 * THE WORD MATCHERS' NAME (the thirteenth chair's 127-11 (4)): a faction-name test written against the old words
 * (`name.toLowerCase().includes('church')`, `includes('ecclesiast')`) reads a renamed government as its OLD name, so
 * the new name keeps today's answer ("Temple Council" is a church's council, "High Temple Council" is the
 * ecclesiastical one and not "church"). Case-blind and anywhere in the string, as those tests read; every other text
 * is returned UNCHANGED. Only for matching: a print never reads this.
 * @param {unknown} name @returns {string}
 */
export function governmentMatchName(name) {
  const s = String(name ?? '');
  return s.replace(/high temple council|temple council|council of notables/gi, (m) => OLD.get(m.toLowerCase()) ?? m);
}

/** Is this an old name the table renames (exact, trimmed)? @param {unknown} name @returns {boolean} */
export function isOldGovernmentName(name) {
  return typeof name === 'string' && CURRENT.has(name.trim().replace(/ Ascendant$/, ''));
}

/** The names born before the grid with a small letter in them -> the same names in capitals (R-15), for print alone. */
const CAPITALS = new Map([['Merchant oligarchy', 'Merchant Oligarchy'], ['Democratic assembly', 'Democratic Assembly']]);

/**
 * A government's name with its capitals, FOR PRINT ALONE: "Merchant oligarchy" prints as "Merchant Oligarchy", and the
 * occupiers' authority under its town's name as "<town> Occupation Authority" (a transfer's " Ascendant" kept). Every
 * other value is returned UNCHANGED: a maker's own name is printed as the maker wrote it, and no record is rewritten.
 * @template T @param {T} name @returns {T | string}
 */
export function capitalGovernmentName(name) {
  if (typeof name !== 'string') return name;
  const m = /^\s*(.*?)( Ascendant)?\s*$/s.exec(name);
  const bare = m ? m[1] : name;
  const said = CAPITALS.get(bare) ?? bare.replace(/ occupation authority$/, ' Occupation Authority');
  return said === bare ? name : `${said}${m?.[2] ?? ''}`;
}
