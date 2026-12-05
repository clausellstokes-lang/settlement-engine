/**
 * domain/normalizeSettlement.js — Compatibility adapter between the
 * legacy settlement shape and the canonical schema in settlement.schema.js.
 *
 * Design contract:
 *
 *   - Pure function. No mutation of input. Returns a new object.
 *   - Idempotent: normalize(normalize(s)) === normalize(s) for all valid s.
 *   - Tolerant: missing fields default to safe values; unknown fields pass
 *     through untouched (forward compatibility).
 *   - Lossless on round-trip with `denormalizeSettlement`: any field that
 *     gets renamed in `normalize` is restored to its legacy alias by the
 *     reverse adapter, so legacy consumers keep reading the same field.
 *   - Cheap. This runs at save / load / PDF / AI boundaries. O(n) over
 *     settlement size, no deep traversal of nested generator output.
 *
 * Current behavior (Phase 6 / Tier 1.3):
 *
 *   1. Stamps version fields if absent (schemaVersion, simulationVersion,
 *      generatorVersion). Existing values are preserved — never overwritten.
 *      ⛔ A LOAD NEVER STAMPS THE CURRENT ENGINE (GUARD, R24j 2): a record with no
 *      `generatorVersion` is given LEGACY_GENERATOR_VERSION, because the current
 *      version is written at BIRTH alone (assembleSettlement.js) and a stored place
 *      is re-derived only by the engine that bore it.
 *
 *   2. Stamps `id` if absent. Deterministic from `_seed` when available
 *      (so the same seed always produces the same id); falls back to a
 *      random uuid-like for non-seeded settlements.
 *
 *   3. Resolves duplicate field names (FIELD_ALIASES from the schema
 *      file). For `stressors`, reads from any of `stressors / stress /
 *      stresses / stressTypes` and writes the unified value to
 *      `stressors`. Legacy aliases are PRESERVED, not deleted, so any
 *      code still reading the old name keeps working.
 *
 *   4. Defaults canonical containers that future consumers expect:
 *      `activeConditions`, `simulationTrace`, `aiOverlays` default to
 *      empty arrays if absent. `userCanon` defaults to {}.
 *
 *   5. Does NOT yet restructure into the nested target shape
 *      (`identity`, `geography`, etc.). That migration is deferred until
 *      consumers are ready in a future iteration. Today the adapter is
 *      purely additive — every legacy field stays where it is.
 *
 *   6. Gives every power the word its stored share reads (POWER WORDS P2:
 *      `factions/powerBands.js :: withPowerWordsOfShares`), copied on write; a
 *      family not wholly of numeric shares (the old save shape) is untouched.
 *      The word only: no stored sentence is rewritten at load.
 *
 * Future behavior (deferred):
 *   - Lift name/tier/culture/genre into `identity` substructure.
 *   - Promote `spatialLayout.terrain`, `resourceAnalysis.terrain`, and
 *     `config.terrain` into a unified `geography`.
 *   - Schema-version-aware migrations for v1→v2 etc.
 */

import {
  SCHEMA_VERSION,
  SIMULATION_VERSION,
  LEGACY_GENERATOR_VERSION,
  FIELD_ALIASES,
} from './settlement.schema.js';
import { migrateSettlementToLatest } from './settlementMigrations.js';
import { contentId, derivedSettlementIdOf } from './settlementId.js';
import { withPowerWordsOfShares } from './factions/powerBands.js';

// THE ID's DERIVATION LIVES IN ITS OWN LEAF (point 124c K6): `./settlementId.js`, read here, by the persisted draft's
// adoption (`store/persistMerge.js`) and by the town's rename (`townRename.js`), so the three stamp one id by one rule.

/**
 * Resolve a canonical field value by checking the canonical key first,
 * then each declared alias. Returns the first defined value found.
 * @param {Record<string, unknown>} settlement
 * @param {string} canonicalKey
 * @returns {unknown}
 */
function resolveAliased(settlement, canonicalKey) {
  if (settlement[canonicalKey] !== undefined) return settlement[canonicalKey];
  /** @type {readonly string[]} */
  // FIELD_ALIASES is a frozen literal without an index signature; typing it Record<string, string[]> belongs in settlement.schema.js
  const aliases = /** @type {Record<string, string[]>} */ (FIELD_ALIASES)[canonicalKey] || [];
  for (const alias of aliases) {
    if (settlement[alias] !== undefined) return settlement[alias];
  }
  return undefined;
}

