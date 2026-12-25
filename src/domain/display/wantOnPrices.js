/**
 * domain/display/wantOnPrices.js: A PERSON'S WANT ON THE PRICES THE RECORD HOLDS. A want to buy a good "while the price is still fair" is said over where
 * the good is dear already or is not to be had, and a want to make the most of "the good times" where trade is slow at the house it names. The forge says it
 * on the finished record (`generators/settlePriceLines.js`), and a stored want is said over the same way where it is printed (`npcInteriorityRead.js`).
 *
 * It stands apart from `priceLines.js` because it reads the settlement's ventures and the houses' names, which ride another chunk (vite.config.js ::
 * FIRSTPAINT2_LAZY_DOMAIN). Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/slipsEconomyWords.test.js
 */
import { ventureHouseOf } from '../facts/houseInputAtHand.js';
import { pricesOf } from '../facts/prices.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { institutionSentenceNoun } from './institutionSentenceNoun.js';
import { goodIsDear } from './priceLines.js';
import { isPriceStep, priceRankOf } from './priceWords.js';

/** A want to buy "while the price is still fair" (data/people/goalFamilies.js): the good, and what is said where it is dear already. */
const BUY_NOW = /^(Buy (.+) at the market in bulk this season), while the price is still fair\.$/;
/** A want to make the most of a boom (the same file): the house it is wanted at. */
const GOOD_TIMES = /^Make the most of the good times at (.+), and put something by\.$/;

/**
 * Whether trade is slow at a house a sentence names ("the taverns", "the tanner's yard"): some of what it sells costs less than usual, for want of buyers or
 * because there is more of it than needed, and nothing it sells costs more. @param {string} named @param {unknown} record @returns {boolean}
 */
function tradeIsSlowAt(named, record) {
  const s = /** @type {{ availableServices?: unknown }} */ (record);
  const said = ` ${named.toLowerCase().replaceAll('\u2019', "'").replace(/[^a-z']+/g, ' ')} `;
  const bare = (/** @type {unknown} */ name) => String(institutionSentenceNoun(name, /** @type {never} */ (record))).toLowerCase().replaceAll('\u2019', "'").replace(/[^a-z']+/g, ' ').trim();
  const houses = liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (record)).map((i) => String(i?.name ?? '')).filter((name) => { const noun = bare(name); return noun && (said.includes(` ${noun} `) || said.includes(` ${noun}'s `)); });
  if (houses.length === 0) return false;
  const longest = houses.reduce((a, b) => (bare(b).length > bare(a).length ? b : a));
  const rows = (s.availableServices && typeof s.availableServices === 'object' ? Object.values(s.availableServices) : []).flat()
    .filter((row) => row && typeof row === 'object' && row.institution === longest && isPriceStep(row.price)).map((row) => priceRankOf(row.price));
  const usual = priceRankOf('usual');
  return rows.some((rank) => rank < usual) && !rows.some((rank) => rank > usual);
}

/** Whether the page says of this good that none lies near and none is brought in: it is what the settlement's failed venture lacks. @param {string} good @param {unknown} record */
const noneToBuy = (good, record) => ventureHouseOf(/** @type {Parameters<typeof ventureHouseOf>[0]} */ (record))?.line.includes(` no ${good} lies near and none is brought in`) === true;

/**
 * A person's want on the prices the record holds; the want itself where it names no fair price and no good times, or the settlement bears it out.
 * @template T @param {T} want @param {unknown} record the settlement @returns {T | string}
 */
export function wantOnPrices(want, record) {
  if (typeof want !== 'string') return want;
  const buy = BUY_NOW.exec(want);
  if (buy) return goodIsDear(buy[2], record) ? `${buy[1]}, before it costs even more.` : noneToBuy(buy[2], record) ? `Find someone who will bring ${buy[2]} here, and buy it in bulk.` : want;
  const times = GOOD_TIMES.exec(want);
  return times && pricesOf(record) && tradeIsSlowAt(times[1], record) ? `Keep ${times[1]} going until trade picks up, and put something by.` : want;
}
