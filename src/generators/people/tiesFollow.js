/**
 * generators/people/tiesFollow.js: A TIE FOLLOWS THE PLACES IT LEANS ON (the owner's word of 2026-12-24: "If it no longer fits, it becomes
 * one that does: the two serve the same power, share a trade, or are rivals for the higher place. A tie you wrote yourself stays as you
 * wrote it.").
 *
 * Asked once, after the final places: every tie whose kind leans on a place (`LEANS`), and every tie that this rule moved before. Such a
 * tie stands as the kind it was made as wherever that kind's fact holds; where it does not, it is, by a key, a kind of the same sign
 * (standing.js :: TIE_SIGNS) whose fact holds of the two and that has room under the quarter (`ties.js :: tieKindCapOf`), at the same rung
 * of strength, in words chosen by a key among the kind's lines that claim nothing of the place. So the ties are a reading of the places
 * and of what they were made as: a place lost and won back gives the tie its first kind and words again, and, the sign and the rung being
 * the same, no tie that moves here moves a place.
 *
 * What it was made as is kept beside the people, in `townPlaces.ties` by the tie's id: no reader is given it. A tie the maker made, or
 * wrote words on, and a tie nobody sees are never asked. Draws nothing.
 * @enforced-by tests/generators/people/tiesFollow.test.js
 */
import { fnv1a32 } from '../../kernel/proseHash.js';
import { sameJson as same } from '../../kernel/sameJson.js';
import { REVERSED_TIE, STRESS_ECONOMIC_EFFECTS, tieIndexOf } from '../../data/npcData.js';
import { defenseFactsOf, forceWordsOf } from '../../domain/defense/defenseFacts.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { personShownOf } from '../../domain/seat/rulerTitleShown.js';
import { tieArchetype } from '../npc/tieKind.js';
import { WIDENED_TIE_FACTS } from '../npc/tieWiden.js';
import { tiePairPool } from '../power/relationshipArchetypes.js';
import { TIE_SIGNS, kindKeyOf } from './standing.js';
import { RELATIONSHIP_STRENGTHS, isFlagDriven, kindBesideTie, tieKindCapOf } from './ties.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {{ id: string, archetypeKey: string, proseVariant: number, strength: string, to: string, now: string }} MadeAs what a tie was made as, to whom, and what this rule left it as */

const KINDS = /** @type {Record<string, any>} */ (STRESS_ECONOMIC_EFFECTS);
const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
/** The best place a person holds, seen or not; past every place for none. @param {Rec} card @returns {number} */
const placeOf = (card) => Math.min(Number.MAX_SAFE_INTEGER, ...list(card?.memberships).map((m) => m.rank).filter((r) => typeof r === 'number'));

/**
 * THE KINDS THAT LEAN ON A PLACE, each with its fact, read of the two in the order the tie is written in. Three are kinds that read it
 * themselves (npc/tieWiden.js). In two rolled kinds the lines make one of the two the patron or the protector: the one who pays the
 * guards, named first, and the one who is paid for protection, named second. Neither stands below the other.
 * @type {Readonly<Record<string, (first: Rec, second: Rec) => boolean>>}
 */
export const LEANS = Object.freeze({
  patron_favour: (/** @type {Rec} */ a, /** @type {Rec} */ b) => WIDENED_TIE_FACTS.patron_favour.holds(a, b),
  elder_counsel: (/** @type {Rec} */ a, /** @type {Rec} */ b) => WIDENED_TIE_FACTS.elder_counsel.holds(a, b),
  precedence_rivals: (/** @type {Rec} */ a, /** @type {Rec} */ b) => WIDENED_TIE_FACTS.precedence_rivals.holds(a, b),
  econ_mil_contract: (/** @type {Rec} */ a, /** @type {Rec} */ b) => placeOf(a) <= placeOf(b),
  econ_crim_exploitation: (/** @type {Rec} */ a, /** @type {Rec} */ b) => placeOf(b) <= placeOf(a),
});
/** The kinds a tie may become with no fact of their own, where no kind with one has room. */
const PLAIN = Object.freeze(['wary_alliance', 'genuine_respect', 'mentor_legacy', 'peer_rivalry', 'bitter_history', 'mutual_leverage', 'old_debt', 'family_complication']);
/** The kinds with a fact of the two. */
const WITH_FACT = Object.freeze(Object.keys(WIDENED_TIE_FACTS));

