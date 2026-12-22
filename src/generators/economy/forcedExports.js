/**
 * economy/forcedExports.js: A GOOD THE MAKER FORCED IS ALWAYS EXPORTED (second pass, row 321). The export list is cut to
 * length, folded into one name for each good and set against the imports after the form's forced goods join it, and each of
 * those steps could take a forced good away again. Each writer that ends the list seats the forced goods last: one the list
 * no longer names joins its end by its own name. The choice made at the size being forged wins: a good excluded there is not
 * seated by a force left at another size (the chair's ruling, as row 323 has it for institutions). Nothing forced, nothing done: the list is left as it stands. No draw.
 * @enforced-by tests/generators/forcedGoodAlwaysExported.test.js
 */

/** The goods panel's toggle key, `<tier>_good_<good>` (TradeDynamicsPanel.jsx :: goodKey). */
const GOOD_TOGGLE_KEY = /_good_(.+)$/;

/**
 * Whether a good is excluded at the size being forged: a force left at another size does not reach it there.
 * @param {Record<string, any> | null | undefined} goodsToggles @param {string | null | undefined} tier @param {string} name
 */
export const excludedHere = (goodsToggles, tier, name) => goodsToggles?.[`${tier}_good_${name}`]?.allow === false;

/**
 * @param {string[]} exports the export list, added to in place
 * @param {Record<string, any> | null | undefined} goodsToggles
 * @param {string | null | undefined} tier the size being forged
 * @returns {string[]} the same list
 */
export function seatForcedExports(exports, goodsToggles, tier) {
  for (const [key, toggle] of Object.entries(goodsToggles || {})) {
    const name = toggle?.force ? key.match(GOOD_TOGGLE_KEY)?.[1] : undefined;
    if (name && !excludedHere(goodsToggles, tier, name) && !exports.some((entry) => String(entry).toLowerCase().includes(name.toLowerCase()))) exports.push(name);
  }
  return exports;
}
