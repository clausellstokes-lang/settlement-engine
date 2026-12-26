/**
 * domain/display/resourcesSaid.js: THE RESOURCES NEAR A SETTLEMENT BY THEIR STATE, for the Resources page, the PDF and the Foundry export.
 *
 * The state is the one reading of the whole site (`supply/resourceState.js`): "abundant" only what the maker set so. Two things are laid
 * on it here, as the page has them: what the houses prove (`houseInputAtHand.js :: impliedGroundsOnPage`: a resource used up is depleted,
 * one they prove there is available), and a siege in force, under which no resource outside the walls is called abundant.
 * Pure. The caller orders each list by the names it prints.
 */
import { settingsStanding } from '../facts/groundsStanding.js';
import { impliedGroundsOnPage } from '../facts/houseInputAtHand.js';
import { resourceStateOf } from '../supply/resourceState.js';
import { tradeStoppedHere } from './chainStateShown.js';

/** @param {any} settlement @returns {{ abundant: string[], available: string[], depleted: string[] }} */
export function resourcesByState(settlement) {
  const drawn = drawnForReader(settlement, 'reader:grounds'); if (drawn !== undefined) return { abundant: [], available: drawnStrings(drawn?.around), depleted: [] };
  const config = settingsStanding(settlement?.config ?? {}); // the grounds that today's road and land allow
  const near = Array.isArray(config.nearbyResources) ? config.nearbyResources : [];
  const implied = impliedGroundsOnPage(settlement);
  const depleted = new Set([...(config.nearbyResourcesDepleted || []), ...implied.used, ...near.filter((/** @type {string} */ key) => resourceStateOf(config, key) === 'depleted')]);
  const held = near.filter((/** @type {string} */ key) => !depleted.has(key));
  const besieged = tradeStoppedHere(settlement);
  const rich = new Set(besieged ? [] : held.filter((/** @type {string} */ key) => resourceStateOf(config, key) === 'abundant'));
  return {
    abundant: [...rich],
    available: [...new Set([...held.filter((/** @type {string} */ key) => !rich.has(key)), ...implied.there.filter((/** @type {string} */ key) => !near.includes(key))])],
    depleted: [...depleted],
  };
}

/** Every resource that the Resources page prints, in any state: what a change is said to add or to remove is read here. @param {any} settlement @returns {string[]} */
export const resourcesPrinted = (settlement) => { const said = resourcesByState(settlement); return [...new Set([...said.abundant, ...said.available, ...said.depleted])]; };
import { drawnForReader, drawnStrings } from './readersCopyMark.js'; // a reader's copy says what was drawn for it; at the end of the file, so no cited line moves
