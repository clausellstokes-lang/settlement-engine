/**
 * domain/townEdit/wantsThatStand.js: WHICH WANTS OF A PERSON A STEP MAY DEAL AGAIN. A want its maker picked or typed bears the mark of the card's
 * own ledger (`people/chosenLines.js`), and a pass at a step's end leaves it as it is, with two halves of one rule:
 *
 *   picked   it is the forge's own line, so it speaks of what its intent says; it is dealt again only where what it names is gone
 *   typed    it is nobody's line, whatever intent is still stored beside it; it is never dealt again, and is told where it names what is gone
 *
 *   typedWant(card, part)          the maker's own words, no line of the forge's (personAttribute.js, which has the tables of every line)
 *   goesAnew(card, part, says)     whether a step that finds the part no longer so (`says`) may deal it again
 *   partsGone(people, says)        whom a step deals again whole, and who keeps a want of their own choice and is dealt the other part alone
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round1TiesChosen.test.js
 */
import { isChosen } from '../people/chosenLines.js';
import { typedWant } from './personAttribute.js';

/** @typedef {Record<string, unknown>} Rec */
/** @typedef {'short' | 'long'} Part */
/** @typedef {(card: Rec, part: Part) => boolean} Says */

export const PARTS = Object.freeze(/** @type {const} */ (['short', 'long']));
export const GOAL_PATHS = Object.freeze(PARTS.map((part) => `goal.${part}`));

/** @param {Rec} card @param {Part} part @param {Says} says @returns {boolean} */
export const goesAnew = (card, part, says) => !typedWant(card, part) && says(card, part);

/**
 * @param {ReadonlyArray<Rec>} people @param {Says} says whether a part speaks of what is no longer so
 * @returns {{ whole: Set<string>, half: Map<string, Part[]> }} by id: those dealt both wants, and those dealt these parts alone beside a want of their maker's
 */
export function partsGone(people, says) {
  /** @type {Set<string>} */ const whole = new Set();
  /** @type {Map<string, Part[]>} */ const half = new Map();
  for (const card of people) {
    const gone = PARTS.filter((part) => goesAnew(card, part, says));
    if (!gone.length) continue;
    if (PARTS.some((part) => !gone.includes(part) && /** @type {Rec | undefined} */ (card.goal)?.[part] && isChosen(card, `goal.${part}`))) half.set(String(card.id), gone);
    else whole.add(String(card.id));
  }
  return { whole, half };
}
