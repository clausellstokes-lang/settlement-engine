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
import { withoutAges } from '../domain/people/ageStaysHere.js'; // RANKS A: no file carries a person's age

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
  const { config, generationCoherenceReceipt } = /** @type {Record<string, any>} */ (next);
  const scrubbed = without(config, ['_seed']);
  if (scrubbed !== config) next = { .../** @type {Record<string, unknown>} */ (next), config: scrubbed };
  const receipt = receiptWithoutSeed(generationCoherenceReceipt);
  if (receipt !== generationCoherenceReceipt) {
    next = { .../** @type {Record<string, unknown>} */ (next), generationCoherenceReceipt: receipt };
  }
  return next;
}

/**
 * The generation receipt as a file carries it (ruling 129-S4): no `seed`, and the
 * provenance finding on the seed keeps its path and its sentence but not its value.
 * Every other check, judgment and finding travels as it is.
 * @param {unknown} receipt
 * @returns {unknown}
 */
function receiptWithoutSeed(receipt) {
  if (!isPlainRecord(receipt)) return receipt;
  /** @type {Record<string, any>} */
  let next = /** @type {Record<string, any>} */ (without(receipt, ['seed']));
  const { judgments } = next;
  if (Array.isArray(judgments)) {
    let moved = false;
    const mapped = judgments.map((judgment) => {
      if (!isPlainRecord(judgment)) return judgment;
      const { evidence } = /** @type {Record<string, any>} */ (judgment);
      if (!Array.isArray(evidence)) return judgment;
      let hit = false;
      const kept = evidence.map((row) => {
        if (!isPlainRecord(row)) return row;
        const { path } = /** @type {Record<string, any>} */ (row);
        if (path !== 'seed' || !Object.hasOwn(row, 'evidence')) return row;
        hit = true;
        return without(row, ['evidence']);
      });
      if (!hit) return judgment;
      moved = true;
      return { ...judgment, evidence: kept };
    });
    if (moved) next = { ...next, judgments: mapped };
  }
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
    /** @type {Record<string, any>} */
    let nextWorld = /** @type {Record<string, any>} */ (without(worldState, ['rngSeed']));
    const { pausedAdvance } = nextWorld;
    if (isPlainRecord(pausedAdvance)) {
      const { preIntervalUndo } = /** @type {Record<string, any>} */ (pausedAdvance);
      const nextUndo = snapshotWithoutSeed(preIntervalUndo);
      if (nextUndo !== preIntervalUndo) {
        nextWorld = { ...nextWorld, pausedAdvance: { ...pausedAdvance, preIntervalUndo: nextUndo } };
      }
    }
    if (nextWorld !== worldState) next = { ...next, worldState: nextWorld };
  }
  return next;
}

// ── THE VALUE BAR (ruling 129-S4) ─────────────────────────────────────────────
// A key list cannot be the whole bar: a seed's VALUE also travels inside composite strings
// a record keeps (a realm's provisional ids, the pulse's stream name). So after the key strip
// every string a file carries is searched for every seed value the exported records hold, and
// each occurrence IN A COMPOSITE FORM is replaced by one opaque token per distinct value
// (`redacted-<n>`), the same token wherever that value appeared, so equal strings stay equal.
//
// ⛔ ONLY WHERE A SEED SITS AS A SEED (ruling 129-S16 (1)). A realm made before the cut could
// carry a seed a DM TYPED as an ordinary word; rewriting that word inside every string mangled
// his own prose and names ("Beds for redacted-24 on the road."). The forms below are the only
// places a seed is carried inside a longer string; anything else is the DM's text and is left
// as he wrote it:
//   iw::<seed>::<n>              a realm's provisional ids (members, neighbour links)
//   iw_<seed>_<n>                the same ids as the regional graph spells them
//   world-pulse:iw::<seed>::<n>  the pulse stream (contains the first form)
//   <seed>::iw<n>, <seed>::map   the member and map seed forms (also dropped by the key strip)
const COMPOSITE_PREFIXES = ['iw::', 'iw_'];
const REALM_MEMBER_SEED = /^(.+)::iw\d+(?:::retry\d+)?$/;

/**
 * The one pattern that finds `seed` where it sits as a seed: after a composite prefix and before
 * `::`, `_` or the end, or at the start of a member or map seed form. Group 1 is the prefix kept.
 * @param {string} seed
 * @returns {RegExp}
 */
function compositeFormsOf(seed) {
  const s = seed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const prefixes = COMPOSITE_PREFIXES.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return new RegExp(`(${prefixes})${s}(?=::|_|$)|^()${s}(?=::iw\\d|::map$)`, 'g');
}

/** @param {unknown} value @param {Set<string>} into */
function addSeed(value, into) {
  if (typeof value === 'number' && Number.isFinite(value)) value = String(value);
  if (typeof value !== 'string' || value === '') return;
  into.add(value);
  const realm = REALM_MEMBER_SEED.exec(value);
  if (realm) into.add(realm[1]);
}

