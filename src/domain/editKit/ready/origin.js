/**
 * domain/editKit/ready/origin.js: SETTLEMENT ORIGIN, LINE BY LINE (QUILLS 2, pool 2). Its own writer
 * (narrativeGenerator.js :: generateSettlementReason) chooses by the seed it is handed, so it is handed others; after what it says
 * stand the house's own lines (data/readyLines/origin.js) for that line's state: the route, the land and the supply, or the size.
 */
import { generateSettlementReason } from '../../../generators/narrativeGenerator.js';
import { GROUND_PHRASE, GROUND_TOKEN, hasLandingAmong, originArmKey } from '../../../generators/narrative/settlementOriginProse.js';
import { getInstFlags } from '../../../generators/priorityHelpers.js';
import { ORIGIN_LAND_LINES, ORIGIN_PLACE_LINES, ORIGIN_SIZE_LINES } from '../../../data/readyLines/origin.js';
import { foodGapCounts } from '../../facts/foodGap.js';
import { hasInstitution } from '../../facts/institutions.js';
import { asWords, linesHere, saidOver, seedOf } from './handful.js';

/** @typedef {Readonly<Record<string, ReadonlyArray<string | { text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string> }>>>} Table */

/** Does the place fall short of what it eats? The writer's own test. @param {any} food its food balance */
function fallsShort(food) {
  const gap = food ? Math.max(food.rawDeficit ?? 0, food.deficit ?? 0) : 0;
  const need = food?.dailyNeed ?? food?.need ?? 0;
  return foodGapCounts(gap, need);
}

/** The size line's keys. @param {string} tier @param {boolean} short @returns {string[]} */
const sizeKeys = (tier, short) => (tier === 'metropolis' ? ['metropolis'] : tier === 'city' ? [short ? 'city.short' : 'city.fed', 'city'] : ['thorp', 'hamlet'].includes(tier) ? ['small'] : []);

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, houses, address, field }) {
  const config = settlement.config || {};
  const line = field.length > 1 ? Number(field[1]) : 0;
  const standing = { institutions: houses };
  const roster = { hasDocks: Boolean(/** @type {any} */ (getInstFlags(config, houses).inst).hasPort), hasTravellerHouse: hasInstitution(standing, 'tavern'), hasLanding: hasLandingAmong(houses) };
  const isolationSupport = config._isolationSupport ?? settlement.isolationSupport;
  const food = settlement.economicViability?.metrics?.foodBalance || null;
  const said = saidOver(`${seedOf(settlement)}::ready::${address}`, 60, (key) => generateSettlementReason(
    settlement.tier, config.tradeRouteAccess, /** @type {any} */ (null), { ...config, _isolationSupport: isolationSupport, _seed: key },
    food, roster,
  )[line]);

  const own = (/** @type {Table} */ table, /** @type {string[]} */ keys) => keys.flatMap((key) => linesHere(settlement, Object.hasOwn(table, key) ? table[key] : [], `origin.${key}`));
  const short = fallsShort(food);
  if (line === 1) return asWords(field, [...said, ...own(ORIGIN_SIZE_LINES, sizeKeys(settlement.tier, short))]);
  if (line !== 0) return asWords(field, said);
  const land = String(config.terrainType ?? '');
  const arm = originArmKey({
    route: config.tradeRouteAccess, terrainType: config.terrainType ?? null, hasFoodDeficit: short, hasDocks: roster.hasDocks,
    hasFoodImport: food ? Number(food.importCoverage) > 0 : undefined, siege: Array.isArray(config.stressTypes) && config.stressTypes.includes('under_siege'),
  });
  const place = own(ORIGIN_PLACE_LINES, arm.startsWith('isolated') ? [arm, 'isolated'] : [arm]).map((text) => text.split(GROUND_TOKEN).join(GROUND_PHRASE[land]));
  return asWords(field, [...said, ...place, ...own(ORIGIN_LAND_LINES, [land])]);
}
