/**
 * domain/display/sceneTradesShown.js: THE WAY IN SHOWS A SMITH, A MILL OR AN OVEN AT WORK ONLY WHERE ONE WORKS TODAY. The scene is a stored text, and it was dealt
 * when the forge last worked the settlement: an import taken off since, or an older save, leaves "the anvils ring all day long" beside "Stopped for lack of iron". At the
 * page's last step (townPrinted.js) each such line gives way to its own twin while every institution of its trade is marked short or stopped, and a smith's twin gives
 * way to its line once they work again. The two texts of a row are the scene's own (data/arrivalProse.js), pinned to it by the test; the stored text is never written.
 *
 * A trade is at rest where such an institution stands and the account marks all of them; `in full` where it marks any. Without an account nothing is said over.
 * Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/coherence/round1EconomyMusts.test.js
 */
import { accountMarksOf } from '../facts/accountMarks.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

/** @typedef {'ironwork' | 'ironwork in full' | 'milling' | 'baking' | 'bread'} Trade `bread`: the mills and the ovens */
/** @type {ReadonlyArray<Readonly<{ trade: Trade, said: string, rest: string, back?: boolean }>>} `back`: the twin gives way too */
export const SCENE_TRADES = Object.freeze(/** @type {Array<{ trade: Trade, said: string, rest: string, back?: boolean }>} */ ([
  { trade: 'ironwork', said: 'The ring of hammer on anvil carries over the roofs of {name}.', rest: 'The anvil at {name} is quiet more days than it rings, for want of iron or charcoal.', back: true },
  { trade: 'ironwork', said: 'You hear the forge before you see it: hammer on iron, over and over.', rest: 'The lanes are quiet, and nobody is hammering today.', back: true },
  { trade: 'ironwork', said: 'Smoke from a forge hangs over the roofs, and somewhere under it a hammer is going.', rest: 'Only a thread of smoke rises over the roofs, and there is no sound of a hammer.', back: true },
  { trade: 'ironwork', said: 'A smith is quenching a blade, and you can hear it hiss from down the lane.', rest: 'Someone sits idle in a workshop doorway, with no work on the bench.', back: true },
  { trade: 'ironwork', said: 'Hammering from the forges carries all over {name}.', rest: 'The forges of {name} are short of iron or charcoal, and quiet more often than not.', back: true },
  { trade: 'ironwork in full', said: 'Forge smoke lies over the whole place, and the anvils ring all day long.', rest: 'Only a little forge smoke rises here, and the anvils ring now and then, when there is iron and the charcoal to work it.', back: true },
  { trade: 'ironwork in full', said: 'Racks of new ironwork stand outside the workshops, waiting for the carts.', rest: 'The racks outside the workshops are mostly empty. The smiths are short of what they work with.' },
  { trade: 'ironwork', said: 'A smithy can be heard at work down most of the lanes of {name}.', rest: 'The smithies of {name} are quieter than they ought to be, for want of iron or charcoal.', back: true },
  { trade: 'ironwork', said: 'Spearheads and helms stand in racks outside the workshops for the carts to take.', rest: 'A few finished spearheads lie unsold on a workshop bench.' },
  { trade: 'ironwork', said: 'Every forge you pass is making something meant for a war, and the carts on the road out are full of it.', rest: 'The forges are cold, and nobody is hammering.' },
  { trade: 'ironwork', said: 'Every forge you pass is making something meant for a war, and the army takes all of it.', rest: 'The forges are cold, and nobody is hammering.' },
  { trade: 'ironwork', said: 'A smith tests a new blade against a post, frowns, and sends it back to the fire.', rest: 'The forge is cold, and a half-made blade lies on the anvil.', back: true },
  { trade: 'baking', said: 'The smell of fresh bread meets you on the road in.', rest: 'The ovens are cold, and there is no smell of bread on the road in.' },
  { trade: 'baking', said: 'Someone has been baking since before dawn. The smell is still in the air.', rest: 'Nobody has baked here this morning.' },
  { trade: 'milling', said: 'A mill wheel is turning close by, and there is flour dust in the air.', rest: 'The mill close by stands still today.' },
  { trade: 'baking', said: 'The smell of bread hits you as you walk into {name}.', rest: 'Nobody is baking in {name} today.' },
  { trade: 'bread', said: 'Carts of grain rattle off towards the mills, and every lane smells of bread.', rest: 'Few carts of grain go by today, and few ovens are lit.' },
  { trade: 'baking', said: 'The whole place smells of the ovens, and the doorsteps are white with flour.', rest: 'The ovens are cold, and the doorsteps have been swept clean.' },
]).map((row) => Object.freeze(row)));

/** The institutions of each trade (`facts/tradeAtWork.js`, the same words at a word's start). */
const HOUSES = Object.freeze({
  ironwork: /(?:^|[^a-z])(?:blacksmith|smith|foundry|armou?rer|weaponsmith|bladesmith|metalworker|specialized metalworker)/i,
  milling: /(?:^|[^a-z])mill/i, baking: /(?:^|[^a-z])(?:bakery|baker|bakehouse)/i,
});

/**
 * Which trades stand here, and which of them rest. Null where no account says so.
 * @param {unknown} record the settlement @returns {{ name: string, rests: (trade: Trade) => boolean, stands: (trade: Trade) => boolean } | null}
 */
export function sceneTradesOf(record) {
  const marks = accountMarksOf(record);
  if (!marks) return null;
  const idle = new Set(marks.filter(({ state }) => state === 'stopped' || state === 'short').map(({ house }) => house));
  const names = liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (record)).map((i) => String(i?.name ?? '')).filter((n) => !/^access to/i.test(n));
  const of = (/** @type {keyof typeof HOUSES} */ trade) => names.filter((n) => HOUSES[trade].test(n));
  const rest = (/** @type {keyof typeof HOUSES} */ trade) => { const houses = of(trade); return houses.length > 0 && houses.every((n) => idle.has(n)); };
  return {
    name: String(/** @type {{ name?: unknown } | null} */ (record)?.name ?? ''),
    rests: (trade) => (trade === 'ironwork in full' ? of('ironwork').some((n) => idle.has(n)) : trade === 'bread' ? rest('milling') || rest('baking') : rest(trade)),
    stands: (trade) => trade.startsWith('ironwork') && of('ironwork').length > 0,
  };
}

/** A text of the page with every line on a trade that rests in its other words. @param {string} text @param {ReturnType<typeof sceneTradesOf>} trades @returns {string} */
export function sceneTradesSaid(text, trades) {
  if (!trades) return text;
  let out = text;
  for (const { trade, said, rest, back } of SCENE_TRADES) {
    const [from, to] = trades.rests(trade) ? [said, rest] : back && trades.stands(trade) ? [rest, said] : ['', ''];
    if (!from) continue;
    const line = from.replace('{name}', trades.name);
    if (out.includes(line)) out = out.split(line).join(to.replace('{name}', trades.name));
  }
  return out;
}
