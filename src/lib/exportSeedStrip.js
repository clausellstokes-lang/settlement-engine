/**
 * exportSeedStrip.js — A PERSON'S OWN EXPORT FILES CARRY NO SEED (point 129, decision SEED-3).
 *
 * The owner, 2026-12-01: the seed is engineering, shown to no one, the town's owner
 * included. The two files a person downloads (the Library's "Export JSON" and the
 * Account's "Download JSON") wrote every saved town's seed in full. The account import
 * never used it (accountImport.js: `_seed: undefined`, `seed: null`, and the config's
 * `_seed` scrubbed), so the files drop it at the door and nothing the product reads back
 * is lost.
 *
 * WHAT IS DROPPED, by name, on every settlement a file carries:
 *   - the save entry's `seed` column and its `config._seed`;
 *   - the settlement's `_seed` and its `config._seed`;
 *   - the same two inside every version-history snapshot (a snapshot is a whole
 *     settlement, so it carried the seed beside the live one);
 * and on every campaign: the map's `mapState.seed` and every parked-snapshot member's
 * settlement seeds (`worldState.pausedAdvance.preIntervalUndo`). The account import reads none of these back (a campaign is imported
 * as its member ids and content binding only).
 *
 * WHAT STAYS: everything else, byte for byte. The live store is never touched: the strip
 * is copy-on-write and REFERENCE-IDENTICAL when there is nothing to drop.
 */

import { realmNameOf } from '../domain/display/realmName.js';

const SEED_KEYS = Object.freeze(['seed', '_seed']);

function isPlainRecord(value) {
  return value != null && typeof value === 'object' && !Array.isArray(value);
}

/** Drop the named keys from one record; the same record when none is present. */
function without(record, keys) {
  if (!isPlainRecord(record)) return record;
  if (!keys.some((k) => Object.hasOwn(record, k))) return record;
  const next = { .../** @type {Record<string, unknown>} */ (record) };
  for (const k of keys) delete next[k];
  return next;
}

/**
 * A settlement (live or snapshot) without its seed, nor its config's. Reads every field
 * by DESTRUCTURE (the accountData.js idiom), so the observed-shape register cannot move.
 * @param {unknown} settlement
 * @returns {unknown}
 */
export function settlementWithoutSeed(settlement) {
  if (!isPlainRecord(settlement)) return settlement;
  let next = without(settlement, ['_seed']);
  const { config } = /** @type {Record<string, any>} */ (next);
  const scrubbed = without(config, ['_seed']);
  if (scrubbed !== config) next = { .../** @type {Record<string, unknown>} */ (next), config: scrubbed };
  return next;
}

/** @param {unknown} history @returns {unknown} */
function historyWithoutSeed(history) {
  if (!Array.isArray(history)) return history;
  let moved = false;
  const mapped = history.map((element) => {
    if (!isPlainRecord(element)) return element;
    const { settlement } = /** @type {Record<string, any>} */ (element);
    const scrubbed = settlementWithoutSeed(settlement);
    if (scrubbed === settlement) return element;
    moved = true;
    return { ...element, settlement: scrubbed };
  });
  return moved ? mapped : history;
}

/**
 * One saved-settlement entry (a Library row or an account export entry) as a file
 * carries it: no seed column, no seed on the settlement, its config or its history.
 * @param {unknown} entry
 * @returns {unknown}
 */
export function saveEntryWithoutSeed(entry) {
  if (!isPlainRecord(entry)) return entry;
  /** @type {Record<string, any>} */
  let next = /** @type {Record<string, any>} */ (without(entry, SEED_KEYS));
  const { config, settlement, versionHistory } = next;
  const nextConfig = without(config, ['_seed']);
  const nextSettlement = settlementWithoutSeed(settlement);
  const nextHistory = historyWithoutSeed(versionHistory);
  if (nextConfig !== config) next = { ...next, config: nextConfig };
  if (nextSettlement !== settlement) next = { ...next, settlement: nextSettlement };
  if (nextHistory !== versionHistory) next = { ...next, versionHistory: nextHistory };
  return next;
}

/** A capturePulseSnapshot payload with no seed on any member. @param {unknown} snapshot */
function snapshotWithoutSeed(snapshot) {
  if (!isPlainRecord(snapshot)) return snapshot;
  const { saves, active } = /** @type {Record<string, any>} */ (snapshot);
  let next = /** @type {Record<string, any>} */ (snapshot);
  if (Array.isArray(saves)) {
    let moved = false;
    const mapped = saves.map((member) => {
      const scrubbed = saveEntryWithoutSeed(member);
      if (scrubbed !== member) moved = true;
      return scrubbed;
    });
    if (moved) next = { ...next, saves: mapped };
  }
  const nextActive = saveEntryWithoutSeed(active);
  if (nextActive !== active) next = { ...next, active: nextActive };
  return next;
}

/**
 * One campaign as a file carries it: no map seed, no seed on a parked member (the
 * paused advance's pre-interval undo, the snapshot accountData.js already veils).
 * @param {unknown} campaign
 * @returns {unknown}
 */
export function campaignWithoutSeed(campaign) {
  if (!isPlainRecord(campaign)) return campaign;
  /** @type {Record<string, any>} */
  let next = /** @type {Record<string, any>} */ (campaign);
  const { name, mapState, worldState, instantWorld } = next;
  const printed = realmNameOf(campaign, name);
  if (printed !== name) next = { ...next, name: printed };
  const nextMap = without(mapState, ['seed']);
  if (nextMap !== mapState) next = { ...next, mapState: nextMap };
  const nextRealm = without(instantWorld, ['seed']);
  if (nextRealm !== instantWorld) next = { ...next, instantWorld: nextRealm };
  if (isPlainRecord(worldState)) {
    const { pausedAdvance } = /** @type {Record<string, any>} */ (worldState);
    if (isPlainRecord(pausedAdvance)) {
      const { preIntervalUndo } = /** @type {Record<string, any>} */ (pausedAdvance);
      const nextUndo = snapshotWithoutSeed(preIntervalUndo);
      if (nextUndo !== preIntervalUndo) {
        next = { ...next, worldState: { ...worldState, pausedAdvance: { ...pausedAdvance, preIntervalUndo: nextUndo } } };
      }
    }
  }
  return next;
}
