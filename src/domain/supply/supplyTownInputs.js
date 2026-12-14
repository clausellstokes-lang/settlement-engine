/**
 * domain/supply/supplyTownInputs.js: THE ADAPTER FROM A STORED TOWN TO THE ACCOUNT'S PLAIN INPUT (SUPPLY ACCOUNT 1; the
 * chair's ruling on A0 and A0b). The generator will later hand the same values from its own state; this reads them out of
 * a town as stored today, by the record's own readers and never by a likeness of names.
 *
 *   tier     the record's tier.
 *   houses   each row of `institutions`, by its `catalogId`, else by its EXACT name (`catalogIdForName`); a row that is
 *            neither stands as `unresolved:<name>` (the account counts it with no recipe). `stopped` where the row's
 *            effective status is not active (`entities/status.js`) or a siege stops it (`facts/tradeAtWork.js ::
 *            houseStoppedBySiege`); else `work`. An id twice is one house, stopped if either row is.
 *   grounds  the native roster and its depletion sidecar (`resourceSemantics.js :: nativeResourceConditionRecords`): sound
 *            or spent; a spent ground is `lifted` where a line on it (`resourceKey`) holds a magic note and stands
 *            magically sustained, `liftedInPart` where the line holds a note and does not.
 *   place    `water:river` or `water:coast` (`facts/water.js :: waterOf`), `route:<route>`, `terrain:<class>`.
 *   road     OPEN where magical trade stands (one of the four exact ids, magic not dead); under a siege (`config.stressTypes`
 *            or `intendedStressTypes`), open at a port (by sea), else closed; on an isolated route, open where a poor road
 *            reaches (`facts/tradeReach.js :: minorRoutesReach`), else closed; else open.
 *   food     from `economicState.foodSecurity.foodRecord`: `over` where `foodSurplus.js :: offersFoodSurplus` holds;
 *            `short` where a gap remains (famine, deficit, import dependent, pressured) or ordinary supply brings food in
 *            (`normalImportPct` above zero); else `fed`. A record with no food record is refused (it throws).
 *   listed   UNIT X (E-105 point 4 (c) (v)): the carried goods the record's export list names (`economicState.primaryExports`),
 *            each name read by the laws' own `goodsOfListName` (the goods' table letter for letter, a code's trailing mark
 *            struck); a service, a condition, a class name or a name the table does not resolve is not handed on.
 *   factionWants  LIST P (the chair, 18:28 UTC): the labels the engine's demand pass chose, read from the record's own field
 *            `economicState.factionWants` alone (its strings, sorted, once each); a record without the field hands on none.
 *            Never read from a trade list, never derived.
 *
 * Pure: no randomness, no clock, no write; the same record gives the same bytes (every list sorted).
 */
import { catalogIdForName } from '../../data/institutionalCatalog.js';
import { nativeResourceConditionRecords } from '../resourceSemantics.js';
import { minorRoutesReach } from '../facts/tradeReach.js';
import { isTradeRouteDisconnected } from '../tradeRouteSemantics.js';
import { terrainClassOf, tradeRouteOf } from '../facts/terrain.js';
import { waterOf } from '../facts/water.js';
import { offersFoodSurplus } from '../foodSurplus.js';
import { effectiveStatus, STATUS_ACTIVE } from '../entities/status.js';
import { houseStoppedBySiege } from '../facts/tradeAtWork.js';
import { SUPPLY_GOODS, CARRIED_KINDS } from '../../data/supplyGoods.js';
import { goodsOfListName } from './supplyLaws.js';
import { chainMagicallySustained } from '../magicReliance.js';

/** THE HOUSES OF MAGICAL TRADE, by exact catalogue id (the chair's ruling (d) on A0: never by fragments of names). */
export const MAGICAL_TRADE_IDS = Object.freeze(['airship_docking_high_magic', 'planar_embassy', 'planar_traders', 'teleportation_circle']);

/** The bands of the food record where a gap remains. */
const GAP_BANDS = Object.freeze(['famine', 'deficit', 'importDependent', 'pressured']);

/**
 * The fields of a stored town this adapter reads, each as loose as the record keeps it and narrowed where it is read.
 * @typedef {{
 *   tier?: unknown, institutions?: unknown, terrain?: unknown, tradeRouteAccess?: unknown,
 *   config?: Record<string, unknown> | null, economicState?: Record<string, unknown> | null,
 *   resourceAnalysis?: { terrain?: unknown } | null,
 * }} StoredTown
 */

/** @param {unknown} v @returns {unknown[]} */
const arr = (v) => (Array.isArray(v) ? v : []);
/** @param {string} x @param {string} y */
const byCode = (x, y) => (x < y ? -1 : x > y ? 1 : 0);

