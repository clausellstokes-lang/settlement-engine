/**
 * domain/display/priceLines.js: THE SENTENCES THAT STATE A PRICE, SAID OVER ON THE PRICES THE SETTLEMENT HOLDS.
 *
 * Prices are worked last, so a sentence written during the forge knows none, and many a page's sentence was written before there were
 * any. Where a settlement stores its prices (`economicState.priceSteps`), each sentence below is said over: the first of its lines
 * whose facts hold is printed in its place, and an empty one takes the clause out. Where it stores none, every sentence stands as it is,
 * letter for letter.
 *
 *   pricedText(text, record)      a sentence a page draws
 *   settlePriceLines(settlement)  the sentences the forge stores, on the finished record (`generateSettlementPipeline.js`)
 *
 * NOT SETTLED: a crisis's own summary (`stress[].summary`). A change of the settlement holds the crises as stored, so the summary is said
 * over where it is printed (`crisis/crisisPage.js`, `crisis/crisisSummaryVantage.js`, the PDF's outlook), on the prices of the day.
 *
 * THE KEYS are the sentences of today, spelled as their writers spell them; tests/lint/priceLines.walker.test.js holds each to its
 * writer. A pool with lines to spare declares its price facts on its own rows instead (daily life, the voices, the state prose).
 *
 * Pure but for `settlePriceLines`, which writes the record it is handed. No randomness, no clock.
 * @enforced-by tests/domain/display/priceLines.test.js
 * @enforced-by tests/lint/priceLines.walker.test.js
 */
import { filterDeclared, lineText } from '../facts/drawDeclared.js';
import { pricesOf } from '../facts/prices.js';
import { goodsOfListName } from '../supply/listNameGoods.js';

/** @typedef {Readonly<{ text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string> }>} PriceLine */

/** @param {string} text @param {...string} needs @returns {PriceLine} */
const where = (text, ...needs) => Object.freeze({ text, needs: Object.freeze(needs) });
/** What is said where none of the lines before it holds. @param {string} text @returns {PriceLine} */
const otherwise = (text) => Object.freeze({ text });

/** One event of the iron trade that names no price: the late carts, with a smith and without (`outlookHookSiblings.js`). */
const LATE_CARTS = 'The iron carts are three weeks late and the carters will not say why. What iron there is goes out in rations, and work waits on mended tools.';
const LATE_CARTS_NO_SMITH = 'The iron carts are three weeks late and the carters will not say why. Broken tools stay broken, and work waits.';

