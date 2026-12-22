/**
 * domain/display/houseByName.js: THE HOUSE A NAME NAMES, in one settlement's own roster (LINKS 2; the body of
 * `institutionProfile.js :: resolveInstitutionByName`, unchanged, which left with the small page of a house). A link to a house
 * reads it (primitives/InstitutionLink.jsx) to reach the house's entry on Institutions.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/houseByName.test.js
 * @enforced-by tests/domain/display/basePowerHouseLink.test.js
 */
import { bornNameOf } from '../../data/basePowerNames.js'; // POWER LAW 5: a base power's new name finds the house its old name found

/** @typedef {{ id?: string, name?: string, catalogId?: string, category?: string, tags?: string[] }} NamedHouse */
/** @typedef {{ institutions?: unknown }} HouseRoster */

/** Normalize an institution/faction name for tolerant matching: lowercase, drop
 *  parenthetical counts, reduce to alphanumeric words.
 *  @param {unknown} name @returns {string} */
function normInstName(name) {
  return String(name || '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
}

/**
 * Find the institution object in a settlement whose name matches `name`,
 * tolerating the "(3-10)" count suffixes and the casing drift between faction
 * and institution labels (so a "Merchant Guilds" faction resolves to the
 * "Merchant guilds (15-40)" institution). Exact case-insensitive match wins; a
 * normalized match is the fallback; a base power's new name that finds nothing
 * is tried as its old name (`bornNameOf`), so a born town's "Merchants" finds
 * the same house. Returns null when nothing matches.
 * @param {(string|null|undefined)} name
 * @param {HouseRoster | null | undefined} settlement
 * @returns {(NamedHouse|null)}
 */
export function resolveInstitutionByName(name, settlement) {
  const found = resolveByNameAsWritten(name, settlement);
  if (found) return found;
  const born = bornNameOf(name);
  return born !== name ? resolveByNameAsWritten(born, settlement) : null;
}

/** The match of `resolveInstitutionByName`, on the name as written.
 *  @param {(string|null|undefined)} name @param {HouseRoster | null | undefined} settlement @returns {(NamedHouse|null)} */
function resolveByNameAsWritten(name, settlement) {
  if (!name) return null;
  const insts = settlement?.institutions;
  if (!Array.isArray(insts)) return null;
  const lower = String(name).toLowerCase();
  for (const inst of insts) if (inst && String(inst.name || '').toLowerCase() === lower) return inst;
  const norm = normInstName(name);
  if (!norm) return null;
  for (const inst of insts) if (inst && normInstName(inst.name) === norm) return inst;
  return null;
}
