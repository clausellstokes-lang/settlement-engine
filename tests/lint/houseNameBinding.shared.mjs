/**
 * houseNameBinding.shared.mjs - THE NAMES' THREE FILES READ AS BOUND TO THEIR HOUSE (the nineteenth chair's N-27 point 6),
 * for both walkers (`presumedThings.walker`, `presumptionClasses.walker`). SIGNED AS DRAFTED by the chair at 10:40 UTC on
 * 2026-12-13 (its message to NAMES BUILD 3, ruled on the record as N-30 point 3), test-side only: the registers untouched,
 * no row.
 * A twin's group header is proved true by the rows' lane's own test (N-29 point 3 (c): a twin touches its own house's lines
 * alone), not here.
 *
 * The names' seam prints three kinds of line, each only where a house stands:
 *   `src/data/houseNamesByCulture.js`      a name's cell, keyed by the house's STORED name (the table's top-level key);
 *   `src/data/houseNameLinesByCulture.js`  a twin line, under the group header that names its house (`// <stored name>`);
 *   `src/data/houseRoleWordsByCulture.js`  a face's role word, keyed by the stored title: the houses whose face it is, or
 *                                          whose face's holder form it is (N-49 point 3: "the abbess" is the abbot's).
 * Such a line is a BOUND line of that house: exempt as a bound line is, NEVER FOR SIZE; a size word in it meets the BAND of
 * that house's own shelves in the catalogue (`institutionalCatalog.js`, the tiers its stored name stands at). A line in
 * any other file, or in one of the three under no house the catalogue knows, binds to nothing and is read as today.
 *
 * N-41 point 4 (d), SIGNED IN ADVANCE WITHIN FOUR BOUNDS by the chair on 2026-12-13 (NAMES ROWS BUILD 4 builds it): A LINE
 * BOUND TO A HOUSE IS ANSWERED FOR THE THING THE FACTS' OWN HOME SAYS STANDS WHERE THAT HOUSE STANDS (`thingsStandingWith`).
 * The binding asks the facts' home (`factsOf`, each registered thing's own reader of absence) whether a town holding that
 * house alone has the thing, where a town holding nothing has it not; it keeps no list of names of its own.
 *
 * N-44 point 4 (b), SIGNED IN ADVANCE WITHIN FOUR BOUNDS by the chair on 2026-12-13 (NAMES ROWS BUILD 5 builds it): A NAME'S
 * OWN CELL (the first file) IS ANSWERED FOR THE THING THE FACTS' OWN HOME SAYS STANDS WHERE ITS STORED HOUSE STANDS, AND BY
 * NOTHING ELSE: the cell asks about its own row's stored house alone, as a bound line does, never by its own text. A name
 * never answers for itself.
 *
 * Pure: reads only the source it is handed, the catalogue, and the facts' home over a town it makes.
 */
