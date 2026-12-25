/**
 * domain/editKit/ready/founding.js: THE FOUNDING'S READY TEXTS (QUILLS 2, pool 3). Its own writer (narrativeGenerator.js ::
 * genArrivalDetail) is asked again, line by line, and the house's own lines (data/readyLines/founding.js) stand after what it says.
 *
 * ONE FIELD A PICK (the owner, 2026-12-22, about 16:00 UTC: each field has its own five): a pick fills the field it was asked for and
 * nothing else, so an origin is offered only where it agrees with the founder that stands, and a founder with the origin that stands.
 */
import { genArrivalDetail } from '../../../generators/narrativeGenerator.js';
import { FOUNDER_PURPOSE, NAMES_A_FOUNDER, ORIGIN_AGENT_KINDS, ORIGIN_PURPOSE_ADMITS, founderAgrees } from '../../../generators/narrative/foundingRowAdmits.js';
import { deriveHistoryChallengeRoute } from '../../../generators/history/historyRouteContext.js';
import { resolvePrimaryStress } from '../../../generators/stressPriority.js';
import { TERRAIN_NARRATIVE_HOOKS } from '../../../data/narrativeData.js';
import {
  FOUNDED_BY_LINES, FOUNDING_NOTE_LINES, FOUNDING_REASON_LINES, INITIAL_CHALLENGE_LINES, OVERCOMING_LINES,
} from '../../../data/readyLines/founding.js';
import { FOUNDER_KIND } from '../../facts/founder.js'; import { asThePoolsSpell } from '../../display/poolSpelling.js';
import { resolveTerrain } from '../../resolveTerrain.js';
import { migrationDirectionOfConfig } from '../../migrationDirection.js';
import { pastOf } from './past.js';
import { asWords, linesHere, saidOver } from './handful.js';

/** @typedef {string | { text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string>, kind?: string, one?: string, purpose?: string, refuses?: ReadonlyArray<string> }} Row */
/** @typedef {Readonly<Record<string, ReadonlyArray<Row>>>} Table */

const LINES = Object.freeze(['reason', 'foundedBy', 'initialChallenge', 'overcoming', 'stressNote']);

/**
 * The forge's origins that tell of a founder of their own (foundingRowAdmits.js :: NAMES_A_FOUNDER), each with whom it tells of: the
 * `one` of the founder rows that can be that founder. An origin of that list which is not here agrees with no founder of the table.
 * @type {Readonly<Record<string, string>>}
 */
const TOLD_IN_ORIGIN = Object.freeze({
  [TERRAIN_NARRATIVE_HOOKS.river[4]]: 'a family',
  [TERRAIN_NARRATIVE_HOOKS.port[4]]: 'a family',
  [TERRAIN_NARRATIVE_HOOKS.isolated[5]]: 'a family',
  [TERRAIN_NARRATIVE_HOOKS.isolated[4]]: 'families',
  [TERRAIN_NARRATIVE_HOOKS.isolated[0]]: 'hermits',
  [TERRAIN_NARRATIVE_HOOKS.road[4]]: 'soldiers',
  [TERRAIN_NARRATIVE_HOOKS.plains[4]]: 'soldiers',
  [TERRAIN_NARRATIVE_HOOKS.road[5]]: 'a healer',
  [TERRAIN_NARRATIVE_HOOKS.plains[1]]: 'a noble',
  [TERRAIN_NARRATIVE_HOOKS.forest[3]]: 'a noble',
  [TERRAIN_NARRATIVE_HOOKS.crossroads[4]]: 'a merchant',
  'was established on farmland that three generations of the same family refused to sell, and eventually others settled around them': 'a family',
  'began when a failed soldier received a land grant and discovered the soil was worth more than any battlefield': 'a soldier',
  'began when a merchant realized the local sheep produced finer wool than anything available on the open market': 'a merchant',
  'was established to control a salt deposit that the local lord considered more valuable than the surrounding farmland combined': 'a noble',
  'was founded when a group of skilled artisans pooled resources to build a permanent workshop district away from guild restrictions': 'artisans',
});

/** Every row of a table by its text. @param {Table} table @returns {ReadonlyMap<string, Exclude<Row, string>>} */
const byText = (table) => new Map(Object.values(table).flat().map((row) => (typeof row === 'string' ? [row, { text: row }] : [row.text, row])));
const REASONS = byText(FOUNDING_REASON_LINES);
const FOUNDERS = byText(FOUNDED_BY_LINES);

