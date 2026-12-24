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
import { sameJson as same } from '../../kernel/sameJson.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { nameOf } from '../rulingPower.js';

/** @typedef {Record<string, any>} Rec */

const pairKey = (/** @type {Rec} */ row) => [...(Array.isArray(row?.pair) ? row.pair : [])].map(String).sort().join('|');
/** A loser's grudge (domain/rulingPower.js). */
const GRUDGE = / moved for the seat and lost\. /;

const markOf = (/** @type {Rec} */ row) => (fnv1a32(`${row.pair?.[0]}|${row.pair?.[1]}`) >>> 0).toString(16).padStart(8, '0');

/**
 * The marks of the ties whose words the maker wrote, from the saved row (editKit/kinds/power.js). A mark is made of the pair's two names, so a
 * step that renames a power adds the mark its tie bears from now on.
 * @param {Rec} row @param {Array<[string, string]> | null} [renamed] the step's own renames @returns {Set<string>}
 */
export function wordedPowerTiesOf(row, renamed = null) {
  const own = new Set((Array.isArray(row?.dossier_edits) ? row.dossier_edits : [])
    .flatMap((/** @type {Rec} */ e) => /^item:powerStructure\.factionRelationships:(.+)$/.exec(String(e?.part ?? ''))?.[1] ?? []));
  const ties = row?.settlement?.powerStructure?.factionRelationships;
  if (!own.size || !renamed?.length || !Array.isArray(ties)) return own;
  const today = (/** @type {string} */ name) => renamed.reduce((now, [from, to]) => (now === from ? to : now), name);
  for (const tie of ties) if (Array.isArray(tie?.pair) && own.has(markOf(tie))) own.add(markOf({ pair: tie.pair.map(today) }));
  return own;
}

/**
 * The ties with those that stay: in the place of the same pair's, else behind them. A step the forge works lays the whole list anew, so what
 * stays is looked for in the list the step began with too.
 * @param {Rec} was the powers at the step's start @param {Rec} ps the powers as the step leaves them @param {Rec[]} ties @param {ReadonlySet<string>} own
 */
function withThoseThatStay(was, ps, ties, own) {
  const stands = new Set(ps.factions.map(nameOf));
  const stays = (/** @type {Rec} */ row) => row?.pair?.every((/** @type {string} */ name) => stands.has(name)) && (own.has(markOf(row)) || GRUDGE.test(`${row.narrative ?? ''} `));
  const stay = [...was.factionRelationships, ...ps.factionRelationships].filter(stays);
  // one for a pair: the maker's own before a grudge, the step's before the one it began with
  const by = new Map([false, true].flatMap((makers) => stay.filter((row) => own.has(markOf(row)) === makers)).map((row) => [pairKey(row), row]));
  const written = new Set(ties.map(pairKey));
  return [...ties.map((row) => { const kept = by.get(pairKey(row)); return kept && own.has(markOf(kept)) ? kept : row; }), ...[...by.values()].filter((row) => !written.has(pairKey(row)))];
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
  next.factionRelationships = withThoseThatStay(before.powerStructure, ps, same(was.ties, now.ties) ? ps.factionRelationships : now.ties, own);
  for (const field of /** @type {const} */ (['stability', 'recentConflict'])) if (!same(was[field], now[field]) && same(before.powerStructure[field], was[field])) next[field] = now[field];
  return same(next, ps) ? after : { ...after, powerStructure: next };
}
