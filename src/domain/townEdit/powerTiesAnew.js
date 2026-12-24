/**
 * domain/townEdit/powerTiesAnew.js: AFTER A CHANGE THE POWERS ARE TO EACH OTHER WHAT THEIR FIGURES MAKE THEM. The door asks it once at a
 * step's end, on the finished figures (door.js, after placesAnew.js and before powerCards.js).
 *
 * The ties between the powers, the word for stability and the recent conflict are readings of the record (generators/power/tiesToday.js):
 * who rules, how strong each is, how far the ruler is trusted, the crises, the houses, the quarrels. Each is asked of the record as it
 * stood and as it stands; where the answer is another, today's is laid. Where it is the same, what was stored stays to the letter.
 *
 * WHAT STAYS: a tie whose words its maker wrote; a rival's grudge from a change of ruler in the Realm, while both powers stand; a word or a
 * sentence its writer did not give (a neighbour's quarrel). Under the grid's law alone. No draw.
 * @enforced-by tests/domain/townEdit/powerTiesAnew.test.js
 */
import { keepsTies, saidOfPowers } from '../../generators/power/tiesToday.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { nameOf } from '../rulingPower.js';

/** @typedef {Record<string, any>} Rec */

const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => JSON.stringify(a) === JSON.stringify(b);
const pairKey = (/** @type {Rec} */ row) => [...(Array.isArray(row?.pair) ? row.pair : [])].map(String).sort().join('|');
/** A loser's grudge (domain/rulingPower.js). */
const GRUDGE = / moved for the seat and lost\. /;

/** The marks of the ties whose words the maker wrote, from the saved row (editKit/kinds/power.js). @param {Rec} row @returns {Set<string>} */
export const wordedPowerTiesOf = (row) => new Set((Array.isArray(row?.dossier_edits) ? row.dossier_edits : [])
  .flatMap((/** @type {Rec} */ e) => /^item:powerStructure\.factionRelationships:(.+)$/.exec(String(e?.part ?? ''))?.[1] ?? []));
const markOf = (/** @type {Rec} */ row) => (fnv1a32(`${row.pair?.[0]}|${row.pair?.[1]}`) >>> 0).toString(16).padStart(8, '0');

/** Today's ties with those that stay: in the place of the same pair's, else behind them. @param {Rec} ps @param {Rec[]} ties @param {ReadonlySet<string>} own */
function withThoseThatStay(ps, ties, own) {
  const stands = new Set(ps.factions.map(nameOf));
  const stay = ps.factionRelationships.filter((/** @type {Rec} */ row) => row?.pair?.every((/** @type {string} */ name) => stands.has(name)) && (own.has(markOf(row)) || GRUDGE.test(`${row.narrative ?? ''} `)));
  const by = new Map(stay.map((/** @type {Rec} */ row) => [pairKey(row), row]));
  const written = new Set(ties.map(pairKey));
  return [...ties.map((row) => { const kept = by.get(pairKey(row)); return kept && own.has(markOf(kept)) ? kept : row; }), ...stay.filter((/** @type {Rec} */ row) => !written.has(pairKey(row)))];
}

/**
 * @template {Rec} T @param {Rec} before the record at the step's start @param {T} after the record the step leaves, everybody in their place
 * @param {ReadonlySet<string>} [own] the marks of the ties the maker wrote words on
 * @returns {T} the record with its powers' ties, its word for stability and its recent conflict as they are today
 */
export function powerTiesAnew(before, after, own = new Set()) {
  if (!keepsTies(before) || !keepsTies(after)) return after;
  const [was, now] = [before, after].map(saidOfPowers);
  const ps = after.powerStructure;
  const next = { ...ps };
  if (!same(was.ties, now.ties)) next.factionRelationships = withThoseThatStay(ps, now.ties, own);
  for (const field of /** @type {const} */ (['stability', 'recentConflict'])) if (!same(was[field], now[field]) && same(before.powerStructure[field], was[field])) next[field] = now[field];
  return same(next, ps) ? after : { ...after, powerStructure: next };
}
