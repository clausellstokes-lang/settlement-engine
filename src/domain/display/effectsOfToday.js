/**
 * domain/display/effectsOfToday.js: WHAT AN OLD EVENT LEFT, BESIDE WHAT IS THERE TODAY (ROUND 1, wealth). The history writes a lasting effect as a habit
 * still kept ("Every household has put grain by against lean years since the shortage"), and asked only the size of the place, or that somebody keeps
 * watch. Each line below says that something is kept to this day, so it is held against the page that prints the thing: the grain in store, the
 * walls and those under arms, the prices, the grain that is sold. Where the page does not bear it, the line says that it was kept up for some years.
 *
 * Read at the print step alone (`historyShown.js`), after the maker's own words are set aside; nothing stored moves, so an older settlement is said
 * anew as well. A record that does not answer keeps its line. Pure: no randomness, no clock.
 * @enforced-by tests/domain/coherence/round1Wealth.test.js
 */
import { factsOf } from '../facts/factsOf.js';
import { atomHolds } from '../facts/factVocabulary.js';
import { sellsOwnGrain } from '../foodways.js';

/** @typedef {Parameters<typeof atomHolds>[1]} Facts */
/** @param {string} atom @param {Facts} facts @returns {boolean} the page says that it is not so */
const denied = (atom, facts) => atomHolds(atom, facts) === false;
/** @param {Facts} facts */
const littleInStore = (facts) => denied('stores: \u2265 3', facts);
/** @param {Facts} facts */
const nobodyDrills = (facts) => (denied('garrison', facts) && denied('militia', facts)) || atomHolds('crisis: occupied', facts) === true; // ROUND 2 (force, 4): occupiers let nobody of the place keep towers, musters or a levy
/** @param {Facts} facts */
const noWallsOrDrills = (facts) => denied('walls', facts) || nobodyDrills(facts);
/** @param {Facts} facts @param {unknown} settlement */
const neverOverOrSold = (facts, settlement) => denied('food surplus', facts) && !sellsOwnGrain(settlement);
/** A price nobody holds down: a famine or a siege is on, or food is dear. @param {Facts} facts */
const pricesRunFree = (facts) => ['famine', 'crisis: under_siege', 'dear food'].some((atom) => atomHolds(atom, facts) === true);

/** The line as the history stores it, when the page denies it, and what is said then. @type {ReadonlyArray<readonly [RegExp, (facts: Facts, settlement: unknown) => boolean, string]>} */
const KEPT_TO_THIS_DAY = Object.freeze([
  [/^Emergency grain reserves mandated by ordinance since the shortage$/, littleInStore, 'Grain was kept in reserve by ordinance for some years after the shortage'],
  [/^Every household has put grain by against lean years since the shortage$/, littleInStore, 'Every household put grain by for some years after the shortage'],
  [/^Watch towers and muster drills maintained since the alarm$/, noWallsOrDrills, 'Watch towers were manned and musters held for some years after the alarm'],
  [/^A standing levy roster kept ready in the (\w+) archive$/, nobodyDrills, 'A levy roster drawn up at the time still lies in the $1 archive'],
  [/^Price ceilings on the affected goods still enforced in lean seasons$/, pricesRunFree, 'Price ceilings were set on the affected goods for some years afterwards'],
  [/^In lean seasons the affected goods are still shared out by agreement$/, pricesRunFree, 'For some years the affected goods were shared out by agreement in lean seasons'],
  [/^Some of its rules on the price of grain are still in force$/, pricesRunFree, 'Its rules on the price of grain were kept for some years'],
  [/^The families who signed it still have first call on the grain sales$/, neverOverOrSold, 'The families who signed it had first call on the grain sales for some years'],
]);

/** @param {string} line a lasting effect as stored, with or without its stop @param {unknown} settlement @returns {string} */
export function effectOfToday(line, settlement) {
  const stop = line.endsWith('.') ? '.' : '', bare = stop ? line.slice(0, -1) : line;
  const row = KEPT_TO_THIS_DAY.find(([was]) => was.test(bare));
  if (!row || !settlement || typeof settlement !== 'object') return line;
  const facts = /** @type {Facts} */ (factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (settlement)));
  return row[1](facts, settlement) ? bare.replace(row[0], row[2]) + stop : line;
}
