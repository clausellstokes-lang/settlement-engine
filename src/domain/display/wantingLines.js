/**
 * domain/display/wantingLines.js: A GOOD IS LATE, SHORT, HELD BY ONE HAND OR CUT OFF ONLY WHERE ITS PRICE OR A MARK SAYS SO.
 *
 * What a crisis or a maker takes from a settlement is felt down the line: the good costs more, and who works it is marked short of it. A sentence that
 * says "the rafts are a month late" beside the usual price is the one line that felt it alone. Each sentence here names the goods it speaks of; it
 * stands where one of them is dear (`facts/prices.js`) or an institution is marked short of one (`economicState.supplyMarks`), and where neither is
 * so the same trouble is told while the good still comes. Where a settlement stores no prices every sentence stands as it is.
 *
 * `priceLines.js :: pricedText` asks here last, so the forge's stored sentences and those a saved settlement holds are said on one rule.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/slipsEconomyWords.test.js
 */
import { pricesOf } from '../facts/prices.js';

const IRON = Object.freeze(['bar_iron', 'iron_ore']), TIMBER = Object.freeze(['timber', 'sawn_timber']), GRAIN = Object.freeze(['grain', 'flour', 'bread']);

const IRON_STILL_COMES = 'The carters who bring the iron want guards before they set out again, and will not say what they saw on the road.';
const TIMBER_STILL_COMES = 'The men who bring the timber found something where it is cut, and will not say what.';
const IRON_INSIDE = 'There is iron enough for now, and those who hold the walls want to know how much.';
const TIMBER_INSIDE = 'There is timber enough for now, and those who hold the walls want to know how much.';

/** @typedef {Readonly<{ said: string, of: ReadonlyArray<string>, still: string }>} Wanting `said` where one of the goods is wanting (none named: any), else `still` */
/** @type {ReadonlyArray<Wanting>} the outlook's hooks (`generators/economy/foodBalance.js`, `outlookHookSiblings.js`) and a tension's words (`data/historyData.js`) */
export const WANTING_LINES = Object.freeze([
  { said: 'The iron carts are three weeks late and the carters will not say why. What iron there is will not last long, and after that no tool gets mended.', of: IRON, still: IRON_STILL_COMES },
  { said: 'The iron carts are three weeks late and the carters will not say why. Broken tools stay broken, and work waits.', of: IRON, still: IRON_STILL_COMES },
  { said: 'War has taken the iron. The metal suppliers sell to the armies first, so the smiths have nothing to mend tools with and work is slowing down.', of: IRON, still: 'The iron carts still come through the war, and the armies have begun to ask the carters where they are bound.' },
  { said: 'War has taken the iron. The metal suppliers sell to the armies first, so the iron for tools and repairs no longer arrives and work is slowing down.', of: IRON, still: 'The iron carts still come through the war, and the armies have begun to ask the carters where they are bound.' },
  { said: 'Since the siege cut off the iron, the smiths have nothing to mend tools with, and work is slowing down.', of: IRON, still: IRON_INSIDE },
  { said: 'Since the siege cut off the iron, nobody can get a broken tool mended, and work is slowing down.', of: IRON, still: IRON_INSIDE },
  { said: 'The timber rafts are a month late, and the builders have only what is left in the yards.', of: TIMBER, still: TIMBER_STILL_COMES },
  { said: 'The timber carts are a month late, and the builders have only what is left in the yards.', of: TIMBER, still: TIMBER_STILL_COMES },
  { said: 'The siege has cut off the timber, and the builders are bidding against each other for what is left in the yards.', of: TIMBER, still: TIMBER_INSIDE },
  { said: 'Nobody knows where the next load of timber will come from, and the builders have only what is in the yards.', of: TIMBER, still: 'The builders have timber enough for now, and want somebody to find out who else would sell it to them.' },
  { said: "and the settlement's building and shipbuilding trades stall without it. Somebody must find another supplier, or go and see what is in those woods.", of: TIMBER, still: 'and there is still enough of it for now. Somebody must go and see what is in those woods.' },
  { said: "and the settlement's building trades stall without it. Somebody must find another supplier, or go and see what is in those woods.", of: TIMBER, still: 'and there is still enough of it for now. Somebody must go and see what is in those woods.' },
  { said: 'One importer now holds all the grain that comes in from outside and chooses who may buy it. The locals are arguing over whether to find another supplier or take the grain.', of: GRAIN, still: 'Nearly all the grain from outside comes in by one importer, who has begun to ask for favours. The locals are arguing over whether to find a second.' },
  { said: 'Bandits are taking the food caravans, and the town has posted a bounty for clearing the trade road. Carters who got away say the robbers looked like families who had fled somewhere worse.', of: GRAIN, still: 'Bandits watch the road that the food carts use, and the town has posted a bounty for clearing it. Carters say they look like families who have fled somewhere worse.' },
  { said: 'A town upstream has dammed the river or turned it, and the grain boats are stuck in low water.', of: GRAIN, still: 'A town upstream talks of damming the river, which would leave the grain boats in low water.' },
  { said: "Ships sit across the harbour mouth, an enemy's or pirates', and nothing enters or leaves.", of: GRAIN, still: "Ships lie off the harbour mouth, an enemy's or pirates', and have stopped nobody yet." },
  { said: 'After a poor harvest somewhere else, less grain comes in every week.', of: GRAIN, still: 'There was a poor harvest somewhere else, and those who bring the grain in are waiting to see what comes of it.' },
  // the shortage a tension tells of: any good
  { said: 'A store of the scarce goods is being kept off the market on purpose', of: [], still: 'A store of goods is being kept off the market until the price goes up' },
  { said: 'Someone destroyed the other supply route to make the goods scarce', of: [], still: 'Someone means to destroy the other supply route, so that goods grow scarce' },
].map((row) => Object.freeze(row)));

