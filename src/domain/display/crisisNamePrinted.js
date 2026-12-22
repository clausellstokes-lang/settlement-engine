/**
 * domain/display/crisisNamePrinted.js: A CRISIS'S NAME AS A PAGE PRINTS IT (NEW WORDS 6, row 494): one capital, as the page that
 * adds a crisis writes it, and "and" where the stored label has its short sign (LISTS 1, W5: "Beast and raider threat"). The stored
 * label stays, for it is matched; a name that is not one of the site's own is printed as it is written.
 */
import { STRESS_TYPE_META } from '../../data/stressTypesMeta.js';

const STORED = new Set(Object.values(STRESS_TYPE_META).map((t) => t.label));

/** @template T @param {T} label @returns {T | string} */
export function crisisNamePrinted(label) {
  return typeof label === 'string' && STORED.has(label) ? (label[0] + label.slice(1).toLowerCase()).replace(' & ', ' and ') : label;
}
