/**
 * domain/display/houseNamedPlainly.js: A HOUSE NAMED IN A SENTENCE, or beside one: its label as this town prints it, with no bracket after it.
 * The catalogue tells houses of one name apart in a bracket ("Apothecary (established)", "Mint (official)"), which a list of houses may keep
 * and a sentence never speaks. A name its maker wrote is printed as they wrote it. Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round1VoicesRumours.test.js
 */
import { catalogIdForName } from '../../data/institutionalCatalog.js';
import { institutionHouseLabelShownIn } from './institutionDisplayNameShown.js';

/**
 * @param {string} name the house's stored name @param {Parameters<typeof institutionHouseLabelShownIn>[1]} record the record the page is handed
 * @returns {string}
 */
export function houseNamedPlainly(name, record) {
  const label = institutionHouseLabelShownIn(name, record);
  return catalogIdForName(name) ? label.replace(/\s*\([^)]*\)\s*$/, '').trim() || label : label;
}