import { INSTITUTION_TIERS, faceRows, institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { NEW_WORDS, NEW_WORD_IDS, THINGS, THING_IDS } from '../../src/domain/facts/registeredWords.js';
import { HOLDER_TITLE_FORMS } from '../../src/data/holderTitleForms.js';

export const HOUSE_NAME_FILES = Object.freeze(['src/data/houseNamesByCulture.js', 'src/data/houseNameLinesByCulture.js', 'src/data/houseRoleWordsByCulture.js']);
export const isHouseNameFile = (/** @type {string} */ rel) => HOUSE_NAME_FILES.includes(rel);

/** The tiers a stored name stands at in the catalogue. @param {string} name @returns {string[]} */
export const shelvesOf = (name) => INSTITUTION_TIERS.filter((t) => Object.values(institutionalCatalog[t] || {}).some((s) => s && Object.hasOwn(s, name)));

/** The band of some houses' shelves, as tier indices, or null where none stands in the catalogue. @param {string[]} names */
export function bandOfHouses(names) {
  const at = names.flatMap(shelvesOf).map((t) => INSTITUTION_TIERS.indexOf(t));
  return at.length ? { lo: Math.min(...at), hi: Math.max(...at), lowest: INSTITUTION_TIERS[Math.min(...at)] } : null;
}

/** Every registered thing with its own reader of absence: the walker's things and the new words of kind thing. */
const THINGS_READ = Object.freeze([
  ...THING_IDS.map((id) => /** @type {[string, any]} */ ([id, THINGS[id]])),
  ...NEW_WORD_IDS.filter((id) => NEW_WORDS[id].kind === 'thing').map((id) => /** @type {[string, any]} */ ([id, NEW_WORDS[id]])),
].filter(([, w]) => typeof w.absent === 'function'));

/** The things the facts' home says stand in a town holding these houses alone. @param {string[]} names @returns {string[]} */
const standingIn = (names) => {
  const facts = factsOf({ institutions: names.map((name) => ({ name })) });
  return THINGS_READ.filter(([, w]) => { try { return !w.absent(facts, names); } catch { return false; } }).map(([id]) => id);
};

/**
 * N-41 point 4 (d): the things a line of the names' three files is answered for because the facts' own home says they
 * stand where its house stands: those a town holding that house alone has, and a town holding nothing has not. For a name's
 * own cell (the first file) the house is its own row's stored house (N-44 point 4 (b)). [] for any other file.
 * @param {string} rel @param {string[]} houses the houses the line is bound to (`housesOfLiteral`) @returns {string[]}
 */
export function thingsStandingWith(rel, houses) {
  if (!isHouseNameFile(rel) || !houses.length) return [];
  const none = new Set(standingIn([]));
  return [...new Set(houses.flatMap((h) => standingIn([h]).filter((id) => !none.has(id))))];
}

/**
 * The houses a literal of one of the three files is bound to (stored names the catalogue knows), or [] for none.
 * @param {string} rel @param {string} src @param {number} at the literal's offset
 * @returns {string[]}
 */
export function housesOfLiteral(rel, src, at) {
  if (!isHouseNameFile(rel)) return [];
  const lines = src.slice(0, at).split('\n');
  const own = lines[lines.length - 1] + src.slice(at, src.indexOf('\n', at) < 0 ? src.length : src.indexOf('\n', at));
  const known = (/** @type {string} */ n) => shelvesOf(n).length > 0;
  const unq = (/** @type {string} */ s) => s.replace(/\\'/g, "'");
  if (rel === HOUSE_NAME_FILES[0]) {
    // the table's top-level key: the literal's own line, or the nearest line above at the key's indentation
    for (let k = lines.length - 1; k >= 0; k--) {
      const L = k === lines.length - 1 ? own : lines[k];
      const m = L.match(/^ {2}(['"])((?:\\.|(?!\1).)+)\1\s*:/);
      if (m) return known(unq(m[2])) ? [unq(m[2])] : [];
      if (/^(export\s+)?const\s/.test(L)) return [];
    }
    return [];
  }
  if (rel === HOUSE_NAME_FILES[1]) {
    // the group header above the twin, within its culture's list
    for (let k = lines.length - 2; k >= 0; k--) {
      const L = lines[k];
      const h = L.match(/^\s*\/\/\s*(.+?)\s*$/);
      if (h) return known(h[1]) ? [h[1]] : [];
      if (/^\s*[a-z_]+\s*:\s*Object\.freeze\(\[/.test(L) || /^(export\s+)?const\s/.test(L)) return [];
    }
    return [];
  }
  // the role words: the stored title keyed on the literal's own line, or the nearest key above (a cell by sex)
  for (let k = lines.length - 1; k >= 0; k--) {
    const L = k === lines.length - 1 ? own : lines[k];
    const m = L.match(/^\s*(['"])(the (?:\\.|(?!\1).)+)\1\s*:/i);
    if (m) {
      const title = unq(m[2]).toLowerCase();
      const isFace = (/** @type {string} */ f) => f === title || Object.values(HOLDER_TITLE_FORMS[f] || {}).some((form) => String(form).toLowerCase() === title); // a holder's form binds as its face
      return [...new Set(faceRows().filter((r) => typeof r.face === 'string' && isFace(r.face.toLowerCase())).map((r) => r.name))];
    }
    if (/^\s*[a-z_]+\s*:\s*Object\.freeze\(\{/.test(L) || /^(export\s+)?const\s/.test(L)) return [];
  }
  return [];
}
