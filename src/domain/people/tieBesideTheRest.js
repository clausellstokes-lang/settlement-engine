/**
 * domain/people/tieBesideTheRest.js: WHAT EVERY LINE OF A TIE IS ASKED BESIDE THE REST OF THE SETTLEMENT (R2 PERSONS, classes 2, 5 and 10;
 * docs/chair/2026-12-25/round-2/STATE-persons.md). `linesThatFit.js :: TIE_LINE_ASKS` holds it as its last entry; the line that is refused
 * gives way to the next of the same kind that can be said. The kind of a tie, its strength and its two people stand.
 *
 *   ABOVE THE ONE WHO RULES (5)   a patron who chooses between the two, a post that is filled, a place above, a good word that one works
 *                                 under: none of it is said of whoever rules here. So it is right at a birth, and when the seat passes.
 *   BESIDE THE HUNT (2)           where the page says that the hall fights the criminals, or that no criminal has a hold on it, whoever
 *                                 rules, or leads the guards, is not said to back one of them openly, to trust one wholly, or to arrest whom
 *                                 one of them names. What is left is need, a secret, a debt or an old acquaintance.
 *   MONEY THAT HAS RUN OUT (10)   `data/people/secretsOfMoney.js`.
 *
 * Every line of every kind was read by itself (2026-12-25) and is marked by its number. Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round2Persons.test.js
 */
import { MONEY_RUN_OUT, MONEY_TO_SPARE } from '../../data/people/secretsOfMoney.js';
import { heldCardLine } from '../../data/people/personMention.js';

/** @typedef {{ power?: unknown, rank?: unknown, veiled?: unknown }} Membership */
/** @typedef {{ category?: unknown, memberships?: unknown, secret?: { what?: unknown } | null }} Card what is read of a person */
/** @typedef {{ faction?: unknown, name?: unknown, category?: unknown, of?: unknown } | null} Power */
/** @typedef {{ powerStructure?: { factions?: unknown, criminalCaptureState?: unknown } | null }} Town what is read of a settlement */
/** @typedef {Readonly<Record<string, Readonly<Record<number, 'r' | 's' | 'rs'>>>>} Marks a kind, the number of a line, and of whom it cannot be said: `r`, whom the line names first, `s`, or either */

/** The lines that put somebody above one of the two. @type {Marks} */
export const PUTS_SOMEBODY_ABOVE = Object.freeze({
  peer_rivalry: Object.freeze({ 0: 'rs', 1: 'rs', 4: 'rs', 5: 'r', 6: 'rs', 7: 'rs' }),
  shared_calling: Object.freeze({ 3: 's' }),
  elder_counsel: Object.freeze({ 7: 's' }),
  patron_favour: Object.freeze({ 0: 's', 1: 's', 3: 's', 4: 's', 5: 's', 6: 's', 7: 's' }),
  precedence_rivals: Object.freeze({ 0: 's', 1: 's', 3: 's', 5: 's', 7: 's' }),
  gov_mil_friction: Object.freeze({ 1: 's', 4: 's', 6: 's', 7: 's' }),
});

/** The lines of open support, of full trust, or of arranged arrests, between one who hunts and one who is hunted. @type {Readonly<Record<string, ReadonlyArray<number>>>} */
export const TOO_CLOSE_FOR_A_HUNT = Object.freeze({
  wary_alliance: Object.freeze([0, 1, 3, 4, 5, 6, 7]),
  genuine_respect: Object.freeze([0, 1, 2, 3, 5, 6, 7]),
  elder_counsel: Object.freeze([0, 1, 2, 3, 7]),
  conscience_counsel: Object.freeze([1, 3, 5, 6, 7]),
  long_acquaintance: Object.freeze([5, 6]),
  shared_calling: Object.freeze([0, 1, 2, 3, 4, 5, 7]),
  shared_allegiance: Object.freeze([1, 2, 4, 6, 7]),
  patron_favour: Object.freeze([0, 1, 2, 4, 7]),
  mutual_leverage: Object.freeze([4, 7, 10]),
  mentor_legacy: Object.freeze([5, 7]),
  old_debt: Object.freeze([5, 8]),
  mil_crim_corruption: Object.freeze([2, 3, 4, 5, 6, 7]),
  handler_patron: Object.freeze([5]),
  econ_crim_blur: Object.freeze([4, 6]),
  rel_crim_fraud: Object.freeze([5]),
});

const NOT_ONE = /** @type {const} */ ([]);
const RUN_OUT = MONEY_RUN_OUT.map((line) => new RegExp(`^${line.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.+?')}$`));
/** Whether this person's secret says that their money has run out; false where the record tells no secret. @param {Card} card @returns {boolean} */
export const moneyRunOut = (card) => { const what = heldCardLine(String(card?.secret?.what ?? '').trim()); return what !== '' && RUN_OUT.some((re) => re.test(what)); };

/** @param {Card} card @returns {Membership[]} the powers this person is openly of */
const openly = (card) => (Array.isArray(card?.memberships) ? /** @type {Membership[]} */ (card.memberships).filter((m) => m && m.veiled !== true) : []);

/**
 * The facts of the settlement that these asks read. @param {Town} s @param {(card: Card) => boolean} rules
 * @returns {{ rules: (card: Card) => boolean, hunts: (card: Card) => boolean, hunted: (card: Card) => boolean }}
 */
export function besideFactsOf(s, rules) {
  const powers = /** @type {Power[]} */ (Array.isArray(s.powerStructure?.factions) ? s.powerStructure.factions : []);
  const ofKind = (/** @type {string} */ kind) => new Set(powers.flatMap((f) => (f && f.category === kind && !f.of ? [f.faction, f.name] : [])).filter(Boolean));
  const [force, crime] = [ofKind('military'), ofKind('criminal')];
  // what the page says of the hall and the criminals; a record that says nothing of it refuses nothing
  const free = /^(?:adversarial|none)$/.test(String(s.powerStructure?.criminalCaptureState ?? ''));
  return {
    rules,
    /** one who rules, or the first of the guards, where the criminals have no hold on the hall */
    hunts: (card) => free && card.category !== 'criminal' && (rules(card) || openly(card).some((m) => m.rank === 1 && force.has(m.power))),
    hunted: (card) => card.category === 'criminal' || openly(card).some((m) => crime.has(m.power)),
  };
}

/** @param {'r' | 's' | 'rs' | undefined} mark @param {Card} r @param {Card} s @param {(card: Card) => boolean} is */
const saidOf = (mark, r, s, is) => Boolean(mark) && ((mark !== 's' && is(r)) || (mark !== 'r' && is(s)));

/**
 * Whether a line of a tie can be said beside the rest of the settlement.
 * @param {Card} r whom the line names first @param {Card} s @param {{ beside: ReturnType<typeof besideFactsOf> }} f
 * @param {{ kind: string, at: number }} line @returns {boolean}
 */
export function besideTheRest(r, s, f, { kind, at }) {
  if (saidOf(PUTS_SOMEBODY_ABOVE[kind]?.[at], r, s, f.beside.rules)) return false;
  if (saidOf(MONEY_TO_SPARE[kind]?.[at], r, s, moneyRunOut)) return false;
  return !((TOO_CLOSE_FOR_A_HUNT[kind] ?? NOT_ONE).includes(at) && ((f.beside.hunts(r) && f.beside.hunted(s)) || (f.beside.hunts(s) && f.beside.hunted(r))));
}