/** @type {Readonly<Record<string, ReadonlyArray<PriceLine>>>} today's sentence, or the clause of it that states the price → what is said */
export const PRICE_LINES = Object.freeze({
  // ── the outlook's hooks (generators/economy/foodBalance.js, outlookHookSiblings.js) ──
  ', and its price climbs every week.': [where(', and its price climbs every week.', 'dear food'), otherwise(', and there is less of it every week.')],
  ' costs more every week. The settlement must decide what it can still afford to ': [
    where(' costs more every week. The settlement must decide what it can still afford to ', 'dear food'),
    otherwise(' grows less every week. The settlement must decide what it can still afford to '),
  ],
  'A poor harvest somewhere else has spiked the price of grain.': [
    where('After a poor harvest somewhere else, grain costs more than usual here.', 'dear: grain'),
    otherwise('After a poor harvest somewhere else, less grain comes in every week.'),
  ],
  'Iron has doubled in price this season, and tools are being mended with scrap. Work slows, and people are starting to complain.': [
    where('Iron costs at least double this season, and tools are being mended with scrap. Work slows, and people are starting to complain.', 'very dear: bar_iron'),
    otherwise(LATE_CARTS),
  ],
  'Iron has doubled in price this season, and metal for tools and repairs is hard to come by. Work slows, and people are starting to complain.': [
    where('Iron costs at least double this season, and metal for tools and repairs is hard to come by. Work slows, and people are starting to complain.', 'very dear: bar_iron'),
    otherwise(LATE_CARTS_NO_SMITH),
  ],
  'A new toll on the iron road has made metal dear. People blame whoever set it, and the tools still need mending.': [
    where('Iron costs more than usual since a new toll was set on the iron road. People blame whoever set it, and the tools still need mending.', 'dear: bar_iron'),
    otherwise(LATE_CARTS),
  ],
  'A new toll on the iron road has made metal dear. Nobody will say who set it, and the tools still need mending.': [
    where('Iron costs more than usual since a new toll was set on the iron road. Nobody will say who set it, and the tools still need mending.', 'dear: bar_iron'),
    otherwise(LATE_CARTS_NO_SMITH),
  ],
  // ── how the settlement lives, in a famine (generators/economy/prosperity.js) ──
  'The market still opens, but most people cannot afford what is on the stalls, and those without grain are growing desperate.': [
    where('The market still opens, but most people cannot afford what is on the stalls, and those without grain are growing desperate.', 'dear food'),
    otherwise('The market still opens, but there is little on the stalls, and those without grain are growing desperate.'),
  ],
  'What food is sold costs more than most people can pay, and those without grain are growing desperate.': [
    where('What food is sold costs more than most people can pay, and those without grain are growing desperate.', 'dear food'),
    otherwise('Little food is sold, and those without grain are growing desperate.'),
  ],
  // ── a war (generators/stressNarrative.js, power/governingStressVignettes.js) ──
  'Food prices have doubled.': [
    where('Food costs at least double.', 'very dear: bread'), where('Food costs at least double.', 'very dear: flour'), where('Food costs at least double.', 'very dear: grain'),
    otherwise('The fields are short of hands.'),
  ],
  ' prices are high,': [where(' much here costs more than usual,', 'dear any'), otherwise('')],
  ' Prices have risen and will rise again.': [where(' Much here costs more than usual.', 'dear any'), otherwise('')],
  // ── a crisis by surface (domain/crisis/crisisSummaryVantage.js) ──
  'lives on what it has stored, and whoever holds food can name their price.': [
    where('lives on what it has stored, and whoever holds food can name their price.', 'dear food'),
    otherwise('lives on what it has stored, and whoever holds food decides who gets it.'),
  ],
  'food costs more every week, and people spend every coin they have on it.': [
    where('food costs more every week, and people spend every coin they have on it.', 'dear food'),
    otherwise('there is less food every week, and people spend every coin they have on it.'),
  ],
  'what money there is goes on food, and whoever sells grain names the price.': [
    where('what money there is goes on food, and whoever sells grain names the price.', 'dear food'),
    otherwise('what money there is goes on food, and whoever holds grain decides who gets it.'),
  ],
  'those who sell keep their prices and their opinions to themselves.': [
    where('those who sell keep their prices and their opinions to themselves.', 'dear any'),
    otherwise('those who sell keep their opinions to themselves.'),
  ],
  'the drivers who still come travel in company and charge more for it.': [
    where('the drivers who still come travel in company and charge more for it.', 'dear any'),
    otherwise('the drivers who still come travel in company.'),
  ],
  'more is spent on keeping the roads safe, and what does arrive costs more.': [
    where('more is spent on keeping the roads safe, and what does arrive costs more.', 'dear any'),
    otherwise('more is spent on keeping the roads safe, and what does arrive comes late.'),
  ],
  "The war drives {name}'s prices: some goods grow scarce,": [
    where("The war drives {name}'s prices: some goods grow scarce,", 'dear any'),
    otherwise("The war weighs on {name}'s trade: some goods grow scarce,"),
  ],
  'it touches every household: the prices, the news, the carts going by.': [
    where('it touches every household: the prices, the news, the carts going by.', 'dear any'),
    otherwise('it touches every household: the news, the carts going by.'),
  ],
  'in {name} prices move with every piece of news from the front.': [
    where('in {name} prices move with every piece of news from the front.', 'dear any'),
    otherwise('in {name} trade waits on every piece of news from the front.'),
  ],
  // ── why a quarrel is here (data/tensionCauses.js; display/tensionDescriptionShown.js) ──
  'those who hoard it set prices others cannot meet.': [
    where('those who hoard it set prices others cannot meet.', 'dear food'), otherwise('those who hoard it will not share it.'),
  ],
  'supplies of a vital good are thin, and their price has climbed beyond many.': [
    where('supplies of a vital good are thin, and their price has climbed beyond many.', 'dear any'),
    otherwise('supplies of a vital good are thin, and some are keeping back what they have.'),
  ],
  'the goods the people need most are scarce and dear.': [
    where('the goods the people need most are scarce and cost more than usual.', 'dear any'), otherwise('the goods the people need most are scarce.'),
  ],
  'has given out, and what remains is hoarded or priced beyond many.': [
    where('has given out, and what remains is hoarded or priced beyond many.', 'dear food'),
    otherwise('has given out, and some are keeping back what remains.'),
  ],
  'the place runs short, and the hoarders and the high prices follow.': [
    where('the place runs short, and the hoarders and the high prices follow.', 'dear food'), otherwise('the place runs short, and the hoarders follow.'),
  ],
  'kept back by some and priced beyond others.': [
    where('kept back by some and priced beyond others.', 'dear any'), otherwise('and kept back by some while others go without.'),
  ],
  'a shortage of a vital good sets hoarders against those who cannot meet the price.': [
    where('a shortage of a vital good sets hoarders against those who cannot meet the price.', 'dear any'),
    otherwise('a shortage of a vital good sets hoarders against those who go without.'),
  ],
  'is in short supply, and its price has climbed beyond many.': [
    where('is in short supply, and its price has climbed beyond many.', 'dear any'), otherwise('is in short supply, and there is not enough for everyone.'),
  ],
  'causing hoarding and price gouging': [where('causing hoarding and price gouging', 'dear any'), otherwise('causing hoarding')],
  'some are hoarding it while others cannot pay the prices asked': [
    where('some are hoarding it while others cannot pay the prices asked', 'dear any'), otherwise('some are hoarding it while others go without'),
  ],
  // ── the way in (data/arrivalProse.js) ──
  'and the few jars left are dear.': [
    where('and the few jars left cost more than usual.', 'dear: reagents'), where('and the few jars left cost more than usual.', 'dear: potions'),
    otherwise('and only a few jars are left.'),
  ],
  'but the work is slow and dear for want of what it takes.': [otherwise('but the work is slow for want of what it takes.')],
  // ── what follows when a chain fails (domain/supplyChainState.js) ──
  'bread prices climb;': [where('bread prices climb;', 'dear: bread'), otherwise('bread runs short;')],
  'craft prices rise;': [where('craft prices rise;', 'dear any'), otherwise('craft goods run short;')],
});

