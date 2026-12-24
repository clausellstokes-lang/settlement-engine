/**
 * domain/seat/pricedHousesHere.js: THE PRICES AND THE WANTS A SETTLEMENT STORES BY HOUSE (`economicState.offerSteps`, `economicState.supplyMarks`), on a
 * reader's copy: only the rows of the houses that the copy still lists, by the exact name. The server's twin is `_priced_houses_here` (migration 264).
 * @enforced-by tests/security/hiddenPowersUnsaid.pglite.test.js
 */

/** @typedef {Record<string, unknown>} Rec */
/** @param {unknown} v @returns {v is Rec} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** @param {Rec} s @returns {Rec} */
export function pricedHousesHere(s) {
  const es = s.economicState;
  if (!isRec(es) || !Array.isArray(s.institutions)) return s;
  const here = new Set(s.institutions.map((house) => (isRec(house) ? house.name : null)).filter((name) => typeof name === 'string' && name !== ''));
  /** @param {string} list @param {string} key @returns {Rec} */
  const kept = (list, key) => (Array.isArray(es[list]) ? { [list]: es[list].filter((row) => isRec(row) && here.has(row[key])) } : {});
  return { ...s, economicState: { ...es, ...kept('offerSteps', 'institution'), ...kept('supplyMarks', 'house') } };
}
