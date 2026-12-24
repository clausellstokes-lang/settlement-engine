import { placeOf } from '../../domain/townEdit/placeFit.js';
import { SIZE_LABEL, TERRAIN_LABELS } from '../../config/tierFacts.js';
import { VALUE_NAME } from '../../lib/intent/settingNames.js';
import { formatCount } from '../../domain/formatNumber.js';

/**
 * townPages/placeShown.js: A SETTLEMENT'S PLACE IN CREATE'S WORDS (the owner's orders 98 and 99 of 2026-12-24): its number of people, its size, its
 * land, its trade route and the threat about it, as "Change settlement", "What changes" and the Chronicle print them. It writes nothing.
 */

/** @param {string} value a land's stored word */
export const terrainName = (value) => TERRAIN_LABELS[/** @type {keyof typeof TERRAIN_LABELS} */ (value)] || value;
/** @param {string} value a route's stored word */
export const routeName = (value) => VALUE_NAME.tradeRouteAccess[value] || value;
/** @param {string} value a threat's stored word */
export const threatName = (value) => VALUE_NAME.monsterThreat[value] || value;
/** @param {string} value a size's stored word */
export const sizeName = (value) => SIZE_LABEL[/** @type {keyof typeof SIZE_LABEL} */ (value)] || value;

/** @param {any} settlement */
export function placeShown(settlement) {
  const place = placeOf(settlement ?? {});
  return { population: formatCount(place.population), size: sizeName(place.tier), terrain: terrainName(place.terrain), route: routeName(place.route), threat: threatName(place.threat) };
}