const pairOf = (/** @type {Rec} */ tie) => [String(tie.from), String(tie.to)].sort().join('\u0000');
const strengthsOf = (/** @type {string} */ key) => /** @type {Record<string, readonly string[]>} */ (RELATIONSHIP_STRENGTHS)[KINDS[key].type] || RELATIONSHIP_STRENGTHS.respect;
/** Is the second of the row named first in its words? @param {Rec} tie */
const isTurned = (tie) => Number(tie.proseVariant) >= REVERSED_TIE;
/** The lines of a kind that say nothing of the place or of the two's trust. @param {string} key @returns {number[]} */
const plainLinesOf = (key) => tiePairPool(KINDS[key]).filter((line) => !line.needs.length && !line.excludes.length && !line.trust).map((line) => Number(line.id));
/** A tie as it stands: a memory of another tie under the same id is none of its own. @param {Rec} tie */
const standsAs = (tie) => `${tie.archetypeKey}:${tie.proseVariant}`;
/** The mark of a tie whose kind or whose second person the maker chose, for `townPlaces.made`. @param {Rec} tie */
export const makersMarkOf = (tie) => ({ id: String(tie.id), to: String(tie.to), kind: String(tie.archetypeKey) });
/** The settlement forgets what a tie was made as, and that its maker chose it, where the tie is gone or is another's now. @param {Rec} settlement written in place @param {ReadonlyArray<Rec>} ties */
export function forgetGoneTies(settlement, ties) {
  const places = settlement.townPlaces;
  if (!places?.ties && !places?.made) return;
  const to = new Map(list(ties).map((tie) => [String(tie.id), String(tie.to)]));
  const kept = list(places.ties).filter((was) => to.get(was.id) === was.to);
  const made = list(places.made).filter((m) => to.get(m.id) === m.to);
  const { ties: _t, made: _m, ...rest } = places;
  const next = { ...rest, ...(kept.length ? { ties: kept } : {}), ...(made.length ? { made } : {}) };
  if (Object.keys(next).length) settlement.townPlaces = next; else delete settlement.townPlaces;
}
/** Did the maker make this tie, or write words on it? @param {Rec} settlement @param {ReadonlySet<string>} own the ids of the ties with words of the maker's */
export const isMakersTie = (settlement, own = new Set()) => {
  const made = new Set(list(settlement?.townPlaces?.made).map((m) => JSON.stringify([m.id, m.to, m.kind])));
  return (/** @type {Rec} */ tie) => /^tie_made_\d+$/.test(String(tie.id)) || made.has(JSON.stringify(Object.values(makersMarkOf(tie)))) || own.has(String(tie.id));
};

/**
 * @param {Rec} settlement the record; its `townPlaces` is written again where a tie was moved or stands as it was made again
 * @param {Rec[]} people their final places laid @param {Rec[]} ties
 * @param {{ own?: ReadonlySet<string> }} [opts] `own`: the ids of the ties the maker wrote words on
 * @returns {{ ties: Rec[], moved: Set<string> }} the ties, the same list where none moved, and the ids of those that did
 */
