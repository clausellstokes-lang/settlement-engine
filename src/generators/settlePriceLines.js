/**
 * generators/settlePriceLines.js: THE SENTENCES THE FORGE STORED THAT STATE A PRICE, on the finished record.
 *
 * Prices are worked last, so each was written knowing none. Here each is said over on the prices the settlement stores
 * (`domain/display/priceLines.js`): the outlook's hooks, how the settlement lives, its last quarrel, the way in, and what its people
 * want. The way in is held against the account too: a trade that it stops is not shown at work. Called once, at the end of `generateSettlementPipeline.js`, after the prices.
 *
 * It writes the record it is handed, and touches none that stores no prices. No randomness, no clock.
 * @enforced-by tests/domain/display/priceLines.test.js
 */
import { pricedText } from '../domain/display/priceLines.js';
import { wantOnPrices } from '../domain/display/wantOnPrices.js';
import { pricesOf } from '../domain/facts/prices.js';
import { isChosen } from '../domain/people/chosenLines.js';
import { sceneOnTheAccount } from './narrative/arrivalScene.js';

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
  if (typeof s.arrivalScene === 'string') s.arrivalScene = sceneOnTheAccount(s); // the trades it shows at work, on the account that stops them
  settleField(s, 'arrivalScene', s);
  for (const npc of Array.isArray(s.npcs) ? s.npcs : []) {
    const [short, long] = ['short', 'long'].map((part) => (isChosen(npc ?? {}, `goal.${part}`) ? npc.goal?.[part] : wantOnPrices(npc?.goal?.[part], s, npc?.institution?.key))); // one its maker chose stands
    if (short !== npc?.goal?.short || long !== npc?.goal?.long) npc.goal = { ...npc.goal, short, long };
  }
}
