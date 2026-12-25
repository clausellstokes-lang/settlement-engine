/**
 * generators/npc/tieWiden.js: A ROLLED KIND OF TIE MAY WIDEN (TIES 2; the owner's order of 2026-12-21, "Update and
 * expand ties and quarrels"; the sheet docs/chair/2026-12-21/twenty-fifth/ties/NEW-LINES.md, parts A and B).
 *
 * The roll of the kind stands as it is (`power/relationshipArchetypes.js :: computeRelTension`, then the tie rule,
 * `tieKind.js`). After it, among the rolled kind and those of its new kinds (`TIE_WIDENS`) whose FACT holds of the
 * two people, one is chosen by a key: the stream's seed, the two people, the word "kind". No number of the stream
 * is taken, and each fact is read from the two cards as they stand, never drawn. The strength keeps its rolled rung.
 *
 * `holds(from, to)` reads the pair in the tie's own direction; `leads(a, b)` says the kind's lines name `a` before
 * `b` (absent: written as drawn). A kind whose type word gives each end a part every reader knows (a debt: `from`
 * owes) holds only in that direction, so no reader of the type is told the wrong end.
 */
import { STRESS_ECONOMIC_EFFECTS, pairSharesTrade } from '../../data/npcData.js';
import { yearsBetween } from '../../data/people/workOf.js';
import { TIE_WIDENS } from '../../data/people/widenedTieLines.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { pairOfOneHouse } from '../../domain/facts/pairPlace.js';

/** @typedef {Record<string, any> | null | undefined} Card */

/** A card's power as a number (NaN where it carries none). @param {Card} card */
const powerOf = (card) => (typeof card?.power === 'number' ? card.power : Number.NaN);
/** The powers a card belongs to by a membership that is not veiled, each with its rank. @param {Card} card @returns {Map<string, unknown>} */
const openPowersOf = (card) => new Map((Array.isArray(card?.memberships) ? card.memberships : [])
  .filter((/** @type {any} */ m) => m && m.power && m.veiled !== true).map((/** @type {any} */ m) => [String(m.power), m.rank]));
/** The best open place a card holds in any power (1 the first; past every place for none). @param {Card} card @returns {number} */
const bestPlaceOf = (card) => Math.min(Number.MAX_SAFE_INTEGER, ...[...openPowersOf(card).values()].filter((rank) => typeof rank === 'number'));
/** Whether the greater of two cards could be the other's patron: its best place is not below the other's. @param {Card} greater @param {Card} other */
const standsAsPatron = (greater, other) => bestPlaceOf(greater) <= bestPlaceOf(other);
/** Whether a card's secret says the card owes (its words: owe, owes, owed, owing, debt, debts). @param {Card} card */
const secretSaysOwes = (card) => /\b(owe|owes|owed|owing|debts?)\b/i.test(typeof card?.secret === 'string' ? card.secret
  : `${String(card?.secret?.what ?? '')} ${String(card?.secret?.stakes ?? '')}`);
/** Whether a card carries a secret on it. @param {Card} card */
const carriesSecret = (card) => (typeof card?.secret === 'string' ? card.secret.trim() !== '' : String(card?.secret?.what ?? '').trim() !== '');
/**
 * The two ranks of the first power both cards belong to openly (in the first card's order) where their ranks stand
 * one step apart; null where there is none. @param {Card} a @param {Card} b @returns {[number, number] | null}
 */
const ranksOneApart = (a, b) => {
  const theirs = openPowersOf(b);
  for (const [power, rank] of openPowersOf(a)) {
    const other = theirs.get(power);
    if (typeof rank === 'number' && typeof other === 'number' && Math.abs(rank - other) === 1) return [rank, other];
  }
  return null;
};

