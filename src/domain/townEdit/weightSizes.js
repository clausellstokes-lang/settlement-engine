/**
 * domain/townEdit/weightSizes.js: how many sizes an institution stands above or below a town, read from the
 * catalogue alone (TOWN WEIGHT 1, W1). Draws nothing.
 *
 * The FLOOR is the smallest size whose catalogue block lists the name (the forge's own reading of a forced
 * institution's `nativeTier`, `steps/assembleInstitutions.js`, "Out-of-tier forced institutions"); the CEILING is the
 * largest. A town above the ceiling holds the institution "too small"; a town below the floor holds it "too big".
 *
 * FOR THE MERGER: the count of sizes is TOWN FIT 1's to answer on `lane/town-fit-2026-12-18`. Until the two meet,
 * this one small function reads it; where TOWN FIT 1's answer stands, this file gives way to it.
 */
import { institutionalCatalog, INSTITUTION_TIERS } from '../../data/institutionalCatalog.js';

/** @type {Map<string, { floor: number, ceiling: number }>} */
const SPAN = new Map();
INSTITUTION_TIERS.forEach((tier, index) => {
  const block = /** @type {Record<string, Record<string, unknown>>} */ (
    /** @type {Record<string, unknown>} */ (institutionalCatalog)[tier] || {}
  );
  for (const rows of Object.values(block)) {
    for (const name of Object.keys(rows || {})) {
      const span = SPAN.get(name);
      if (!span) SPAN.set(name, { floor: index, ceiling: index });
      else span.ceiling = Math.max(span.ceiling, index);
    }
  }
});

/**
 * @typedef {Object} InstitutionSizes
 * @property {string} floor    the smallest size that lists the name
 * @property {string} ceiling  the largest size that lists the name
 * @property {number} above    sizes the floor stands above the town (0 when it fits or is smaller)
 * @property {number} below    sizes the ceiling stands below the town (0 when it fits or is larger)
 */

/**
 * @param {string} name  the institution's catalogue name
 * @param {string} tier  the town's size
 * @returns {InstitutionSizes | null}  null for a name the catalogue does not hold, or a size it does not know
 */
export function sizesFromTown(name, tier) {
  const span = SPAN.get(String(name || ''));
  const at = INSTITUTION_TIERS.indexOf(/** @type {typeof INSTITUTION_TIERS[number]} */ (tier));
  if (!span || at < 0) return null;
  return {
    floor: INSTITUTION_TIERS[span.floor],
    ceiling: INSTITUTION_TIERS[span.ceiling],
    above: Math.max(0, span.floor - at),
    below: Math.max(0, at - span.ceiling),
  };
}
