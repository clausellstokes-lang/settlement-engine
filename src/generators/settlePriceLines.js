/**
 * generators/settlePriceLines.js: THE SENTENCES THE FORGE STORED THAT STATE A PRICE, on the finished record.
 *
 * Prices are worked last, so each was written knowing none. Here each is said over on the prices the settlement stores
 * (`domain/display/priceLines.js`): the outlook's hooks, how the settlement lives, its last quarrel, the way in, and what its people
 * want. Called once, at the end of `generateSettlementPipeline.js`, after the prices.
 *
 * It writes the record it is handed, and touches none that stores no prices. No randomness, no clock.
 * @enforced-by tests/domain/display/priceLines.test.js
 */
import { goodIsDear, pricedText } from '../domain/display/priceLines.js';
import { pricesOf } from '../domain/facts/prices.js';

/** A want to buy "while the price is still fair" (data/people/goalFamilies.js): the good, and what is said where it is dear already. */
const BUY_NOW = /^(Buy (.+) at the market in bulk this season), while the price is still fair\.$/;

/** @typedef {Record<string, any>} Rec */

/** @param {Rec | null | undefined} holder @param {string} key @param {unknown} record */
const settleField = (holder, key, record) => {
  if (!holder || typeof holder[key] !== 'string') return;
  const said = pricedText(holder[key], record);
  if (said !== holder[key]) holder[key] = said;
};

/**
 * The sentences the forge has stored, on the finished record. A settlement that stores no prices is not touched.
 * @param {unknown} settlement the finished record (written)
 */
export function settlePriceLines(settlement) {
  const s = /** @type {Rec | null | undefined} */ (settlement);
  if (!s || !pricesOf(s)) return;
  for (const hook of Array.isArray(s.economicViability?.plotHooks) ? s.economicViability.plotHooks : []) settleField(hook, 'hook', s);
  settleField(s.economicState, 'situationDesc', s);
  settleField(s.powerStructure, 'recentConflict', s);
  settleField(s, 'arrivalScene', s);
  for (const npc of Array.isArray(s.npcs) ? s.npcs : []) {
    const want = typeof npc?.goal?.short === 'string' ? BUY_NOW.exec(npc.goal.short) : null;
    if (want && goodIsDear(want[2], s)) npc.goal = { ...npc.goal, short: `${want[1]}, before it costs even more.` };
  }
}
