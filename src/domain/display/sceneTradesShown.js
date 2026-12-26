/**
 * domain/display/sceneTradesShown.js: THE WAY IN SHOWS A SMITH, A MILL OR AN OVEN AT WORK ONLY WHERE ONE WORKS TODAY. The scene is a stored text, dealt before the
 * account of goods was worked, and it stays when a maker takes the iron off the imports: "the anvils ring all day long" beside "Stopped for lack of iron". At the page's
 * last step (townPrinted.js) each such line is said by the state of its trade, as the page itself marks the institutions of it (`supplyShown.js :: rowWordOf`):
 *
 *   works     somebody of the trade bears no mark, or only that of a crisis which leaves him some of his work, or nobody of the trade stands here: the line itself
 *   curtailed (rows that need the whole trade, `full`, or somebody at full work, `loud`) a crisis leaves them a part of their work, and nobody lacks a good: `slow`
 *   short     all of them lack a good, and not all have stopped: a house that is short works on with less, so the line is the softer one (`soft`)
 *   stopped   every one of them has stopped: the line that says so (`rest`)
 *
 * All three texts are the scene's own or stand in the state file of the lane. The stored text is never written: what was dealt comes back once the trade works again.
 * `also` holds other texts that a record may have stored for the row. Without an account nothing is said over. Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/coherence/round1EconomyMusts.test.js
 */
import { accountMarksOf } from '../facts/accountMarks.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { rowVentureMark, rowWordOf } from './supplyShown.js';

/** @typedef {'smiths' | 'mills' | 'ovens'} Trade */
/** @typedef {'works' | 'curtailed' | 'short' | 'stopped'} State */
/** @typedef {Readonly<{ trade: Trade, said: string, soft?: string, rest: string, slow?: string, full?: boolean, loud?: boolean, also?: ReadonlyArray<string> }>} SceneRow `full`: it wants every one of the trade unmarked; `loud`: it wants one of them unmarked; no `soft`: the line holds while they are short */

const ANVIL_QUIET = 'The anvil at {name} is quiet more days than it rings, for want of iron or charcoal.';
const SMITHIES_QUIET = 'The smithies of {name} are quieter than they ought to be, for want of iron or charcoal.';
/** The same where a crisis alone holds the work down, and nobody lacks a good. */
const SMITHIES_SLOW = 'The smithies of {name} are quieter than they ought to be.';
const FORGES_COLD = 'The forges are cold, and nobody is hammering.';
const BARELY_BREAD = 'An oven is lit somewhere close, but there is barely a smell of bread.';
const NO_BREAD_ON_THE_ROAD = 'The ovens are cold, and there is no smell of bread on the road in.';
const DOORSTEPS_CLEAN = 'The ovens are cold, and the doorsteps have been swept clean.';
const MILL_SLOW = 'A mill wheel close by is turning slowly, with little grain to grind.';
const MILL_STILL = 'The mill close by stands still today.';

