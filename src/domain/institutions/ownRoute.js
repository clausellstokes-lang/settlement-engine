/**
 * domain/institutions/ownRoute.js: HAS A HOUSE LOST THE ROAD OR THE WATER IT LIVES BY? (round 2, ties, class 1). The forge seats a coaching inn
 * where a road runs and docks where a boat can go, by the catalogue's own row (`forbiddenTradeRoutes`, `tradeRouteRequired` with its
 * `terrainAccess`). A change of the road leaves the house standing, and this asks its row again, of today's route.
 *
 *   ownRouteGone(settlement, name)   true where the row of that name refuses the route or the land the settlement has now
 *
 * A name the catalogue does not hold (a house its maker made), and a settlement that names no route, are never said to have lost one. The rule is
 * the forge's, as the page that adds a house asks it (`townEdit/institutionFit.js`, which stands on the forge itself and so cannot ride with
 * the pages); the test holds the two equal over every row, size, route and land. Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/institutions/ownRoute.test.js
 */
import { INSTITUTION_TIERS, institutionalCatalog } from '../../data/institutionalCatalog.js';
import { institutionSizes } from '../townEdit/institutionSizes.js';
import { liveInstitutions } from './institutionRoster.js';

/** @typedef {{ tradeRouteRequired?: readonly string[], terrainAccess?: readonly string[], forbiddenTradeRoutes?: readonly string[] }} RouteRow */
const word = (/** @type {unknown} */ v) => (typeof v === 'string' ? v.toLowerCase() : '');
/** The houses of the water that an airship's dock keeps at work. */
const DOCKS = new Set(['Docks/port facilities', "Harbour master's office"]);

/** The row of a name at this size, or at the nearest that lists it. @param {string} tier @param {string} name @returns {RouteRow | null} */
function rowOf(tier, name) {
  const sizes = institutionSizes(name);
  if (!sizes) return null;
  const nearest = sizes.sizes.includes(tier) ? tier : INSTITUTION_TIERS.indexOf(tier) < INSTITUTION_TIERS.indexOf(sizes.smallest) ? sizes.smallest : sizes.largest;
  const shelves = /** @type {Record<string, Record<string, Record<string, RouteRow>>>} */ (/** @type {unknown} */ (institutionalCatalog))[nearest] || {};
  return Object.values(shelves).find((rows) => Object.hasOwn(rows, name))?.[name] ?? null;
}

/** @param {unknown} settlement @param {unknown} name the house's name, as the record holds it @returns {boolean} */
export function ownRouteGone(settlement, name) {
  const s = /** @type {{ tier?: unknown, config?: Record<string, unknown> | null }} */ (settlement ?? {});
  const route = word(s.config?.tradeRouteAccess || s.config?.tradeRoute);
  if (!route || route.startsWith('random') || typeof name !== 'string') return false;
  const row = rowOf(String(s.tier || s.config?.tier || ''), name);
  if (!row) return false;
  if (row.forbiddenTradeRoutes?.includes(route)) return true;
  if (!row.tradeRouteRequired || row.tradeRouteRequired.includes(route) || row.terrainAccess?.includes(word(s.config?.terrainType || s.config?.terrainOverride))) return false;
  return !(DOCKS.has(name) && liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (s)).some((i) => /airship/i.test(String(i?.name ?? ''))));
}