/** @param {unknown} settlement @param {Set<string>} into */
function collectSettlementSeeds(settlement, into) {
  if (!isPlainRecord(settlement)) return;
  const { _seed, config, generationCoherenceReceipt } = /** @type {Record<string, any>} */ (settlement);
  addSeed(_seed, into);
  if (isPlainRecord(config)) addSeed(/** @type {Record<string, any>} */ (config)._seed, into);
  if (isPlainRecord(generationCoherenceReceipt)) addSeed(/** @type {Record<string, any>} */ (generationCoherenceReceipt).seed, into);
}

/** @param {unknown} entry @param {Set<string>} into */
function collectEntrySeeds(entry, into) {
  if (!isPlainRecord(entry)) return;
  const { seed, config, settlement, versionHistory } = /** @type {Record<string, any>} */ (entry);
  addSeed(seed, into);
  if (isPlainRecord(config)) addSeed(/** @type {Record<string, any>} */ (config)._seed, into);
  collectSettlementSeeds(settlement, into);
  if (Array.isArray(versionHistory)) {
    for (const snap of versionHistory) {
      if (isPlainRecord(snap)) collectSettlementSeeds(/** @type {Record<string, any>} */ (snap).settlement, into);
    }
  }
}

/** @param {unknown} campaign @param {Set<string>} into */
function collectCampaignSeeds(campaign, into) {
  if (!isPlainRecord(campaign)) return;
  const { mapState, instantWorld, worldState } = /** @type {Record<string, any>} */ (campaign);
  if (isPlainRecord(mapState)) addSeed(/** @type {Record<string, any>} */ (mapState).seed, into);
  if (isPlainRecord(instantWorld)) addSeed(/** @type {Record<string, any>} */ (instantWorld).seed, into);
  if (isPlainRecord(worldState)) {
    const { pausedAdvance } = /** @type {Record<string, any>} */ (worldState);
    if (isPlainRecord(pausedAdvance)) {
      const { preIntervalUndo } = /** @type {Record<string, any>} */ (pausedAdvance);
      if (isPlainRecord(preIntervalUndo)) {
        const { saves, active } = /** @type {Record<string, any>} */ (preIntervalUndo);
        if (Array.isArray(saves)) for (const member of saves) collectEntrySeeds(member, into);
        collectEntrySeeds(active, into);
      }
    }
  }
}

/**
 * Replace every seed value inside every string of `value` (copy-on-write; the same
 * reference back where nothing moved).
 * @param {unknown} value
 * @param {Array<[string, string, RegExp]>} long seed -> token, with the seed's composite forms, longest first
 * @returns {unknown}
 */
function redactValues(value, long) {
  if (typeof value === 'string') {
    let out = value;
    for (const [seed, token, composite] of long) if (out.includes(seed)) out = out.replace(composite, (whole, prefix) => `${prefix || ''}${token}`);
    return out;
  }
  if (Array.isArray(value)) {
    let moved = false;
    const mapped = value.map((item) => {
      const next = redactValues(item, long);
      if (next !== item) moved = true;
      return next;
    });
    return moved ? mapped : value;
  }
  if (isPlainRecord(value)) {
    /** @type {Record<string, unknown> | null} */
    let next = null;
    for (const [key, item] of Object.entries(/** @type {Record<string, unknown>} */ (value))) {
      const redacted = redactValues(item, long);
      if (redacted !== item) {
        next = next || { .../** @type {Record<string, unknown>} */ (value) };
        next[key] = redacted;
      }
    }
    return next || value;
  }
  return value;
}

/**
 * THE TWO FILES' ONE DOOR: the saved towns and the campaigns a file carries, with every seed
 * key dropped and every seed value the exported records hold redacted wherever it travels; and no person's age
 * (`domain/people/ageStaysHere.js`).
 * @param {{ saves?: unknown[], campaigns?: unknown[] }} parts
 * @returns {{ saves: unknown[], campaigns: unknown[] }}
 */
export function filesWithoutSeeds({ saves = [], campaigns = [] } = {}) {
  /** @type {Set<string>} */
  const seeds = new Set();
  for (const entry of saves) collectEntrySeeds(entry, seeds);
  for (const campaign of campaigns) collectCampaignSeeds(campaign, seeds);
  /** @type {Array<[string, string, RegExp]>} */
  const long = [...seeds]
    .sort((a, b) => b.length - a.length || (a < b ? -1 : a > b ? 1 : 0))
    .map((seed, i) => [seed, `redacted-${i + 1}`, compositeFormsOf(seed)]);
  const strippedSaves = withoutAges(saves.map(saveEntryWithoutSeed));
  const strippedCampaigns = withoutAges(campaigns.map(campaignWithoutSeed));
  if (long.length === 0) return { saves: strippedSaves, campaigns: strippedCampaigns };
  return {
    saves: strippedSaves.map((entry) => redactValues(entry, long)),
    campaigns: strippedCampaigns.map((campaign) => redactValues(campaign, long)),
  };
}
