/**
 * domain/institutions/processorMatch.js: THE CHAIN-PROCESSOR JOIN, moved WHOLE AND UNCHANGED from
 * `generators/computeActiveChains.js` (ENGINE STEP 11; the chair's ruling of 12:37 UTC on 2026-12-13, to go on the record as
 * N-38), so that the world pulse's supply kernel reads it with no edge from the domain to the generators. Re-exported from
 * its old home, so that every import keeps its path, as `institutionMatchesKeyword` is.
 */
import { catalogIdForName } from '../../data/institutionalCatalog.js';
import { ALL_CATALOG_NAMES } from './institutionCategory.js';
import { isMaterializedCustomContent } from '../content/customContentSemanticAuthority.js';

// ── Id-first processor matching (Cohesion Wave 8 — structural prevention) ────
// chain.processingInstitutions patterns are static data written for the fuzzy
// 12-char-prefix matcher below. Each pattern is resolved ONCE (memoized) to
// the SET of catalog ids whose names the fuzzy matcher accepts; thereafter
// stamped institutions (inst.catalogId, assembleInstitutions) compare by id —
// exact and rename-proof. Because the id-set is BUILT from the fuzzy matcher,
// the id path selects EXACTLY the institutions the fuzzy path selected for
// generated rosters (pinned in tests/joins/institutionIdentity.test.js); the
// known false matches ('Mill' pattern → 'Access to external mill') are frozen
// as-is, not silently changed. Institutions WITHOUT a catalogId (legacy saves,
// custom/DM content, cascade additions) keep the original fuzzy name match.

/** @param {string} lowerName @param {unknown} pattern @returns {boolean} */
const fuzzyProcessorMatch = (lowerName, pattern) =>
  lowerName.includes(String(pattern || '').toLowerCase().slice(0, 12));

/** @type {Map<string, Set<string>>} */
const _patternIdSets = new Map();

/** Catalog-id set a processor pattern resolves to under the legacy fuzzy matcher. @param {unknown} pattern @returns {Set<string>} */
export function processorPatternIdSet(pattern) {
  const key = String(pattern || '');
  let set = _patternIdSets.get(key);
  if (!set) {
    set = new Set();
    for (const name of ALL_CATALOG_NAMES) {
      if (fuzzyProcessorMatch(name.toLowerCase(), key)) {
        const id = catalogIdForName(name);
        if (id) set.add(id);
      }
    }
    _patternIdSets.set(key, set);
  }
  return set;
}

/**
 * Does this settlement institution process this chain pattern?
 * Id-first when the institution is stamped; legacy fuzzy name match otherwise.
 * The shared join for every chain-processor site (institutionLifecycle's
 * PROCESSOR_MATCH included) — new joins must use this, not name.includes().
 * @param {unknown} inst a row of a roster (a catalogue id and a name are read) @param {unknown} pattern @returns {boolean}
 */
export function institutionMatchesProcessor(inst, pattern) {
  const row = /** @type {{ catalogId?: unknown, name?: unknown } | null | undefined} */ (inst);
  // The id-set holds strings alone, so a stamp that is not a string matches nothing, as before.
  if (row?.catalogId) return typeof row.catalogId === 'string' && processorPatternIdSet(pattern).has(row.catalogId);
  if (isMaterializedCustomContent(inst)) return false;
  return fuzzyProcessorMatch(String(row?.name || '').toLowerCase(), pattern);
}