/** @type {Readonly<Record<string, Readonly<{ holds: (from: Card, to: Card) => boolean, leads?: (a: Card, b: Card) => boolean }>>>} */
export const WIDENED_TIE_FACTS = Object.freeze({
  // K1: their power stands four or more apart, and the greater holds no lower place than the other; the greater is named first
  patron_favour: Object.freeze({
    holds: (/** @type {Card} */ a, /** @type {Card} */ b) => Math.abs(powerOf(a) - powerOf(b)) >= 4
      && (powerOf(a) > powerOf(b) ? standsAsPatron(a, b) : standsAsPatron(b, a)),
    leads: (/** @type {Card} */ a, /** @type {Card} */ b) => powerOf(a) > powerOf(b),
  }),
  // K2, "Trusted Counsel" (its stored key stays): one of the two holds a better open place in a power than the other. The older of them
  // gives the counsel and is named first (R1 TIES; `domain/people/linesThatFit.js` says a stored one so too); of two of an age, the better placed
  elder_counsel: Object.freeze({
    holds: (/** @type {Card} */ a, /** @type {Card} */ b) => bestPlaceOf(a) !== bestPlaceOf(b),
    leads: (/** @type {Card} */ a, /** @type {Card} */ b) => { const by = yearsBetween(a, b); return by ? by > 0 : bestPlaceOf(a) < bestPlaceOf(b); },
  }),
  // K3: they share a trade (the store's own rule, `npcData.js :: pairSharesTrade`); written as drawn
  shared_calling: Object.freeze({
    holds: (/** @type {Card} */ a, /** @type {Card} */ b) => pairSharesTrade(a, b),
  }),
  // K4: both belong to one power, by a membership that is not veiled on either card; written as drawn
  shared_allegiance: Object.freeze({
    holds: (/** @type {Card} */ a, /** @type {Card} */ b) => { const theirs = openPowersOf(b); return [...openPowersOf(a).keys()].some((p) => theirs.has(p)); },
  }),
  // K5: both belong to one power (not veiled), their ranks in it one step apart; the higher rank (the lower number) first
  precedence_rivals: Object.freeze({
    holds: (/** @type {Card} */ a, /** @type {Card} */ b) => ranksOneApart(a, b) !== null,
    leads: (/** @type {Card} */ a, /** @type {Card} */ b) => { const r = ranksOneApart(a, b); return r !== null && r[0] < r[1]; },
  }),
  // K6: both are of one category, or their institutions share a place (`facts/pairPlace.js`: one family or one face); written as drawn
  long_acquaintance: Object.freeze({
    holds: (/** @type {Card} */ a, /** @type {Card} */ b) => (Boolean(a?.category) && a?.category === b?.category) || pairOfOneHouse(a, b),
  }),
  // K7: exactly one of them is of the religious category; the religious one is named first
  conscience_counsel: Object.freeze({
    holds: (/** @type {Card} */ a, /** @type {Card} */ b) => (a?.category === 'religious') !== (b?.category === 'religious'),
    leads: (/** @type {Card} */ a, /** @type {Card} */ b) => a?.category === 'religious' && b?.category !== 'religious',
  }),
  // K8: exactly one of them is of the economy category, and no secret says that one owes; the tie runs FROM the one
  // who is not (the debtor, named first) TO the one who is (the creditor), so it holds in that direction alone
  money_on_account: Object.freeze({
    holds: (/** @type {Card} */ a, /** @type {Card} */ b) => a?.category !== 'economy' && b?.category === 'economy' && !secretSaysOwes(b),
  }),
  // K9: the one held carries a secret on their card; the one who knows (the card without one, where only one has
  // one) is named first
  secret_between: Object.freeze({
    holds: (/** @type {Card} */ a, /** @type {Card} */ b) => carriesSecret(a) || carriesSecret(b),
    leads: (/** @type {Card} */ a, /** @type {Card} */ b) => carriesSecret(b) && !carriesSecret(a),
  }),
});

const TABLE = /** @type {Record<string, any>} */ (STRESS_ECONOMIC_EFFECTS);

/**
 * The kind a rolled kind stands as, for these two people.
 * @param {any} rolled the kind the roll and the tie rule gave (a STRESS_ECONOMIC_EFFECTS entry)
 * @param {Card} from @param {Card} to @param {unknown} seed the stream's seed
 * @returns {any}
 */
export function widenedTie(rolled, from, to, seed) {
  const key = Object.keys(TABLE).find((k) => TABLE[k] === rolled);
  const into = key && Object.hasOwn(TIE_WIDENS, key) ? TIE_WIDENS[key] : null;
  if (!key || !into) return rolled;
  const among = [key, ...into.filter((k) => Object.hasOwn(WIDENED_TIE_FACTS, k) && TABLE[k] && WIDENED_TIE_FACTS[k].holds(from, to))];
  if (among.length === 1) return rolled;
  return TABLE[among[fnv1a32(`${String(seed ?? '')}::${String(from?.id ?? '')}>${String(to?.id ?? '')}::kind`) % among.length]];
}

/**
 * Whether a new kind's lines name `second` before `first` (so the tie is written with its two cards exchanged).
 * @param {string | undefined} archetypeKey @param {Card} first @param {Card} second @returns {boolean}
 */
export function widenedLeadsLast(archetypeKey, first, second) {
  const fact = archetypeKey && Object.hasOwn(WIDENED_TIE_FACTS, archetypeKey) ? WIDENED_TIE_FACTS[archetypeKey] : null;
  return Boolean(fact?.leads && fact.leads(second, first));
}
