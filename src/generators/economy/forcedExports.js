/**
 * economy/forcedExports.js: A GOOD THE MAKER FORCED IS ALWAYS EXPORTED (second pass, row 321). The export list is cut to
 * length, folded into one name for each good and set against the imports after the form's forced goods join it, and each of
 * those steps could take a forced good away again. Each writer that ends the list seats the forced goods last: one the list
 * no longer names joins its end by its own name. Nothing forced, nothing done: the list is left as it stands. No draw.
 * @enforced-by tests/generators/forcedGoodAlwaysExported.test.js
 */

/** The goods panel's toggle key, `<tier>_good_<good>` (TradeDynamicsPanel.jsx :: goodKey). */
const GOOD_TOGGLE_KEY = /_good_(.+)$/;

/**
 * @param {string[]} exports the export list, added to in place
 * @param {Record<string, any> | null | undefined} goodsToggles
 * @returns {string[]} the same list
 */
export function seatForcedExports(exports, goodsToggles) {
  for (const [key, toggle] of Object.entries(goodsToggles || {})) {
    const name = toggle?.force ? key.match(GOOD_TOGGLE_KEY)?.[1] : undefined;
    if (name && !exports.some((entry) => String(entry).toLowerCase().includes(name.toLowerCase()))) exports.push(name);
  }
  return exports;
}