/** @type {ReadonlyArray<SceneRow>} */
export const SCENE_TRADES = Object.freeze(/** @type {SceneRow[]} */ ([
  { trade: 'smiths', said: 'The ring of hammer on anvil carries over the roofs of {name}.', soft: ANVIL_QUIET, rest: ANVIL_QUIET, also: [ANVIL_QUIET] },
  { trade: 'smiths', said: 'You hear the forge before you see it: hammer on iron, over and over.', soft: ANVIL_QUIET, rest: 'The lanes are quiet, and nobody is hammering today.', also: ['The lanes are quiet, and nobody is hammering today.'] },
  { trade: 'smiths', said: 'Smoke from a forge hangs over the roofs, and somewhere under it a hammer is going.', soft: ANVIL_QUIET, rest: 'Only a thread of smoke rises over the roofs, and there is no sound of a hammer.', also: ['Only a thread of smoke rises over the roofs, and there is no sound of a hammer.'] },
  { trade: 'smiths', said: 'A smith is quenching a blade, and you can hear it hiss from down the lane.', soft: 'Someone sits idle in a workshop doorway, with no work on the bench.', rest: 'Someone sits idle in a workshop doorway, with no work on the bench.', also: ['Someone sits idle in a workshop doorway, with no work on the bench.'] },
  { trade: 'smiths', loud: true, slow: SMITHIES_SLOW, said: 'Hammering from the forges carries all over {name}.', soft: 'The forges of {name} are short of iron or charcoal, and quiet more often than not.', rest: FORGES_COLD, also: ['The forges of {name} are short of iron or charcoal, and quiet more often than not.'] },
  { trade: 'smiths', slow: 'Only a little forge smoke rises here, and the anvils ring now and then.', full: true, said: 'Forge smoke lies over the whole place, and the anvils ring all day long.', soft: 'Only a little forge smoke rises here, and the anvils ring now and then, when there is iron and the charcoal to work it.', rest: FORGES_COLD, also: ['Only a little forge smoke rises here, and the anvils ring now and then, when there is iron and the charcoal to work it.'] },
  { trade: 'smiths', slow: 'The racks outside the workshops are mostly empty.', full: true, said: 'Racks of new ironwork stand outside the workshops, waiting for the carts.', soft: 'The racks outside the workshops are mostly empty. The smiths are short of what they work with.', rest: 'The racks outside the workshops are mostly empty. The smiths are short of what they work with.' },
  { trade: 'smiths', loud: true, slow: SMITHIES_SLOW, said: 'A smithy can be heard at work down most of the lanes of {name}.', soft: SMITHIES_QUIET, rest: FORGES_COLD, also: [SMITHIES_QUIET] },
  { trade: 'smiths', loud: true, slow: SMITHIES_SLOW, said: 'Hammering echoes throughout {name}, and most of it is blades being made.', soft: SMITHIES_QUIET, rest: FORGES_COLD, also: ['The forges of {name} are cold: there is no iron left to make blades from.'] },
  { trade: 'smiths', said: 'Spearheads and helms stand in racks outside the workshops for the carts to take.', soft: 'A few finished spearheads lie on a workshop bench.', rest: 'A few finished spearheads lie on a workshop bench.' },
  { trade: 'smiths', loud: true, slow: SMITHIES_SLOW, said: 'Every forge you pass is making something meant for a war, and the carts on the road out are full of it.', soft: SMITHIES_QUIET, rest: FORGES_COLD },
  { trade: 'smiths', loud: true, slow: SMITHIES_SLOW, said: 'Every forge you pass is making something meant for a war, and the army takes all of it.', soft: SMITHIES_QUIET, rest: FORGES_COLD },
  // the war's two scenes (data/narrativeData.js, wartime)
  { trade: 'smiths', loud: true, said: 'The forge fires in {name} burn past dark and the coin is moving, and all of it goes on a war that is not being fought here.', slow: SMITHIES_SLOW, soft: SMITHIES_QUIET, rest: FORGES_COLD },
  { trade: 'smiths', loud: true, said: 'The forge fires in {name} burn past dark, but the place is as poor as ever. The coin they earn leaves with the carts, and all of it goes on a war that is not being fought here.', slow: SMITHIES_SLOW, soft: SMITHIES_QUIET, rest: FORGES_COLD },
  { trade: 'smiths', said: 'A smith tests a new blade against a post, frowns, and sends it back to the fire.', soft: ANVIL_QUIET, rest: 'The forge is cold, and a half-made blade lies on the anvil.' },
  { trade: 'ovens', said: 'The smell of fresh bread meets you on the road in.', soft: BARELY_BREAD, rest: NO_BREAD_ON_THE_ROAD },
  { trade: 'ovens', said: 'Someone has been baking since before dawn. The smell is still in the air.', soft: BARELY_BREAD, rest: 'Nobody has baked here this morning.' },
  { trade: 'ovens', said: 'The smell of bread hits you as you walk into {name}.', soft: BARELY_BREAD, rest: 'Nobody is baking in {name} today.' },
  { trade: 'ovens', said: 'The whole place smells of the ovens, and the doorsteps are white with flour.', soft: BARELY_BREAD, rest: DOORSTEPS_CLEAN },
  { trade: 'ovens', said: 'You can smell an oven before you get to the first doorway.', rest: NO_BREAD_ON_THE_ROAD },
  { trade: 'ovens', said: BARELY_BREAD, rest: NO_BREAD_ON_THE_ROAD },
  { trade: 'ovens', said: 'Sacks of flour are stacked against a wall, all of it for the ovens here.', rest: DOORSTEPS_CLEAN },
  { trade: 'mills', said: 'A mill wheel is turning close by, and there is flour dust in the air.', soft: MILL_SLOW, rest: MILL_STILL },
  { trade: 'mills', said: MILL_SLOW, rest: MILL_STILL },
]).map((row) => Object.freeze(row)));

