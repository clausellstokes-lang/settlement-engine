/**
 * domain/display/crisesShown.js: EVERY CRISIS IN FORCE, AND THE ONE THAT LEADS (ROUND 2, force, class 5, 2026-12-25;
 * docs/chair/2026-12-25/round-2/force.md). A crisis a maker adds stands last in the record, and a page that read the first of the list
 * spoke of a famine beside a siege. The Defence page, the book and the journal name every crisis, A to Z as the Overview does; where one
 * must lead (a head, a line of the Library, the desk's own sentence), it is the first by the rank that exists (`generators/stressPriority.js`).
 * The forge's own readers keep the order of the list, so that no draw moves.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round2Force.test.js
 */
import { resolvePrimaryStress } from '../../generators/stressPriority.js';
import { orderByName } from './nameOrder.js';

/** @param {unknown} stress the record's `stress`, one entry or a list @returns {any[]} */
const entriesOf = (stress) => (Array.isArray(stress) ? stress : [stress]).filter((e) => e && typeof e === 'object');

/** The crisis that leads, by rank; the first of the list where none is ranked; null where none is in force. @param {unknown} stress @returns {any} */
export function leadingCrisisOf(stress) {
  const entries = entriesOf(stress);
  const first = resolvePrimaryStress(entries.map((e) => e.type).filter((t) => typeof t === 'string' && t));
  return entries.find((e) => e.type === first) ?? entries[0] ?? null;
}

/**
 * The names of the crises given, each once, A to Z, and the word that stands before them.
 * @param {unknown} stress @param {(entry: any) => string} nameOf a crisis as the page names it
 * @returns {{ word: 'Active crisis' | 'Active crises', names: string }}
 */
export function crisesNamed(stress, nameOf) {
  const names = [...new Set(entriesOf(stress).map(nameOf).filter(Boolean))];
  return { word: names.length > 1 ? 'Active crises' : 'Active crisis', names: orderByName(names, (n) => n).join(', ') };
}
