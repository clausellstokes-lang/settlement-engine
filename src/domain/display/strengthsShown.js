/**
 * domain/display/strengthsShown.js: WHAT THE LAND IS GOOD FOR, less what today's road no longer gives (round 2 of 2026-12-25, road.md class 5).
 *
 * The strengths are worked out when a settlement is made or changed (generators/resourceGenerator.js). One whose road was cut before the grounds
 * were asked of the route still holds "Central trade hub" in its record; the page, the print and the sentence over them read them here.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/coherence/round2Road.test.js
 */
import { tradeRouteOf } from '../facts/terrain.js';

/** A strength that is the road itself, and the route it is. @type {Readonly<Record<string, string>>} */
const OF_THE_ROAD = Object.freeze({ 'Central trade hub': 'crossroads', 'Trade hub': 'crossroads', 'River trade': 'river' });

/** @param {unknown} settlement @returns {string[]} the strengths that stand, in the record's order */
export function strengthsShown(settlement) {
  const s = /** @type {{ resourceAnalysis?: { economicStrengths?: unknown } | null } | null | undefined} */ (settlement);
  const strengths = s?.resourceAnalysis?.economicStrengths, route = tradeRouteOf(/** @type {Parameters<typeof tradeRouteOf>[0]} */ (settlement));
  return (Array.isArray(strengths) ? strengths : []).filter((x) => !route || !Object.hasOwn(OF_THE_ROAD, String(x)) || OF_THE_ROAD[String(x)] === route);
}