/**
 * The account's input, read from a stored town.
 * @param {unknown} record a settlement record as stored
 * @returns {{ input: import('./supplyAccount.js').SupplyTownInput, unresolved: string[] }}
 */
export function supplyTownInputs(record) {
  const r = /** @type {StoredTown} */ (record && typeof record === 'object' ? record : {});
  /** @type {Record<string, unknown>} */
  const config = r.config && typeof r.config === 'object' ? r.config : {};
  /** @type {Record<string, unknown>} */
  const econ = r.economicState && typeof r.economicState === 'object' ? r.economicState : {};
  const tier = /** @type {import('./supplyAccount.js').Tier} */ (String(r.tier ?? ''));

  /** @type {Map<string, 'work' | 'stopped'>} */
  const at = new Map();
  /** @type {string[]} */
  const unresolved = [];
  for (const row of arr(r.institutions)) {
    if (!row || typeof row !== 'object') continue;
    const rec = /** @type {{ name?: unknown, catalogId?: unknown }} */ (row);
    const name = String(rec.name ?? '');
    const resolved = (typeof rec.catalogId === 'string' && rec.catalogId) || catalogIdForName(name);
    const id = resolved || `unresolved:${name}`;
    if (!resolved) unresolved.push(name);
    const stopped = effectiveStatus(row) !== STATUS_ACTIVE || houseStoppedBySiege(r, row);
    at.set(id, at.get(id) === 'stopped' || stopped ? 'stopped' : 'work');
  }
  const houses = [...at.keys()].sort(byCode).map((id) => ({ id, at: /** @type {'work' | 'stopped'} */ (at.get(id)) }));

  const lines = /** @type {Array<Record<string, unknown>>} */ (arr(econ.activeChains).filter((l) => l && typeof l === 'object'));
  const grounds = nativeResourceConditionRecords(config).map((g) => {
    if (g.condition !== 'depleted') return { key: g.key, state: /** @type {const} */ ('sound') };
    const magic = lines.filter((l) => l.resourceKey === g.key && l.magicNote);
    if (magic.length === 0) return { key: g.key, state: /** @type {const} */ ('spent') };
    return { key: g.key, state: magic.some(chainMagicallySustained) ? /** @type {const} */ ('lifted') : /** @type {const} */ ('liftedInPart') };
  }).sort((x, y) => byCode(x.key, y.key));

  const route = tradeRouteOf(r);
  const water = waterOf(r);
  const terrain = terrainClassOf(r);
  const place = [
    ...(water.river ? ['water:river'] : []), ...(water.coast ? ['water:coast'] : []),
    ...(route ? [`route:${route}`] : []), ...(terrain ? [`terrain:${terrain}`] : []),
  ].sort(byCode);

  const stresses = [...arr(config.stressTypes), ...arr(config.intendedStressTypes)];
  const siege = stresses.includes('under_siege');
  const magicalTrade = config.magicExists !== false && houses.some((h) => MAGICAL_TRADE_IDS.includes(h.id));
  let road = /** @type {'open' | 'closed'} */ ('open');
  if (magicalTrade) road = 'open';
  else if (siege) road = route === 'port' ? 'open' : 'closed';
  else if (isTradeRouteDisconnected(route)) road = minorRoutesReach({ route, tier, siege }) ? 'open' : 'closed';

  const fr = econ.foodSecurity && typeof econ.foodSecurity === 'object' ? /** @type {Record<string, unknown>} */ (econ.foodSecurity).foodRecord : null;
  // THE FOOD RECORD IS REQUIRED (the chair's ruling of 07:58 UTC, point 6: no record of the 722 lacks one), as the account requires `food`.
  if (!fr || typeof fr !== 'object') throw new Error('supplyTownInputs: the record keeps no food record (economicState.foodSecurity.foodRecord)');
  let food = /** @type {'over' | 'short' | 'fed'} */ ('fed');
  const foodRecord = /** @type {{ growsMoreThanEats?: boolean, band?: string, normalImportPct?: unknown }} */ (fr);
  if (offersFoodSurplus(foodRecord)) food = 'over';
  else if (GAP_BANDS.includes(String(foodRecord.band)) || Number(foodRecord.normalImportPct) > 0) food = 'short';

  /** @type {Set<string>} */
  const listed = new Set();
  for (const n of arr(econ.primaryExports)) {
    if (typeof n !== 'string') continue;
    for (const k of goodsOfListName(n) || []) {
      const g = SUPPLY_GOODS[k];
      if (g && g.class !== true && CARRIED_KINDS.includes(g.kind)) listed.add(k);
    }
  }

  const factionWants = [...new Set(arr(econ.factionWants).filter((n) => typeof n === 'string'))].sort(byCode);

  return { input: { tier, houses, grounds, place, road, food, listed: [...listed].sort(byCode), factionWants }, unresolved: [...new Set(unresolved)].sort(byCode) };
}
