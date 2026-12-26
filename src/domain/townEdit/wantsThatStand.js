/**
 * domain/townEdit/wantsThatStand.js: WHICH WANTS OF A PERSON A STEP MAY DEAL AGAIN. A want its maker picked or typed bears the mark of the card's
 * own ledger (`people/chosenLines.js`), and a pass at a step's end leaves it as it is, with two halves of one rule:
 *
 *   picked   it is the forge's own line; it is dealt again only where its own words name a person, a house, a power or a dispute that is gone
 *   typed    it is nobody's line, whatever intent is still stored beside it; it is never dealt again, and is told where it names what is gone
 *
 * The question is `mayDealAgain` (personAttribute.js, which has the tables of every line).
 *   partsGone(people, says, gone)  whom a step deals again whole, and who keeps a want of their own choice and is dealt the other part alone
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round1TiesChosen.test.js
 */
import { makersWant, mayDealAgain } from './personAttribute.js';

/** @typedef {Record<string, unknown>} Rec */
/** @typedef {'short' | 'long'} Part */
/** @typedef {(card: Rec, part: Part) => boolean} Says does this want say what is no longer so? */
/** @typedef {(words: string, intent: Rec) => boolean} Gone do these words name a person, a house, a power or a dispute that is gone? */

export const PARTS = Object.freeze(/** @type {const} */ (['short', 'long']));
export const GOAL_PATHS = Object.freeze(PARTS.map((part) => `goal.${part}`));

/**
 * @param {ReadonlyArray<Rec>} people @param {Says} says @param {Gone} [gone]
 * @returns {{ whole: Set<string>, half: Map<string, Part[]> }} by id: those dealt both wants, and those dealt these parts alone beside a want of their maker's
 */
export function partsGone(people, says, gone) {
  /** @type {Set<string>} */ const whole = new Set();
  /** @type {Map<string, Part[]>} */ const half = new Map();
  for (const card of people) {
    const parts = PARTS.filter((part) => says(card, part) && mayDealAgain(card, part, gone));
    if (!parts.length) continue;
    if (PARTS.some((part) => !parts.includes(part) && makersWant(card, part))) half.set(String(card.id), parts);
    else whole.add(String(card.id));
  }
  return { whole, half };
}
