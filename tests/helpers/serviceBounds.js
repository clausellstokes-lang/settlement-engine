/**
 * tests/helpers/serviceBounds.js: WHAT DECIDES WHETHER A PLACE OFFERS A SERVICE, read off a settlement.
 *
 *   serviceBounds(town, name, house)   the bounds its rolls are held against here: the demand, the criminal houses' and the purse's
 *   servicesMoved(before, after)       the entries one of the two offers and the other doesn't, each with `own`: whether its own bound
 *                                      moved, and moved that way (an entry that left: a bound fell; one that came: a bound rose)
 *
 * Entries no house rolls are none of the rolls' (their institution stands in brackets: '(covert)', '(state apparatus)').
 */
import { getInstFlags } from '../../src/generators/priorityHelpers.js';
import { getServiceTierInfo } from '../../src/generators/services/serviceAvailability.js';
import { boughtShare, keepOf } from '../../src/domain/facts/keep.js';

/** @typedef {{ name: string, institution: string, category: string }} Entry */

/** @param {any} town @returns {Map<string, Entry>} by house and name */
export function entriesOf(town) {
  const out = new Map();
  for (const [category, rows] of Object.entries(town.availableServices || {})) {
    for (const row of Array.isArray(rows) ? rows : []) out.set(`${row.institution}|${row.name}`, { name: row.name, institution: row.institution, category });
  }
  return out;
}

/** @param {any} town @param {string} name @param {string} house */
export function serviceBounds(town, name, house) {
  const flags = getInstFlags(town.config, town.institutions);
  return {
    demand: Math.min(1, getServiceTierInfo(name, house, flags)),
    criminal: Math.min(1, (flags.criminalEffective / 100) * 1.5),
    purse: boughtShare('services', keepOf(town.economicState?.prosperity)),
  };
}

/** @param {any} before @param {any} after @returns {Array<Entry & { came: boolean, own: boolean, was: object, is: object }>} */
export function servicesMoved(before, after) {
  const [a, b] = [entriesOf(before), entriesOf(after)];
  const out = [];
  for (const [key, entry] of new Map([...a, ...b])) {
    if ((a.has(key) && b.has(key)) || entry.institution.startsWith('(')) continue;
    const came = b.has(key);
    const [was, is] = [before, after].map((town) => serviceBounds(town, entry.name, entry.institution));
    const own = Object.keys(was).some((k) => (came ? is[k] > was[k] : is[k] < was[k]) && (k !== 'criminal' || entry.category === 'criminal'));
    out.push({ ...entry, came, own, was, is });
  }
  return out;
}