/** The outlook's lines on a gap of food: a place that feeds itself (`facts/foodGap.js`) has none of them. */
const ON_A_GAP = Object.freeze([
  'The settlement grows less food than it eats, and a merchant has offered', 'The settlement is starving', 'One importer now holds all the grain', 'Nearly all the grain from outside comes in by one importer',
  'Bandits are taking the food caravans', 'Bandits watch the road that the food carts use', 'A town upstream has dammed the river', 'A town upstream talks of damming the river',
  'Ships sit across the harbour mouth', 'Ships lie off the harbour mouth',
]);
/** @param {unknown} text a hook of the outlook @returns {boolean} whether it speaks of a gap of food */
export const speaksOfAFoodGap = (text) => typeof text === 'string' && ON_A_GAP.some((lead) => text.startsWith(lead));

/**
 * Whether a settlement feels the want of a good: one of the wares is dear, or an institution is marked short of one. Undefined where it stores no prices.
 * @param {ReadonlyArray<string>} wares @param {unknown} record the settlement @returns {boolean | undefined}
 */
export function goodIsWanting(wares, record) {
  const prices = pricesOf(record);
  if (!prices) return undefined;
  if (wares.length === 0 ? prices.dearAny : wares.some((ware) => prices.dear.includes(ware))) return true;
  const marks = /** @type {{ economicState?: { supplyMarks?: unknown } | null } | null | undefined} */ (record)?.economicState?.supplyMarks;
  return (Array.isArray(marks) ? marks : []).some((mark) => (mark?.state === 'short' || mark?.state === 'stopped') && Array.isArray(mark.wares) && (wares.length === 0 || mark.wares.some((/** @type {string} */ ware) => wares.includes(ware))));
}

/** A text whose sentences on the want of a good stand only where the settlement feels it. @param {string} text @param {unknown} record @returns {string} */
export function wantingText(text, record) {
  return WANTING_LINES.reduce((line, { said, of, still }) => (line.includes(said) && goodIsWanting(of, record) === false ? line.split(said).join(still) : line), text);
}