export function tiesFollow(settlement, people, ties, { own = new Set() } = {}) {
  /** @type {Set<string>} */
  const moved = new Set();
  forgetGoneTies(settlement, ties);
  const memory = /** @type {Map<string, MadeAs>} */ (new Map(list(settlement?.townPlaces?.ties).map((was) => [was.id, was])));
  const madeAs = new Map(list(ties).flatMap((tie) => { const was = memory.get(String(tie.id)); return was && was.to === String(tie.to) && was.now === standsAs(tie) ? [[was.id, was]] : []; }));
  const makers = isMakersTie(settlement, own);
  const cards = new Map(people.map((card) => [String(card?.id), card]));
  const leaning = (/** @type {Rec} */ tie) => {
    if (tie.covert === true || tie.handler === true || tie.id == null || makers(tie) || !cards.has(String(tie.from)) || !cards.has(String(tie.to))) return false;
    return madeAs.has(String(tie.id)) || Object.hasOwn(LEANS, String(tie.archetypeKey));
  };
  if (!list(ties).some(leaning)) return { ties, moved };
  const seed = String(settlement?._seed ?? '');
  const force = forceWordsOf(defenseFactsOf({ institutions: liveInstitutions(settlement) }));
  const town = { ...settlement, npcs: people };
  const cap = tieKindCapOf(ties.length);
  /** @param {Rec} tie @param {string} key @param {string} strength @param {number} variant @returns {Rec} */
  const as = (tie, key, strength, variant) => {
    const [one, two] = [tie.from, tie.to].map((id) => personShownOf(/** @type {any} */ (town), /** @type {Rec} */ (cards.get(String(id)))));
    if (tie.archetypeKey === key && tie.strength === strength && tie.proseVariant === variant) return tie;
    return {
      ...tie, type: KINDS[key].type, typeName: KINDS[key].label, strength, archetypeKey: key, proseVariant: variant,
      description: KINDS[key].desc(one, two, variant, force), tension: KINDS[key].tension(one, two, variant, force),
      flagDriven: isFlagDriven(KINDS[key], settlement?.config || {}, liveInstitutions(settlement)),
    };
  };
  /** A kind whose lines name the greater first is written so. @param {Rec} tie @param {string} key @param {number} variant */
  const inOrder = (tie, key, variant) => {
    const leads = Object.hasOwn(WIDENED_TIE_FACTS, key) ? WIDENED_TIE_FACTS[key].leads : undefined;
    if (!leads) return variant;
    const [from, to] = [cards.get(String(tie.from)), cards.get(String(tie.to))];
    const index = tieIndexOf(variant);
    return leads(to, from) ? REVERSED_TIE + index : leads(from, to) ? index : variant;
  };
  const holdsAsMade = (/** @type {Rec} */ tie) => {
    const [from, to] = [/** @type {Rec} */ (cards.get(String(tie.from))), /** @type {Rec} */ (cards.get(String(tie.to)))];
    const fact = Object.hasOwn(LEANS, String(tie.archetypeKey)) ? LEANS[tie.archetypeKey] : null;
    return !fact || (isTurned(tie) && !Object.hasOwn(WIDENED_TIE_FACTS, tie.archetypeKey) ? fact(to, from) : fact(from, to));
  };
  // every tie as it was made; then those whose fact fails, in the list's order
  const next = ties.map((tie) => {
    const was = leaning(tie) ? madeAs.get(String(tie.id)) : null;
    if (!was || !Object.hasOwn(KINDS, was.archetypeKey)) return tie;
    return as(tie, was.archetypeKey, was.strength, was.proseVariant);
  });
  /** @type {Map<string, number>} */
  const held = new Map();
  const count = (/** @type {string | null} */ key, /** @type {number} */ by) => { if (key) held.set(key, (held.get(key) ?? 0) + by); };
  const asked = next.map((tie, i) => leaning(ties[i]) && !holdsAsMade(tie));
  next.forEach((tie, i) => { if (!asked[i]) count(kindKeyOf(tie), 1); });
  /** @type {MadeAs[]} */
  const kept = [];
  const madeOf = (/** @type {Rec} */ tie) => ({ id: String(tie.id), archetypeKey: String(tie.archetypeKey), proseVariant: Number(tie.proseVariant) || 0, strength: String(tie.strength), to: String(tie.to) });
  next.forEach((tie, i) => {
    if (!leaning(ties[i])) return;
    if (!asked[i]) {
      const variant = inOrder(tie, String(tie.archetypeKey), Number(tie.proseVariant) || 0);
      if (variant !== tie.proseVariant) {
        next[i] = as(tie, tie.archetypeKey, tie.strength, variant);
        kept.push({ ...madeOf(tie), now: standsAs(next[i]) });
      }
      return;
    }
    const [from, to] = [/** @type {Rec} */ (cards.get(String(tie.from))), /** @type {Rec} */ (cards.get(String(tie.to)))];
    const madeKey = String(tie.archetypeKey);
    const rung = Math.max(0, strengthsOf(madeKey).indexOf(tie.strength));
    const others = next.filter((t) => t !== tie && t.covert !== true && pairOf(t) === pairOf(tie) && kindKeyOf(t));
    const back = others[0] ?? null;
    const fits = (/** @type {string} */ key) => {
      if (key === madeKey || TIE_SIGNS[key] !== TIE_SIGNS[madeKey] || !plainLinesOf(key).length) return false;
      if (Object.hasOwn(WIDENED_TIE_FACTS, key) && !WIDENED_TIE_FACTS[key].holds(from, to)) return false;
      if (tieArchetype(KINDS[key], from, to) !== KINDS[key]) return false;
      const strength = strengthsOf(key)[rung];
      const beside = back ? kindBesideTie(back, KINDS[/** @type {string} */ (kindKeyOf(back))], KINDS[key], strength) : null;
      return !beside || (beside.archetype === KINDS[key] && beside.strength === strength);
    };
    const keyOf = (/** @type {string} */ word) => fnv1a32(`${seed}::${String(tie.from)}>${String(tie.to)}::tie-follows::${word}`);
    const roomy = (/** @type {string} */ key) => (held.get(key) ?? 0) < cap;
    const facts = WITH_FACT.filter(fits);
    const plain = PLAIN.filter(fits);
    const among = [facts.filter(roomy), plain.filter(roomy), facts, plain].find((keys) => keys.length);
    if (!among) { count(madeKey, 1); return; } // nothing else is true of the two in this sign
    const key = among.reduce((best, k) => (keyOf(k) > keyOf(best) ? k : best));
    const lines = plainLinesOf(key);
    const said = new Set(next.filter((t) => t !== tie && t.archetypeKey === key).map((t) => tieIndexOf(Number(t.proseVariant) || 0)));
    const free = lines.filter((n) => !said.has(n));
    const pool = free.length ? free : lines;
    const index = pool[keyOf(`${key}::line`) % pool.length];
    // a tie between the same two of the same kind keeps its order of the two names
    const twin = others.find((t) => t.archetypeKey === key);
    const twinFirst = twin ? String(isTurned(twin) ? twin.to : twin.from) : null;
    // a tie that stands as this rule left it keeps its line: what others have come to say since moves no word of it
    const stands = madeAs.has(String(tie.id)) && ties[i].archetypeKey === key && lines.includes(tieIndexOf(Number(ties[i].proseVariant)));
    const variant = stands ? Number(ties[i].proseVariant) : twinFirst !== null && twinFirst !== String(tie.from) ? REVERSED_TIE + index : index;
    next[i] = as(tie, key, strengthsOf(key)[rung], inOrder(tie, key, variant));
    kept.push({ ...madeOf(tie), now: standsAs(next[i]) });
    count(key, 1);
  });
  ties.forEach((tie, i) => { if (same(tie, next[i])) next[i] = tie; else moved.add(String(tie.id)); });
  // a tie of the maker's own keeps no memory; one that left the settlement takes its own with it
  if (!same(kept, settlement?.townPlaces?.ties ?? [])) {
    const { ties: _was, ...rest } = settlement.townPlaces ?? {};
    settlement.townPlaces = { ...rest, ...(kept.length ? { ties: kept } : {}) };
    if (!Object.keys(settlement.townPlaces).length) delete settlement.townPlaces;
  }
  return { ties: moved.size ? next : ties, moved };
}