const SENTENCES = Object.keys(PRICE_LINES);

/**
 * The text on the prices the record holds; the text itself where it holds none.
 * @template T @param {T} text @param {unknown} record the settlement @returns {T}
 */
export function pricedText(text, record) {
  if (typeof text !== 'string') return text;
  const prices = pricesOf(record);
  if (!prices) return text;
  /** @type {string} */
  let out = text;
  for (const said of SENTENCES) {
    if (!out.includes(said)) continue;
    const [line] = filterDeclared(PRICE_LINES[said], { facts: { prices }, poolId: 'priceLines:PRICE_LINES', surface: 'prices', drawKind: 'T' });
    out = out.split(said).join(line ? String(lineText(line)) : '');
  }
  return /** @type {T} */ (/** @type {unknown} */ (out));
}

/** The goods the resource table names that the goods' own table does not. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
const PLAIN_GOODS = Object.freeze({ metal: Object.freeze(['bar_iron']), 'metal ore': Object.freeze(['iron_ore']), gems: Object.freeze(['gems']), livestock: Object.freeze(['livestock']), game: Object.freeze(['meat']) });

/**
 * Whether a good, by its printed name, costs one and a half times the usual or more. Two goods in one name ("wool and flax"): either.
 * @param {unknown} good @param {unknown} record the settlement
 * @returns {boolean | undefined} undefined where the settlement stores no prices
 */
export function goodIsDear(good, record) {
  const prices = pricesOf(record);
  if (!prices) return undefined;
  const name = String(good ?? '').trim().toLowerCase();
  return [name, ...name.split(/ (?:and|or) /)].some((n) => (goodsOfListName(n) || PLAIN_GOODS[n] || []).some((ware) => prices.dear.includes(ware)));
}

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
