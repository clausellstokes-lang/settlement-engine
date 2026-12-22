/**
 * criminalHouseNameShown.js: ONE HOUSE, ONE NAME (row 1452). The safety profile lists the criminal
 * houses under labels of its own ("Red Light District"); this reads each back to its house on the
 * settlement's roster and returns the name every other page prints for that house, through the one
 * door (`institutionDisplayNameShown.js`): "Pleasure quarter", "Brothel quarter".
 *
 * Read by the Defence page, the printed Defence chapter and the Foundry journal. The stored words
 * stay as they are. A listed house that is not on the roster handed in prints its listed name
 * through the same door. Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/display/criminalHouseNameShown.test.jsx
 */
import { institutionMatchesNativeName } from '../institutionClassify.js';
import { institutionHouseLabel, institutionHouseLabelShownIn } from './institutionDisplayNameShown.js';

/**
 * @param {unknown} listed the name as `economicState.safetyProfile.criminalInstitutions` holds it
 * @param {Parameters<typeof institutionHouseLabelShownIn>[1]} settlement the record the page is handed
 * @returns {string}
 */
export function criminalHouseNameShown(listed, settlement) {
  const key = String(listed ?? '').trim().toLowerCase();
  const roster = /** @type {{ institutions?: unknown } | null | undefined} */ (settlement)?.institutions;
  const houses = /** @type {Array<{ name?: string }>} */ ((Array.isArray(roster) ? roster : []).filter((h) => h && typeof h === 'object'));
  const house = key
    ? houses.find((h) => String(h.name ?? '').trim().toLowerCase() === key)
      || houses.find((h) => institutionHouseLabel(h).toLowerCase() === key) // "Rival Gangs": the list holds the house's label
      || houses.find((h) => institutionMatchesNativeName(h, key)) // a house the maker renamed
    : null;
  return institutionHouseLabelShownIn(house || listed, settlement);
}
