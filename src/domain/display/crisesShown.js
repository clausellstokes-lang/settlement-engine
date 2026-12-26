/**
 * domain/display/crisesShown.js: EVERY CRISIS IN FORCE, AND THE ONE THAT LEADS (ROUND 2, force, class 5, 2026-12-25;
 * docs/chair/2026-12-25/round-2/force.md). A crisis a maker adds stands last in the record, and a page that read the first of the list
 * spoke of a famine beside a siege. The Defence page, the book and the journal name every crisis, A to Z as the Overview does; where one
 * must lead (a head, a line of the Library, the desk's own sentence), it is the first by the rank that exists (`data/stressPriority.js`).
 * The forge's own readers keep the order of the list, so that no draw moves.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round2Force.test.js
 */
import { resolvePrimaryStress } from '../../data/stressPriority.js';
import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import { crisisNamePrinted } from './crisisNamePrinted.js';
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
 * The crisis the Defence box is told by: an occupation wherever one is in force, for the summary of a siege has the place's own people keep the
 * lookout and its own leaders decide whether to hold out; else the one that leads. The head of the box and its list name every crisis as before.
 * @param {unknown} stress the record's `stress` @param {any} leads the crisis the box stands for @returns {any}
 */
export const crisisToldOnDefence = (stress, leads) => (leads && entriesOf(stress).find((e) => e.type === 'occupied')) || leads;

/** A crisis as every page names it: the site's own name of its kind, or, as written, the words its maker gave it. @param {any} entry @returns {{ name: string, own: boolean }} */
function nameOf(entry) {
  const site = /** @type {Record<string, { label?: string }>} */ (STRESS_TYPE_MAP)[String(entry.type)]?.label;
  return { name: String(site ? crisisNamePrinted(site) : entry.label ?? '').trim(), own: !site };
}

/**
 * The names of every crisis in force, a maker's own among them, each once, A to Z, and the word that stands before them. One list, spelled once
 * for the page, the book and the journal, which print it letter for letter: the site's names take a capital only at the head of the list, and a
 * maker's name keeps the letters it was given.
 * @param {unknown} stress the record's `stress`
 * @returns {{ word: 'Active crisis' | 'Active crises', names: string }}
 */
export function crisesNamed(stress) {
  const named = new Map(entriesOf(stress).map(nameOf).filter((n) => n.name).map((n) => [n.name, n]));
  const spelled = orderByName([...named.values()], (n) => n.name).map((n, i) => (i && !n.own ? n.name.charAt(0).toLowerCase() + n.name.slice(1) : n.name));
  return { word: spelled.length > 1 ? 'Active crises' : 'Active crisis', names: spelled.join(', ') };
}
