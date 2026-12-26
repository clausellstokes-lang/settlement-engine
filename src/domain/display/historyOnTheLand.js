/**
 * domain/display/historyOnTheLand.js: A HISTORY THAT FITS THE LAND (round 3 of 2026-12-26, lands.md classes 4, 5 and 8).
 *
 * The history is written once, at the birth, and a change of place keeps it word for word. Some of its lines name the land: the reason of
 * the founding ("for the sake of its natural harbour"), its early trial, the quarter where a fire began, the trade that failed. This leaf asks those
 * words of the place as it stands, where they are printed: a harbour wants a shore where boats land, a river a river, a wood a land that is no desert, a
 * mountain trade a mountain. A word the land bears stands; another gives way to the one an inland place of this size has, or to a plain
 * reason that names no land. The record is never touched, and a settlement saved before is said right too.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/display/historyOnTheLand.test.js
 */
import { factsOf } from '../facts/factsOf.js';

/** @typedef {{ boats: boolean, sea: boolean, river: boolean, terrain: string, holds: (keys: ReadonlyArray<string>) => boolean, has: (kind: string) => boolean }} Land */

/** @param {unknown} s @returns {Land | null} null where the record doesn't say its land */
function landHere(s) {
  const f = factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (s));
  if (!f.terrain) return null;
  const config = /** @type {{ config?: Record<string, unknown> } | null | undefined} */ (s)?.config ?? {};
  const grounds = new Set(['nearbyResources', 'nearbyResourcesNative', 'nearbyResourcesDepleted', 'nearbyResourcesCustom'].flatMap((name) => (Array.isArray(config[name]) ? /** @type {unknown[]} */ (config[name]) : [])));
  return { boats: f.goodsByWater === true, sea: f.water.coast, river: f.water.river, terrain: f.terrain,
    holds: (keys) => grounds.size === 0 || keys.some((key) => grounds.has(key)), has: (kind) => f.hasInstitution(kind) === true };
}

/** The reason in place of one the land denies: it names no land and no founder. */
export const PLAIN_REASON = 'grew from a small settlement';

const PORT = (/** @type {Land} */ l) => l.sea && l.boats;
const SHORE = (/** @type {Land} */ l) => l.sea;
const RIVER = (/** @type {Land} */ l) => l.river;
const WOODED = (/** @type {Land} */ l) => l.terrain !== 'desert';
/** A ground that was worked out still lies there; one the land never held does not (keys of `data/resourceData.js`). */
const DUG = Object.freeze(['iron_deposits', 'precious_metals', 'gemstone_deposits', 'coal_deposits', 'hot_springs_mineral', 'stone_quarry', 'salt_flats', 'desert_salt', 'glass_sand']);
const DIGGINGS = (/** @type {Land} */ l) => l.holds(DUG) || l.has('mine') || l.has('quarry');
const FIELDS = (/** @type {Land} */ l) => l.holds(['grain_fields', 'fertile_floodplain', 'date_palms']) || l.has('farmland');
const HIGH = (/** @type {Land} */ l) => l.terrain === 'mountain' || l.terrain === 'hills';

