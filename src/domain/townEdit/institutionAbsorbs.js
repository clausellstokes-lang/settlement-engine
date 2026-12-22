/**
 * domain/townEdit/institutionAbsorbs.js: WHAT AN INSTITUTION WOULD TAKE IN (TOWN FIT 1, unit F3).
 *
 * For a saved town and an institution: which institutions of the town it would absorb as the larger form of the same
 * ladder, and which institution of the town would absorb it. Read from the ladders the absorbing step reads
 * (`src/data/institutionLadders.js :: institutionLadderEvicts`, the one question both the upgrade collapse and the
 * subsumption pass answer); it draws nothing and changes nothing. Each entry says whether the town's institution is
 * one the forge protects from the absorbing step (required, forced, a maker's own, locked or pinned), which the
 * builder who applies the absorbing reads.
 */
import { institutionLadderEvicts } from '../../data/institutionLadders.js';
import { isProtectedGenerationEntity } from '../generationOwnership.js';

/**
 * @typedef {{ name: string, protected: boolean }} LadderNeighbour
 * @typedef {{ name: string, takesIn: LadderNeighbour[], takenInBy: LadderNeighbour[] }} InstitutionAbsorbs
 */

/**
 * @param {Record<string, unknown>} town a saved town record (read, never changed)
 * @param {string} name an institution's name
 * @returns {InstitutionAbsorbs}
 */
export function institutionAbsorbs(town, name) {
  const key = String(name ?? '');
  const institutions = Array.isArray(town?.institutions) ? town.institutions : [];
  /** @type {LadderNeighbour[]} */
  const takesIn = [];
  /** @type {LadderNeighbour[]} */
  const takenInBy = [];
  for (const inst of institutions) {
    const other = String(inst?.name ?? '');
    if (!other || other === key) continue;
    const entry = () => ({ name: other, protected: isProtectedGenerationEntity(inst) });
    if (institutionLadderEvicts(key, other)) takesIn.push(entry());
    if (institutionLadderEvicts(other, key)) takenInBy.push(entry());
  }
  return { name: key, takesIn, takenInBy };
}