/**
 * Can this origin and this founder both be? The forge's own rule for the forge's own pair; the tables' kinds where either is a line of theirs.
 * @param {string|null|undefined} said @param {string|null|undefined} foundedBy @returns {boolean}
 */
function bothCanBe(said, foundedBy) {
  if (!said || !foundedBy) return true;
  const reason = asThePoolsSpell(said), by = asThePoolsSpell(foundedBy.trim());
  const mine = REASONS.get(reason);
  const founder = FOUNDERS.get(by);
  if (!mine && !founder) return founderAgrees(reason, by);
  const kind = founder?.kind ?? FOUNDER_KIND[by] ?? 'other';
  const purpose = founder ? founder.purpose : FOUNDER_PURPOSE[by];
  if (mine) return ![kind, purpose].some((is) => is && mine.refuses?.includes(is));
  if (NAMES_A_FOUNDER.has(reason)) return Boolean(founder?.one) && TOLD_IN_ORIGIN[reason] === founder?.one;
  const kinds = ORIGIN_AGENT_KINDS[reason];
  const purposes = ORIGIN_PURPOSE_ADMITS[reason];
  return (!kinds || kinds.includes(kind)) && (!purposes || !purpose || purposes.includes(purpose));
}

/** The key of the pool the forge takes an origin from (genArrivalDetail). @param {any} config @param {string} route */
function reasonKey(config, route) {
  const terrain = resolveTerrain(config);
  const at = terrain === 'riverside' ? 'river' : terrain === 'coastal' ? 'port' : String(terrain);
  return [at, route].find((key) => Object.hasOwn(TERRAIN_NARRATIVE_HOOKS, key)) ?? 'isolated';
}

/** @param {import('./index.js').Asked} asked @returns {import('./handful.js').Ready[]} */
export function ready({ settlement, houses, address, field }) {
  const founding = settlement.history?.founding;
  const line = String(field[0]);
  if (!founding || !LINES.includes(line)) return [];
  const { worldLaw, context, config } = pastOf(settlement, houses, 'events');
  // the note of a crisis is chosen by the seed the config carries, every other line by the stream
  const said = saidOver(`${config._seed}::ready::${address}`, 90, (seed) => /** @type {any} */ (genArrivalDetail(/** @type {any} */ ({ ...config, _seed: seed }), /** @type {any} */ (context), /** @type {any} */ (worldLaw)))[line]);

  const route = config.tradeRouteAccess || 'road';
  const own = (/** @type {Table} */ table, /** @type {string[]} */ ...keys) => keys.flatMap((key) => linesHere(settlement, Object.hasOwn(table, key) ? table[key] : [], `founding.${line}.${key}`));
  const keyOr = (/** @type {Table} */ table, /** @type {unknown} */ key, /** @type {string} */ other) => (typeof key === 'string' && Object.hasOwn(table, key) ? key : other);

  if (line === 'reason') {
    return asWords(field, [...said, ...own(FOUNDING_REASON_LINES, reasonKey(config, route), 'any')].filter((reason) => bothCanBe(reason, founding.foundedBy)));
  }
  if (line === 'foundedBy') {
    return asWords(field, [...said, ...own(FOUNDED_BY_LINES, String(settlement.tier), 'any')].filter((by) => bothCanBe(founding.reason, by)));
  }
  if (line === 'initialChallenge') {
    const at = keyOr(INITIAL_CHALLENGE_LINES, deriveHistoryChallengeRoute(route, /** @type {any} */ (worldLaw)), 'road');
    return asWords(field, [...said, ...own(INITIAL_CHALLENGE_LINES, at, 'any')]);
  }
  if (line === 'overcoming') {
    const at = keyOr(OVERCOMING_LINES, /** @type {any} */ (context)?.prosperity, 'Moderate');
    return asWords(field, [...said, ...own(OVERCOMING_LINES, at, 'any')]);
  }
  const crisis = resolvePrimaryStress(config.stressTypes?.length ? config.stressTypes : config.stressType ? [config.stressType] : []);
  if (!crisis) return asWords(field, said);
  return asWords(field, [...said, ...own(FOUNDING_NOTE_LINES, crisis === 'mass_migration' && migrationDirectionOfConfig(config) === 'departures' ? 'departures' : crisis)]);
}
