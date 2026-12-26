/**
 * domain/facts/foodByYield.js: THE FOOD SOURCES OF A PLACE, THE ONE THAT YIELDS MOST FIRST (ROUND 1, wealth). The food record lists them in a set
 * order (`generators/foodLand.js :: foodLandOf`) and asks neither how much each gives nor whether the place has it at all. Two sentences name the
 * first: the desk's ("X's own food comes first of all from its fishing") and the foodways line ("The table is ..., with ... beside it").
 *
 *   foodSourcesByYield(record)   the record's sources, read by the same weights the harvest is reckoned by:
 *     - the source a famine failed stays first: every other page names it;
 *     - fish that no water here gives and that stands on the imports is bought, not raised, so it is left out;
 *     - where the record names no grain and the place works fields of its own, they give more than its herds, its fish or its game;
 *     - herds nobody here keeps, and game, come after the fishing and the mill.
 *
 * The record keeps its own order: the famine and the draws read it. Pure: no randomness, no clock, no write. It rides the engine core with
 * `foodways.js`, so it reads the roster and the settings alone.
 * @enforced-by tests/domain/coherence/round1Wealth.test.js
 */
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { nativeSemanticName } from '../content/customContentSemanticAuthority.js';

/** @typedef {{ institutions?: unknown, config?: { nearbyResources?: unknown } | null, economicState?: { primaryImports?: unknown, primaryExports?: unknown,
 *   foodSecurity?: { hasSiege?: unknown, foodRecord?: { foodSources?: unknown, failedSource?: unknown } | null } | null } | null }} FedRecord */

/** The keys of the waters that give fish (`foodLand.js`), and the houses that keep herds and work fields (its own words). */
const FISH_WATER = /fishing_grounds|river_fish/;
const HERD_HOUSE = /pastoral|grazing|livestock|shepherd/;
const FIELD_HOUSE = /farmland|grain field/;
/** The sources by what each adds to the harvest where it is worked (`foodLand.js`), the greatest first; fields of the place's own above them all. */
const BY_YIELD = Object.freeze(['grain', 'livestock', 'fish', 'mill', 'game']);

/** A source that gives bread: the grain, or the mill that grinds it. @param {string} source @returns {boolean} */
export const givesBread = (source) => BREAD.includes(source);
const BREAD = Object.freeze(['grain', 'mill']);

/** Whether a live house of the roster is of a kind. @param {FedRecord} s @param {RegExp} kind @returns {boolean} */
const keeps = (s, kind) => liveInstitutions(/** @type {never} */ (s)).some((i) => kind.test(nativeSemanticName(/** @type {object} */ (i)).toLowerCase()));

/**
 * Whether the fish the record counts is none of the place's own: no water that gives fish lies near, and fish is among the imports.
 * @param {unknown} record @returns {boolean}
 */
export function fishOnlyBought(record) {
  const s = /** @type {FedRecord | null | undefined} */ (record);
  const near = s?.config?.nearbyResources, imports = s?.economicState?.primaryImports;
  if (!Array.isArray(near) || !Array.isArray(imports) || near.some((key) => FISH_WATER.test(String(key)))) return false;
  return imports.some((label) => /\bfish\b/i.test(String(label)));
}

/**
 * @param {unknown} record the settlement's record
 * @param {{ ownGrainSold?: boolean }} [read] whether the place sells grain of its own (`foodways.js :: sellsOwnGrain`): then it has fields, whatever its roster names
 * @returns {string[]}
 */
export function foodSourcesByYield(record, read = {}) {
  const s = /** @type {FedRecord | null | undefined} */ (record);
  const food = s?.economicState?.foodSecurity;
  const listed = food?.foodRecord?.foodSources;
  if (!s || !Array.isArray(listed)) return [];
  const failed = food?.foodRecord?.failedSource;
  const own = listed.map(String).filter((source) => source !== 'fish' || !fishOnlyBought(s));
  if (!liveInstitutions(/** @type {never} */ (s)).length) return own;
  const last = BY_YIELD.length - 1;
  const rankOf = (/** @type {string} */ source) => (source === failed ? -1 : source === 'livestock' && !keeps(s, HERD_HOUSE) || !BY_YIELD.includes(source) ? last : BY_YIELD.indexOf(source));
  const sorted = own.map((source, at) => ({ source, at })).sort((a, b) => rankOf(a.source) - rankOf(b.source) || a.at - b.at).map(({ source }) => source);
  const fields = own.length > 0 && !failed && food?.hasSiege !== true && !own.some(givesBread)
    && (read.ownGrainSold === true || keeps(s, FIELD_HOUSE));
  return fields ? ['grain', ...sorted] : sorted;
}

/** The rows that say the place lives by its fields (`economicState.incomeSources`). */
const FIELD_INCOMES = Object.freeze(['Harvest', 'Agricultural Rents']);

/**
 * Whether the source a famine failed is NOT the one that gives the place most of its food (ROUND 2, wealth). The food record lists the sources of its
 * grounds and leaves out the households' own fields, so it names the fishing where nine tenths of the living are the harvest. Fields give most where
 * the first income is the harvest or its rents, or where a farm stands; else the sources are read by what each adds.
 * @param {unknown} record the settlement's record @returns {boolean | undefined} undefined where there is no record
 */
export function minorSourceFailedOf(record) {
  if (!record || typeof record !== 'object') return undefined;
  const s = /** @type {FedRecord & { economicState?: { incomeSources?: unknown } | null }} */ (record);
  const food = s.economicState?.foodSecurity?.foodRecord, failed = food?.failedSource;
  if (typeof failed !== 'string' || givesBread(failed)) return false;
  const first = (Array.isArray(s.economicState?.incomeSources) ? s.economicState.incomeSources : []).find((row) => row && !row.isCriminal);
  if (FIELD_INCOMES.includes(String(first?.source)) || keeps(s, FIELD_HOUSE)) return true;
  const most = foodSourcesByYield({ ...s, economicState: { ...s.economicState, foodSecurity: { ...s.economicState?.foodSecurity, foodRecord: { ...food, failedSource: null } } } })[0];
  return most !== undefined && most !== failed;
}
