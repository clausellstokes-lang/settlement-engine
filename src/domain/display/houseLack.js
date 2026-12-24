/**
 * domain/display/houseLack.js: WHAT AN INSTITUTION OF AN OLDER SETTLEMENT LACKS, BY ITS RECORD. A settlement that keeps an account of goods
 * stores the answer (`economicState.supplyMarks`); one saved before has only its gap rows, and this file reads them: the noun of the
 * input that reaches the institution by no road (`gapNounOf`), the ground of its own it has worked out (`sourceGround`) and the line of a
 * failed venture (`ventureLine`). It holds no word of a mark: those are in `supplyShown.js` alone.
 *
 * Below `crisisStoppedRow.js` and `supplyShown.js`, which read it. Pure: no draw, no clock, no write.
 */
import { RESOURCE_CHAINS } from '../../data/goods/chains.js';
import { catalogIdForName } from '../../data/institutionalCatalog.js';
import { CHAIN_INPUTS, CHAIN_RAW_INPUT, chainsOfHouse, houseInputAtHand } from '../facts/houseInputAtHand.js';
import { SOURCE_GROUNDS, isSourceHouse } from '../facts/houseKinds.js';
import { sourceStoryOf, ventureLineText } from '../facts/supplyStory.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { availableNativeResourceKeys, resourceShortageImport } from '../resourceSemantics.js';
import { institutionDisplayNameStraightIn } from './institutionDisplayNameShown.js';
import { resourceDisplayName } from './resourceDisplayName.js';

/**
 * @typedef {{ config?: { [key: string]: unknown } | null, institutions?: ReadonlyArray<{ name?: unknown } | null> | null, [key: string]: unknown } | null | undefined} LackRecord
 * @typedef {{ institution?: unknown, chain?: unknown, kind?: unknown }} GapRow
 */
/** @param {unknown} x @returns {string} */
const str = (x) => (typeof x === 'string' ? x : x == null ? '' : String(x));
/** @param {unknown} x @returns {unknown[]} */
const arr = (x) => (Array.isArray(x) ? x : []);

/**
 * Whether the record answers a chain's input for this house: THE ONE READING the gap's writer reads
 * (`facts/houseInputAtHand.js :: houseInputAtHand`, BAR4-RECORD R1, the chair's K6 of BRIEF-BAR4, vetoable by the owner).
 * This reader searched the record's goods as one text (production, arrivals, EXPORTS, live resources) and so called a
 * sawmill answered by the grove's "Sacred wood" export or by the "Milled lumber" it is said to make, while the record
 * called it short (67 rows in 64 towns of the census's 720): a house's own output never answers its input.
 * @param {LackRecord} s @param {string} chainKey @param {unknown} inst
 */
function inputAnswered(s, chainKey, inst) {
  if (!CHAIN_INPUTS[chainKey]) return true; // a chain this reader cannot name prints nothing (never a rule sentence)
  return houseInputAtHand(/** @type {Parameters<typeof houseInputAtHand>[0]} */ (s), chainKey, /** @type {Parameters<typeof houseInputAtHand>[2]} */ (inst), /** @type {Readonly<Record<string, Parameters<typeof houseInputAtHand>[3]>>} */ (RESOURCE_CHAINS)[chainKey]) !== 'missing';
}

/** @param {{ name?: unknown } | null | undefined} inst @param {unknown} record the record the page is handed (the door) @returns {string} the house as the sentence names it ("the potter"; "the sawmill" of a commercial one) */
export function houseWords(inst, record) {
  // the house's prose name, its rung struck ("Sawmill (commercial)" is the sawmill: BAR4-RECORD R2), as proseHouseName reads it
  const name = str(institutionDisplayNameStraightIn(inst, /** @type {Parameters<typeof institutionDisplayNameStraightIn>[1]} */ (record)) || inst?.name).replace(/^access to (?:an? )?/i, '').replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  return `the ${name.charAt(0).toLowerCase()}${name.slice(1)}`;
}

/**
 * BIRTH-1 (R4): the spent ground of a house that is the source of its material and none of whose own grounds is live, by
 * the Depleted list's own label; '' for any other house, or where it has no spent ground of its own.
 * @param {LackRecord} s @param {{ name?: unknown, catalogId?: unknown } | null | undefined} inst @returns {string}
 */
