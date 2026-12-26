/** economy/arcaneIndustryLine.js: what the Arcane Industry income row says of itself (moved verbatim out of `economicState.js`, 2026-12-26, for the cohesion ceiling). */
import { arcaneGuildHouseStands } from '../../domain/facts/magic.js';

// UPKEEP-12 (#115, the chair's step 3): an income line that names a house reads the roster. The Arcane Industry gate
// admits a wizard's tower alone; the line's second sentence (the guild's) prints only where a mages' guild or an academy
// stands, and a tower alone prints the first sentence of the same line.
const ARCANE_INDUSTRY_LINE = "Enchanting contracts, paid magical research, and licences for practitioners. Part of it goes into the public purse.";
/** @param {(...names: string[]) => boolean} hasInst the roster's own name test @returns {string} */
export function arcaneIndustryLineOf(hasInst) {
  return arcaneGuildHouseStands(hasInst) // TAIL-CLOSE-SRC-3: the magic home's arcane houses (`facts/magic.js`)
    ? ARCANE_INDUSTRY_LINE : ARCANE_INDUSTRY_LINE.slice(0, ARCANE_INDUSTRY_LINE.indexOf('.') + 1);
}
