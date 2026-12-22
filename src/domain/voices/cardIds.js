/**
 * domain/voices/cardIds.js — A CARD'S STABLE ID, the one spelling the plan and every surface's slot share (S-G1; the
 * chair's ruling E28 point 7). A person `npc.id`; the crisis its page section's id (`crisis.<type>`); an institution its
 * catalogue id where it has one, else its name; a power its BORN POSITION in the roster; a tension its `type`; a tradition
 * its stored id once the town is lit, else its element and act. A light leaf: a surface's card may import it on the first
 * paint.
 *
 * RENAME-STABLE FOR A POWER (point 124e U3; the chair's ruling V-8 (5), K8-16). A power's id was its roster key, read from
 * its NAME, so a DM's rename re-dealt its card (every power renamed: C 240 and V 228 of 300 towns moved). It is now the
 * power's position in `powerStructure.factions` (`power.<index>`), which point 124b proved stable on every road (a rename in
 * place, the coup's rows mapped in place and a demoted house appended, save and reload, the imports): no born row stores an
 * id, and a DM-added power's `id` is minted from its name. A power the roster does not hold keeps today's key (its roster
 * key from its name). NAMED: a DM's REMOVAL of a power shifts the positions after it, and those cards re-deal once. The
 * re-key moved the born pages once (C 238, V 223 of 300 towns), signed by the chair: `docs/chair/2026-11-30/power-cascade/U3-MEASURE.md`.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/voices/voicePlan.test.js
 */
import { factionIdFromName } from '../../lib/entities.js';

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');

/** @param {{ catalogId?: unknown, name?: unknown } | null | undefined} inst @returns {string} */
export const institutionCardId = (inst) => str(inst?.catalogId) || str(inst?.name);
/**
 * @param {unknown} name the power's roster name
 * @param {{ powerStructure?: { factions?: unknown } | null } | null | undefined} [settlement] the record the power stands in
 * @returns {string}
 */
export const powerCardId = (name, settlement) => {
  const n = str(name);
  if (!n) return '';
  // a saved town's powers keep the places they had while its council stood among them, so a quote held under a place stays with its power
  const record = /** @type {import('../seat/governmentRecord.js').SeatedSettlement | null | undefined} */ (settlement);
  const roster = /** @type {unknown[]} */ (weighedRows(record));
  // the roster's display name (`.faction`, the legacy `.name` where it has none: rulingPower.js :: nameOf's law)
  const at = roster.findIndex((f) => { const row = /** @type {{ faction?: unknown, name?: unknown } | null} */ (f); return (str(row?.faction) || str(row?.name)) === n; });
  // JOIN B (the fourteenth chair's ruling JB-1 (2)): 124e's road first (the roster index when a settlement is given and the
  // power is found there); the fallback is 127's key (127-13: a renamed government keys on its alias key, so its old and new
  // name draw alike). A name alone therefore gets exactly 127's id; a power found in the given roster, exactly 124e's.
  const born = record?.powerStructure?.seat?.born;
  const office = born?.rows.find((row) => row.by === 'office');
  if (at < 0 && office && n === seatPowerOf(record)) return `power.${office.at}`; // Elders or Officials, whose row was the council's
  return at >= 0 ? `power.${at}` : factionIdFromName(governmentMatchName(n)) || n;
};
/** @param {{ type?: unknown } | null | undefined} tension @returns {string} */
export const tensionCardId = (tension) => str(tension?.type);
/**
 * @param {{ id?: unknown, coreMotif?: { element?: unknown, act?: unknown } | null } | null | undefined} rec
 * @param {boolean} lit the town's traditions are its lit mirror (not the founding preview)
 * @returns {string}
 */
export const traditionCardId = (rec, lit) => (lit && str(rec?.id) ? str(rec?.id) : `${str(rec?.coreMotif?.element)}.${str(rec?.coreMotif?.act)}`);
/** @param {{ id?: unknown } | null | undefined} section a crisis page section @returns {string} */
export const crisisCardId = (section) => str(section?.id);
/** @param {{ id?: unknown } | null | undefined} npc @returns {string} */
export const personCardId = (npc) => str(npc?.id);

import { governmentMatchName } from '../../data/governmentNameAliases.js';
import { seatPowerOf, weighedRows } from '../seat/governmentRecord.js';