export function sourceGround(s, inst) {
  const id = str((typeof inst?.catalogId === 'string' && inst.catalogId) || catalogIdForName(str(inst?.name)) || '');
  if (!isSourceHouse(id)) return '';
  // BIRTH-3: the house's own story speaks first: idle on a used-up ground (a mine whose every chain works its spent seam,
  // though iron lies near) reads that ground worked out, by the Depleted list's label
  const told = sourceStoryOf(/** @type {Parameters<typeof sourceStoryOf>[0]} */ (s), /** @type {{ name?: unknown }} */ (inst), resourceShortageImport);
  if (told?.story === 'idle' && told.ground) return str(resourceDisplayName(told.ground));
  if (told?.story === 'abandoned') return '';
  const grounds = SOURCE_GROUNDS[id];
  const config = /** @type {{ nearbyResourcesDepleted?: unknown }} */ (s?.config || {});
  const live = /** @type {string[]} */ (availableNativeResourceKeys(/** @type {Record<string, unknown>} */ (config)));
  if (grounds.some((k) => live.includes(k))) return '';
  const spent = arr(config.nearbyResourcesDepleted).map(str).find((k) => grounds.includes(k));
  if (spent) return str(resourceDisplayName(spent));
  // BIRTH-2 (BR4 (b), BR5): THE GROUND THE HOUSE PROVES, USED UP BY THE SEED, is the house's own ground too: the Depleted
  // list prints it (`ResourcesTab.jsx`), and an idle house reads it worked out by the same label
  const story = sourceStoryOf(/** @type {Parameters<typeof sourceStoryOf>[0]} */ (s), /** @type {{ name?: unknown }} */ (inst), resourceShortageImport);
  return story?.story === 'idle' && story.ground ? str(resourceDisplayName(story.ground)) : '';
}

/**
 * BIRTH-3 (BR8 (2)): the failed venture's one line, as its stored row carries it (the record's own words), or as the leaf
 * words it. @param {import('../facts/supplyStory.js').Venture} v @param {{ name?: unknown }} inst @param {unknown} record @returns {string | null}
 */
export const ventureLine = (v, inst, record) => v.line || ventureLineText(v, houseWords(inst, record));

/** The chain key of a stored row's raw good. @type {ReadonlyMap<string, string>} */
const KEY_OF_RAW = new Map(Object.entries(CHAIN_RAW_INPUT).map(([key, raw]) => [raw, key]));
/** The good a stored row names, as a chain's input is called ("animal hides" -> hides; "peat" as it is). @param {string} raw @returns {string} */
function rowNoun(raw) {
  const spec = KEY_OF_RAW.has(raw) ? CHAIN_INPUTS[/** @type {string} */ (KEY_OF_RAW.get(raw))] : null;
  return spec ? spec.noun : raw.replace(/_/g, ' ').trim();
}

/** @param {string[]} nouns */
const orList = (nouns) => (nouns.length < 2 ? nouns.join('') : `${nouns.slice(0, -1).join(', ')} or ${nouns[nouns.length - 1]}`);

/**
 * The input that does not reach an institution, by its own gap rows; '' where any of its inputs is at hand, or no row names one.
 * @param {LackRecord} s the settlement as this institution's rows alone leave it @param {string} name @param {ReadonlyArray<GapRow>} own its rows
 * @returns {string} "clay", "flax or wool"
 */
export function gapNounOf(s, name, own) {
  const inst = liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (s)).find((i) => i?.name === name) || { name };
  const chains = chainsOfHouse(name, RESOURCE_CHAINS);
  if (chains.some(([key]) => inputAnswered(s, key, inst))) return '';
  const nouns = [...new Set(chains.map(([key]) => CHAIN_INPUTS[key]).filter(Boolean).map((x) => x.noun))];
  if (nouns.length) return orList(nouns);
  // an institution no chain asks: the good its row says is missing
  return orList([...new Set(own.filter((x) => x.kind === 'missing').map((x) => rowNoun(str(x.chain))).filter(Boolean))]);
}