/**
 * Convert a settlement (any shape — legacy, partially-canonical, fully
 * canonical) into a canonical settlement.
 *
 * @param {Record<string, unknown> | null | undefined} settlement
 * @returns {Record<string, unknown>} New object — input is not mutated.
 */
export function normalizeSettlement(settlement) {
  if (!settlement || typeof settlement !== 'object') {
    // Defensive — callers should never pass nullish, but if they do we
    // return a minimal valid canonical shape rather than crashing.
    return {
      schemaVersion:     SCHEMA_VERSION,
      simulationVersion: SIMULATION_VERSION,
      generatorVersion:  LEGACY_GENERATOR_VERSION,
      id:                contentId(settlement),
      activeConditions:  [],
      simulationTrace:   [],
      aiOverlays:        [],
      userCanon:         {},
    };
  }

  const out = { ...settlement };

  // ── 1. Version stamps ─────────────────────────────────────────────────
  // Do NOT pre-stamp schemaVersion: a versionless legacy save must enter the
  // migration chain at version 0 (currentVersion() treats missing/null as 0) so
  // every from:0 migration runs. The chain assigns the final schemaVersion in
  // step 5; stamping it here would make migrateSettlementToLatest skip all
  // migrations. simulation/generator versions are unrelated to migrations.
  // GUARD (R24j 2): a stampless record is given the LEGACY engine, never the
  // current one; only a birth (assembleSettlement.js) writes the current version.
  if (out.simulationVersion == null) out.simulationVersion = SIMULATION_VERSION;
  if (out.generatorVersion  == null) out.generatorVersion  = LEGACY_GENERATOR_VERSION;

  // ── 2. Stable id ──────────────────────────────────────────────────────
  if (!out.id) {
    out.id = derivedSettlementIdOf(out);
  }

  // ── 3. Resolve aliased fields ─────────────────────────────────────────
  // For every alias group, write to the canonical key (if any alias has
  // a value). Aliases are PRESERVED on the output so legacy consumers
  // still read the same field they always did.
  for (const canonical of Object.keys(FIELD_ALIASES)) {
    const resolved = resolveAliased(out, canonical);
    if (resolved !== undefined && out[canonical] === undefined) {
      out[canonical] = resolved;
    }
  }

  // ── 4. Default canonical containers ───────────────────────────────────
  // Future consumers (trace layer, AI overlays, active conditions)
  // expect these to exist. Defaulting here means no consumer needs a
  // `settlement.activeConditions || []` guard.
  if (!Array.isArray(out.activeConditions)) out.activeConditions = [];
  if (!Array.isArray(out.simulationTrace))  out.simulationTrace  = [];
  if (!Array.isArray(out.aiOverlays))       out.aiOverlays       = [];
  if (out.userCanon == null || typeof out.userCanon !== 'object') out.userCanon = {};

  // ── 5. Apply schema migrations (Tier 1.4) ─────────────────────────────
  // Older saved settlements may carry a lower schemaVersion than the
  // current SCHEMA_VERSION constant. Walk the migration chain so the
  // returned object matches the current shape regardless of when it
  // was generated.
  // ── 6. The powers' words (POWER WORDS, the fifteenth chair's ruling P2 of 2026-12-05) ──────────────
  // Every power's word is the ladder of its stored share, then one Dominant (`factions/powerBands.js ::
  // powerWordsOfShares`), on every load and on every birth (assembleSettlement's return). The word only: a stored
  // sentence written from an earlier word is NOT rewritten here (the named limit, tests/domain/powerWordsAtLoad.test.js).
  const migrated = /** @type {Record<string, unknown>} */ (migrateSettlementToLatest(out));
  const powerStructure = withPowerWordsOfShares(migrated.powerStructure);
  return powerStructure === migrated.powerStructure ? migrated : { ...migrated, powerStructure };
}

/**
 * Whether a settlement appears to have been normalized at least once
 * (has version stamps and a stable id). Useful for short-circuiting
 * repeated normalize calls in hot paths.
 * @param {{ schemaVersion?: unknown, id?: unknown } | null | undefined} settlement
 * @returns {boolean}
 */
export function isNormalized(settlement) {
  return Boolean(
    settlement
    && settlement.schemaVersion != null
    && settlement.id
  );
}
