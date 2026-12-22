/**
 * domain/dossier/governmentNames.js: EVERY NAME THE SEAT'S GOVERNMENT GOES BY (GOVERNMENT ONE 6): as it is printed, as it is
 * stored, and the standing one behind a crisis's or an occupation's. A link or a search that says one of them means the seat. A name
 * that a power of the list bears is that power's and is not here. Pure; a leaf, so the entity index can read it.
 * @enforced-by tests/domain/dossier/seatHead.test.js
 */
import { governmentNameOf, seatPowerOf, standingGovernmentOf } from '../seat/governmentRecord.js';
import { printedGovernmentName } from '../../data/governmentGrid.js';

/** @param {any} settlement @returns {string[]} the printed name first; none where no power holds the seat */
export function governmentNamesOf(settlement) {
  if (!seatPowerOf(settlement)) return [];
  const rows = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const powers = new Set(rows.map((/** @type {any} */ f) => String(f?.faction || f?.name || '').trim()));
  const said = governmentNameOf(settlement);
  const standing = settlement?.powerStructure?.seat?.name;
  return [...new Set([printedGovernmentName(said), said, standing, standingGovernmentOf(settlement)?.name].map((n) => String(n || '').trim()))]
    .filter((n) => n && !powers.has(n));
}
