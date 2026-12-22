/**
 * domain/addedSinceNarration.js: HAS THE MAKER ADDED ANYTHING SINCE THIS SETTLEMENT WAS NARRATED? (sheet 10, row 1182.)
 *
 * The narrated page draws the copy made when it was narrated, so an institution, a person, a crisis or a trade good added
 * later stands on the simulated page alone. An addition is known by the mark Edit mode leaves on the record (domain/townEdit):
 * a person's id, a required institution in the settings' toggles, a crisis or a good in the settings' own lists. One that the
 * copy carries already was there when it was made. Pure; the marks are written out here so that the page does not load the
 * edit's own working, and tests/domain/addedSinceNarration.test.js holds them to it by real edits.
 */

/** @param {any} v @returns {Record<string, any>} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
/** @param {any} v @returns {any[]} */
const list = (v) => (Array.isArray(v) ? v : []);

/** The maker's additions a record carries, each as one word. @param {any} town @returns {Set<string>} */
function additionsOf(town) {
  const config = rec(rec(town).config);
  const goods = rec(config.customTradeGoods);
  const standing = new Set(list(rec(town).institutions).map((i) => rec(i).name));
  return new Set([
    ...list(rec(town).npcs).map((n) => String(rec(n).id ?? '')).filter((id) => id.startsWith('npc_added_')).map((id) => `person ${id}`),
    ...Object.entries(rec(config._institutionToggles)).filter(([, on]) => rec(on).require === true)
      .map(([key]) => key.split('::')[2]).filter((name) => standing.has(name)).map((name) => `institution ${name}`),
    ...list(rec(config.stressorEdits).added).map((c) => `crisis ${rec(c).type}`),
    ...['exports', 'imports'].flatMap((way) => list(goods[way]).map((label) => `${way} ${label}`)),
  ]);
}

/**
 * @param {any} settlement the settlement as it stands
 * @param {any} narrated the copy the narrated page draws
 */
export function addedSinceNarration(settlement, narrated) {
  if (!settlement || !narrated) return false;
  const then = additionsOf(narrated);
  return [...additionsOf(settlement)].some((mark) => !then.has(mark));
}
