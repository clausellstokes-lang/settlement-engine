import { COMPENDIUM_DATA } from '../../domain/compendium/generated/compendiumData.generated.js';
import { SIZE_READING, THREATS, TRADE_ROUTES } from '../../domain/compendium/sectionLists.js';
import { routeName, threatName } from './placeShown.js';

/**
 * townPages/placeReadings.js: WHAT THE COMPENDIUM SAYS OF A SIZE, A LAND, A ROUTE AND A THREAT, for "Change settlement" (the owner's words of about
 * 05:03 UTC on 2026-12-24), read where the Compendium's own pages read it and copied nowhere. It comes after the page: the Compendium's data is
 * no part of the page's own code.
 */

/** @param {ReadonlyArray<readonly [string, string]>} rows @param {string} name @returns {string | null} */
const rowOf = (rows, name) => rows.find(([label]) => label === name)?.[1] ?? null;

/** @param {string} part the page's word for the part @param {string} value its stored word @returns {string | null} */
export function placeReading(part, value) {
  switch (part) {
    case 'size': return SIZE_READING[value] ?? null;
    case 'terrain': return COMPENDIUM_DATA.terrain.find((t) => t.id === value)?.reading ?? null;
    case 'route': return rowOf(TRADE_ROUTES, routeName(value));
    case 'threat': return rowOf(THREATS, threatName(value));
    default: return null;
  }
}
