/**
 * domain/settlementId.js — THE ID A SETTLEMENT RECORD DERIVES (point 124c, unit K6; moved verbatim out of
 * `normalizeSettlement.js`, which stamps it at step 2 where a record holds none).
 *
 * A LEAF, imports nothing: it is read by the normalize (lazy), by the persisted draft's adoption (`store/persistMerge.js`,
 * eager) and by the town's rename (`townRename.js`, eager), so the id a record is given is ONE rule wherever it is given,
 * and the eager readers do not carry the normalize's migration closure.
 *
 *   derivedSettlementIdOf(record)  `idFromSeed(_seed)` where the record holds a seed, else `contentId(record)`: the
 *                                  normalize's step 2, exactly. `contentId` HASHES THE NAME, so it must be taken before a
 *                                  rename and stored (K6), never re-derived after.
 * Pure: no randomness, no clock, no write.
 */

/**
 * Hash a seed string into a stable, opaque id. Same seed → same id.
 * Not cryptographically strong — just a deterministic short identifier
 * that survives reruns of the same seed.
 * @param {unknown} seed
 * @returns {string}
 */
export function idFromSeed(seed) {
  const s = String(seed);
  let h1 = 0x811c9dc5; // FNV-1a 32-bit offset basis
  for (let i = 0; i < s.length; i++) {
    h1 ^= s.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193) >>> 0;
  }
  // 8 hex chars from h1, then mix forward for 8 more so collisions are rare.
  let h2 = h1 ^ 0xdeadbeef;
  for (let i = 0; i < s.length; i++) {
    h2 ^= s.charCodeAt(i) << ((i % 4) * 8);
    h2 = Math.imul(h2, 0x01000193) >>> 0;
  }
  const part1 = h1.toString(16).padStart(8, '0');
  const part2 = h2.toString(16).padStart(8, '0');
  return `s_${part1}${part2}`;
}

/**
 * A rename-STABLE structural fingerprint of a settlement's identifying content.
 * Folds in the SHAPE of the sub-collections (counts) rather than any display
 * name, so two settlements that differ in composition get distinct fingerprints
 * WITHOUT the fingerprint moving when a name is edited. This is the
 * disambiguating entropy contentId adds to the {tier, population} core: it
 * separates two genuinely-different id-less settlements that happen to share a
 * name/tier/population, while a pure rename leaves it unchanged.
 *
 * Only lengths (not contents) are read so the fingerprint stays cheap and does
 * not drift when e.g. an NPC inside the list is renamed — it moves only when the
 * settlement's structural composition actually changes.
 * @param {Record<string, unknown> | null | undefined} s
 * @returns {number[]}
 */
function structuralFingerprint(s) {
  /** @param {unknown} v @returns {number} */
  const len = (v) => (Array.isArray(v) ? v.length : 0);
  const holder = /** @type {{ npcs?: unknown, institutions?: unknown, powerStructure?: { factions?: unknown }, factions?: unknown, neighbourNetwork?: unknown, history?: { historicalEvents?: unknown }, config?: { nearbyResources?: unknown } } | null | undefined} */ (s);
  return [
    len(holder?.npcs),
    len(holder?.institutions),
    len(holder?.powerStructure?.factions),
    len(holder?.neighbourNetwork),
    len(holder?.history?.historicalEvents),
    len(holder?.config?.nearbyResources),
  ];
}

// Deterministic fallback id for settlements lacking BOTH an id and a _seed (rare —
// imported / mock data). Derived from identifying content via idFromSeed so the same
// settlement always normalizes to the same id. Math.random here produced a fresh id
// on every load, violating this file's idempotency contract
// (normalize(normalize(s)) === normalize(s)).
//
// DISAMBIGUATION: the payload is {name, tier, population} PLUS a rename-stable
// structural fingerprint (sub-collection counts). Two DISTINCT id-less settlements
// that share name/tier/population but differ in composition now get DISTINCT ids
// (the finding's collision), while a pure rename still shifts only the name term —
// the structural fingerprint (and thus the bulk of the identity) is unchanged, so
// the id stays as stable as a content hash can be against renames. A settlement
// with a real id or _seed never reaches here, so the blast radius is imported/mock
// data only.
/**
 * @param {Record<string, unknown> | null | undefined} settlement
 * @returns {string}
 */
export function contentId(settlement) {
  return idFromSeed(JSON.stringify({
    name: settlement?.name ?? null,
    tier: settlement?.tier ?? null,
    population: settlement?.population ?? null,
    fingerprint: structuralFingerprint(settlement),
  }));
}

/**
 * The id the normalize stamps on a record that holds none: its seed's where it holds one, else its content's.
 * @param {Record<string, unknown> | null | undefined} settlement
 * @returns {string}
 */
export function derivedSettlementIdOf(settlement) {
  return settlement?._seed ? idFromSeed(settlement._seed) : contentId(settlement);
}