/** The one line on two trades: where both want something it says both, and else the words of the one that does. */
export const GRAIN_AND_BREAD = Object.freeze({ said: 'Carts of grain rattle off towards the mills, and every lane smells of bread.', both: 'Few carts of grain go by today, and few ovens are lit.' });

/** The institutions of each trade (`facts/tradeAtWork.js`, the same words at a word's start). */
const HOUSES = Object.freeze({
  smiths: /(?:^|[^a-z])(?:blacksmith|smith|foundry|armou?rer|weaponsmith|bladesmith|metalworker|specialized metalworker)/i,
  mills: /(?:^|[^a-z])mill/i, ovens: /(?:^|[^a-z])(?:bakery|baker|bakehouse)/i,
});

/**
 * How each trade stands today. Null where no account says so.
 * @param {unknown} record the settlement @returns {{ name: string, state: (trade: Trade, row?: { full?: boolean, loud?: boolean }) => State } | null}
 */
export function sceneTradesOf(record) {
  const marks = accountMarksOf(record);
  if (!marks) return null;
  /** Who lacks a good by the account: a crisis's word beside the name may stand before that lack, and never makes the trade louder. */
  const lacking = new Set(marks.filter(({ state }) => state !== 'bought').map(({ house }) => house));
  const houses = liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (record)).filter((i) => !/^access to/i.test(String(i?.name ?? '')));
  /** @param {{ name?: unknown }} house @returns {State} */
  const stateOf = (house) => { const word = rowVentureMark(record, 'house', house) ? 'stopped' : rowWordOf(record, 'house', house); return word === 'stopped' || word === 'short' ? word : lacking.has(String(house.name)) ? 'short' : word === 'curtailed' ? word : 'works'; };
  /** @type {Map<Trade, State[]>} */ const known = new Map();
  const statesOf = (/** @type {Trade} */ trade) => { const held = known.get(trade) ?? houses.filter((i) => HOUSES[trade].test(String(i?.name ?? ''))).map(stateOf); known.set(trade, held); return held; };
  return {
    name: String(/** @type {{ name?: unknown } | null} */ (record)?.name ?? ''),
    state: (trade, { full = false, loud = false } = {}) => {
      const states = statesOf(trade), short = states.filter((state) => state === 'short' || state === 'stopped').length;
      if (states.length === 0) return 'works';
      if (states.every((state) => state === 'stopped')) return 'stopped';
      if (short === states.length) return 'short';
      const atFullWork = states.filter((state) => state === 'works').length;
      if (full ? atFullWork === states.length : !loud || atFullWork > 0) return 'works';
      return short > 0 ? 'short' : 'curtailed';
    },
  };
}

/** A row's words in a state. @param {SceneRow} row @param {State} state */
const wordsIn = ({ said, soft = said, slow = soft, rest }, state) => ({ works: said, curtailed: slow, short: soft, stopped: rest })[state];

/** The words of a trade that wants something, where a line on two of them is told by one. @param {Trade} trade @param {State} state */
const ofOne = (trade, state) => (trade === 'mills' ? (state === 'short' ? MILL_SLOW : MILL_STILL) : state === 'short' ? BARELY_BREAD : NO_BREAD_ON_THE_ROAD);

/** A text of the page with every line on a trade in the words of its state. @param {string} text @param {ReturnType<typeof sceneTradesOf>} trades @returns {string} */
export function sceneTradesSaid(text, trades) {
  if (!trades) return text;
  const inPlace = (/** @type {string} */ line) => line.replace('{name}', trades.name);
  let out = text;
  const say = (/** @type {string} */ from, /** @type {string} */ to) => { const [was, is] = [inPlace(from), inPlace(to)]; if (was !== is && out.includes(was)) out = out.split(was).join(is); };
  if (out.includes(GRAIN_AND_BREAD.said)) {
    const [mills, ovens] = [trades.state('mills'), trades.state('ovens')];
    if (mills !== 'works' && ovens !== 'works') say(GRAIN_AND_BREAD.said, GRAIN_AND_BREAD.both);
    else if (mills !== 'works') say(GRAIN_AND_BREAD.said, ofOne('mills', mills));
    else if (ovens !== 'works') say(GRAIN_AND_BREAD.said, ofOne('ovens', ovens));
  }
  for (const row of SCENE_TRADES) {
    const to = wordsIn(row, trades.state(row.trade, row));
    // the first of its texts that stands here, so that a line put in place is not taken for another row's
    const from = [row.said, ...(row.also ?? [])].find((line) => out.includes(inPlace(line)));
    if (from) say(from, to);
  }
  return out;
}