/** The founding's reasons that name a land (`data/narrativeData.js :: TERRAIN_NARRATIVE_HOOKS`, `narrativeGenerator.js`), and the land each wants. @type {ReadonlyArray<readonly [RegExp, (l: Land) => boolean]>} */
const REASONS = Object.freeze([
  [/coastal trading port|fishing village into a maritime hub|for the sake of its natural harbour|naval base protecting the coast|single family of shipwrights|natural harbour that fish/, PORT],
  [/camp for deep-water fishers/, SHORE],
  [/important river ford|strategic bridge crossing|river became navigable|riverside mill settlement|ferry crossing|fishing weirs|dependable river fishery|plants that grow along the river|clay and water here/, RIVER],
  [/logging camp|foresters|by charcoal-burners|times as much timber/, WOODED],
  [/valuable deposit in the ground|rich mineral deposits|mining camp|companies of miners|iron three feet below|unusually pure ore|quarry workers sent|local stone cuts cleanly|stone in a streambed|prospectors' camp|salt deposit|salt workings/, DIGGINGS],
  [/rich farmland|a crop that is hard to raise|soil turned out to be good|farmland that three generations/, FIELDS],
  [/strategic mountain pass|because the pass could only be crossed/, HIGH],
]);

/** The early trials that name a water (`narrativeGenerator.js :: CHALLENGES_BY_ROUTE`), the water each wants, and the trial of a place on a road in the same row. @type {ReadonlyArray<readonly [string, (l: Land) => boolean, string]>} */
const TRIALS = Object.freeze([
  ['storms that destroyed the first harbour', PORT, 'storms that destroyed the first houses'],
  ['piracy and coastal raids', SHORE, 'raids by armed bands'],
  ['disease from sailors', PORT, 'disease brought in from outside'],
  ['disputes over docking rights', PORT, 'rival claimants to the land'],
  ['dangerous water upriver', RIVER, 'poor early harvests'],
  ['river bandits', RIVER, 'bandits'],
]);

/** The places and things of a harbour and of a river's bank in an event's sentence (`history/historyRouteContext.js`), and an inland place's own. @type {ReadonlyArray<readonly [RegExp, (l: Land) => boolean, string]>} */
const IN_AN_EVENT = Object.freeze([
  [/\bthe harbour and coastal districts\b|\bthe harbour district\b/g, PORT, 'the lower districts'],
  [/\bthe dockside warehouses\b|\bthe dock quarter\b/g, PORT, "the merchants' quarter"],
  [/\bthe riverside wharves\b/g, (l) => l.river && l.boats, "the merchants' quarter"],
  [/\bthe riverside quarter\b/g, RIVER, 'the lower districts'],
  [/\bthe houses nearest the shore\b/g, SHORE, 'the low ground'],
  [/\bthe houses nearest the river\b/g, RIVER, 'the low ground'],
  [/\bships, warehouses, and dock buildings\b/g, PORT, 'wooden buildings and merchant stalls'],
  [/\bbarges, warehouses, and wharf buildings\b/g, (l) => l.river && l.boats, 'wooden buildings and merchant stalls'],
  [/\bdistant maritime ports\b/g, PORT, 'the regional capital'],
  [/\bupriver markets and capitals\b/g, RIVER, 'the regional capital'],
  [/\b([Tt])he coastal trade\b/g, PORT, '$1he overland trade'],
  [/\b([Tt])he river trade\b/g, RIVER, '$1he overland trade'],
  [/\b([Tt])he mountain trade\b/g, HIGH, '$1he overland trade'],
]);

/** The reason of the founding, as the land bears it. @param {string} reason @param {unknown} s the settlement @returns {string} */
export function reasonOnTheLand(reason, s) {
  const row = REASONS.find(([re]) => re.test(reason));
  const land = row && landHere(s);
  if (row && land && !row[1](land)) return PLAIN_REASON;
  return reason.replace(/\bthe soil here bears a crop\b/, 'the soil here bore a crop'); // what it bears today is the Resources page's to say
}

/** The founding's early trial, as the land bears it. @param {string} trial @param {unknown} s the settlement @returns {string} */
export function trialOnTheLand(trial, s) {
  const row = TRIALS.find(([said]) => said === trial);
  const land = row && landHere(s);
  return row && land && !row[1](land) ? row[2] : trial;
}

/** A sentence of the past, with each place and trade it names as the land bears them. @param {string} line @param {unknown} s the settlement @returns {string} */
export function eventOnTheLand(line, s) {
  /** @type {Land | null | undefined} */ let land;
  let out = line;
  for (const [re, bears, instead] of IN_AN_EVENT) {
    re.lastIndex = 0;
    if (!re.test(out)) continue;
    land = land === undefined ? landHere(s) : land;
    if (land && !bears(land)) out = out.replace(re, instead);
  }
  return out;
}
