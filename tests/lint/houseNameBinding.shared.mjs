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
 *   `src/data/houseRoleWordsByCulture.js`  a face's role word, keyed by the stored title: the houses whose face it is.
 * Such a line is a BOUND line of that house: exempt as a bound line is, NEVER FOR SIZE; a size word in it meets the BAND of
 * that house's own shelves in the catalogue (`institutionalCatalog.js`, the tiers its stored name stands at). A line in
 * any other file, or in one of the three under no house the catalogue knows, binds to nothing and is read as today.
 *
 * Pure: reads only the source it is handed and the catalogue.
 */
import { INSTITUTION_TIERS, faceRows, institutionalCatalog } from '../../src/data/institutionalCatalog.js';

export const HOUSE_NAME_FILES = Object.freeze(['src/data/houseNamesByCulture.js', 'src/data/houseNameLinesByCulture.js', 'src/data/houseRoleWordsByCulture.js']);
export const isHouseNameFile = (/** @type {string} */ rel) => HOUSE_NAME_FILES.includes(rel);

/** The tiers a stored name stands at in the catalogue. @param {string} name @returns {string[]} */
export const shelvesOf = (name) => INSTITUTION_TIERS.filter((t) => Object.values(institutionalCatalog[t] || {}).some((s) => s && Object.hasOwn(s, name)));

/** The band of some houses' shelves, as tier indices, or null where none stands in the catalogue. @param {string[]} names */
export function bandOfHouses(names) {
  const at = names.flatMap(shelvesOf).map((t) => INSTITUTION_TIERS.indexOf(t));
  return at.length ? { lo: Math.min(...at), hi: Math.max(...at), lowest: INSTITUTION_TIERS[Math.min(...at)] } : null;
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
      return [...new Set(faceRows().filter((r) => typeof r.face === 'string' && r.face.toLowerCase() === title).map((r) => r.name))];
    }
    if (/^\s*[a-z_]+\s*:\s*Object\.freeze\(\{/.test(L) || /^(export\s+)?const\s/.test(L)) return [];
  }
  return [];
}
