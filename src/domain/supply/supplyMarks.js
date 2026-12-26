/**
 * domain/supply/supplyMarks.js: WHAT AN INSTITUTION LACKS, read from the account of goods. For every institution it takes the lines it can't
 * do without (what its recipe needs, and what goes into the wares it makes) and says of each how the ware is had here: made here (nothing
 * to say), brought in from outside, too little of it, or none. What only serves its services beside isn't read: that lack is in the price.
 *
 * A house that makes several wares and has the input of one of them no longer still makes the others: that line counts as short, and as
 * stopped only where nothing it makes can be made. What a house without such wares can't work without stops it. But a wall stands without new
 * stone, and a watch, a court or a midwife goes on with less: whoever does such work is short of a thing and never stopped for it, nor does
 * it live by what the road brings. A workshop does, where most of what
 * goes into its wares comes from outside: a smithy that buys its iron, not one that buys its charcoal. And whoever still offers something that
 * can be done without the ware is short of it and not stopped (supplyMarksOf): a mint without silver still weighs a coin.
 *
 * A house that wins from the ground is asked about its grounds, never about buying what it wins itself. Where every one of them is used up it
 * is short of what they gave only if the place is: where enough is there and most of it comes from outside the house lives by the road, and
 * where most is still won here it lacks nothing.
 *
 * Pure: it writes nothing and draws nothing.
 * @enforced-by tests/domain/supply/supplyMarks.test.js
 */
import { GOODS_NUMBERS as NUM, GOODS_TABLE, MANY_CRAFTS } from '../../data/goodsTable.js';
import { HOUSE_NEEDS_STRUCK, SERVICE_INPUTS } from '../../data/serviceInputs.js';
import { SUPPLY_CHAIN_NEEDS } from '../../data/supplyChainData.js';
import { supplyGoodsOfName } from '../../data/supplyGoods.js';
import { CHAIN_DEPS } from '../../data/supplyLineTables.js';
import { SUPPLY_GROUNDS, SUPPLY_RECIPES } from '../../data/supplyRecipes.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { institutionMatchesProcessor } from '../institutions/processorMatch.js';
import { chainMagicallySustained } from '../magicReliance.js';
import { serving, WARES, WARE_OF_GOOD } from './goodsTownInputs.js';

/**
 * @typedef {'stopped' | 'short' | 'bought'} SupplyState none is there; too little; it comes from outside
 * @typedef {{ state: SupplyState, wares: string[] }} Supply the worst state, and the one to three wares behind it
 * @typedef {{ house: string } & Supply} SupplyMark
 * @typedef {{ ware: string, state: SupplyState }} Lack
 * @typedef {{ asks: number, from: number }} Weighed one line: how much of it is asked for, and the part of it that comes from outside
 * @typedef {import('./goodsAccount.js').GoodsAccount} GoodsAccount
 * @typedef {import('./goodsAccount.js').LinePart} LinePart
 * @typedef {import('./goodsTownInputs.js').GoodsTown} GoodsTown
 */

/** Worst first. @type {readonly SupplyState[]} */
const WORST_FIRST = Object.freeze(/** @type {SupplyState[]} */ (['stopped', 'short', 'bought']));

/** Work that goes on without its goods (`makes` of supplyRecipes.js). */
const GOES_ON = new Set(['defence', 'governance', 'justice', 'worship', 'teaching', 'healing', 'entertainment', 'labour', 'crime']);

/** What goes into a ware by another's hand: a fuller finishes cloth and never dyes it. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
const NOT_ITS_PART = Object.freeze({ fuller: Object.freeze(['dyes']) });

/** The wares these goods count as, each once. @param {ReadonlyArray<string>} goods @returns {string[]} */
const waresOf = (goods) => [...new Set(goods.flatMap((good) => WARE_OF_GOOD.get(good) ?? []))];

/** The wares an institution makes, to order too. @param {string} id the catalogue's @returns {string[]} */
export const waresMadeBy = (id) => waresOf([...(SUPPLY_RECIPES[id]?.makes || []), ...(SUPPLY_RECIPES[id]?.toOrder || [])]);

/** @param {{ asked: number, there: number, brought: number }} line @returns {SupplyState | null} */
function stateOf({ asked, there, brought }) {
  const got = asked > NUM.nothing ? there / asked : 1;
  if (got < NUM.gone) return 'stopped';
  if (got < NUM.scant) return 'short';
  return there > NUM.nothing && brought >= there * NUM.fromOutside ? 'bought' : null;
}

/** One line of what is asked: its state, and the ware it asks most of. @param {ReadonlyArray<LinePart>} parts @returns {Lack | null} */
function lackOf(parts) {
  const sum = { asked: 0, there: 0, brought: 0 };
  let most = parts[0];
  for (const part of parts) {
    sum.asked += part.asked;
    sum.there += part.there;
    sum.brought += part.brought;
    if (part.asked > most.asked) most = part;
  }
  const state = stateOf(sum);
  return state && { ware: most.ware, state };
}

/** The part of what is there of a line that came from outside. @param {ReadonlyArray<LinePart>} parts */
const fromOutside = (parts) => parts.reduce((sum, { brought }) => sum + brought, 0) / Math.max(NUM.nothing, parts.reduce((sum, { there }) => sum + there, 0));

/** Whether most of several lines comes from outside, each by how much of it is asked for; one the account asks nothing of counts as the middle of the others. @param {ReadonlyArray<Weighed>} lines */
function livesByRoad(lines) {
  const known = lines.filter(({ asks }) => asks > NUM.nothing);
  const middle = known.length ? known.reduce((sum, { asks }) => sum + asks, 0) / known.length : 1;
  const weight = (/** @type {Weighed} */ { asks }) => (asks > NUM.nothing ? asks : middle);
  return lines.reduce((sum, line) => sum + weight(line) * line.from, 0) >= NUM.fromOutside * lines.reduce((sum, line) => sum + weight(line), 0);
}

/**
 * A line of wares nobody asked for in the account (food, or a house that is stopped): how the best supplied of them stands here.
 * @param {GoodsAccount} account @param {string[]} any @param {string} [into] what they go into: brewers get of the grain what the mills leave
 */
function lackOfAny({ goods, plan }, any, into) {
  const thereOf = (/** @type {string} */ w) => (w === 'grain' && into ? Math.min(goods.grain.there, plan.grainFor(into)) : goods[w].there);
  const ware = any.reduce((best, w) => (thereOf(w) > thereOf(best) ? w : best));
  const { from } = goods[ware];
  const there = thereOf(ware);
  return lackOf([{ ware, asked: 1, there, brought: there * from }]);
}

/**
 * What one institution lacks, line by line.
 * @param {GoodsAccount} account @param {GoodsTown['grounds']} grounds @param {string} id the catalogue's
 * @returns {Lack[]}
 */
function lacksOf(account, grounds, id) {
  const recipe = SUPPLY_RECIPES[id];
  if (!recipe) return [];
  const wins = recipe.wins || [];
  const won = waresOf(wins.flatMap((ground) => SUPPLY_GROUNDS[ground]?.gives || []));
  const made = waresMadeBy(id);
  /** @type {Lack[]} */
  const lacks = [];
  const goesOn = id in MANY_CRAFTS || recipe.makes.some((work) => GOES_ON.has(work));
  const keep = (/** @type {Lack | null} */ lack, /** @type {boolean} */ stops) => {
    if (lack) lacks.push({ ware: lack.ware, state: lack.state === 'stopped' && (goesOn || !stops) ? 'short' : lack.state });
  };

  // What goes into the wares it makes.
  const inputs = made.map((w) => (account.inputs[w] || []).filter(({ any }) => !any.some((i) => won.includes(i) || NOT_ITS_PART[id]?.includes(i))));
  // Where an import was taken off, a ware it makes that the place has without it serves in its stead, if its recipe says so: a butcher has the game of his own woods.
  const { barred, absent } = account.plan;
  const served = (/** @type {Lack | null} */ lack) => !!lack && barred?.has(lack.ware) === true
    && recipe.needs.map(waresOf).some((line) => line.includes(lack.ware) && line.some((w) => w !== lack.ware && made.includes(w) && !absent?.has(w) && account.goods[w].there >= NUM.scant));
  // Of what the settlement never asks of the account the house still makes for whoever comes: a village's tailor without cloth sews nothing.
  const cut = (/** @type {ReadonlyArray<string>} */ any) => !!barred?.size && any.some((w) => account.goods[w].cut);
  const unasked = made.map((w, at) => (inputs[at].length || wins.length ? [] : (GOODS_TABLE[w].of || []).filter(({ any }) => cut(any)).map(({ any }) => lackOfAny(account, [...serving(account.plan, any)], w))));
  const makings = inputs.map((lines, at) => [...lines.map(({ parts }) => lackOf(parts)), ...unasked[at]].map((lack) => (served(lack) ? null : lack))).filter((lines) => lines.length);
  const stops = makings.every((lines) => lines.some((lack) => lack?.state === 'stopped'));
  for (const lack of makings.flat()) keep(lack, stops);

  // What it needs beside. Whoever makes wares goes on making them.
  const intoMade = new Set(made.flatMap((w) => (GOODS_TABLE[w].of || []).flatMap(({ any }) => any)));
  const asked = account.asks.filter(({ house }) => house === id);
  /** What it needs beside: how much it asks for, and the part of it that comes from outside. @type {Weighed[]} */
  const beside = [];
  const struck = barred?.size && Object.hasOwn(HOUSE_NEEDS_STRUCK, id) ? HOUSE_NEEDS_STRUCK[id].filter((line) => line.some((w) => barred.has(w))) : [];
  for (const line of [...(SERVICE_INPUTS[id]?.needs || recipe.needs), ...struck]) {
    const any = waresOf(line);
    if (!any.length || any.some((w) => intoMade.has(w) || made.includes(w) || won.includes(w))) continue;
    const own = asked.find((ask) => ask.any.some((w) => any.includes(w)) && ask.parts.some((part) => part.asked > NUM.nothing));
    keep(own ? lackOf(own.parts) : lackOfAny(account, [...serving(account.plan, any)]), !intoMade.size);
    beside.push(own ? { asks: own.parts.reduce((sum, part) => sum + part.asked, 0), from: fromOutside(own.parts) } : { asks: 0, from: Math.max(...any.map((w) => account.goods[w].from)) });
  }

  // The grounds it works. One that magic has fully restored isn't used up.
  let groundBought = false;
  const here = wins.filter((ground) => ground in grounds);
  if (here.length && here.every((ground) => grounds[ground] === 'spent' || grounds[ground] === 'half')) {
    const gave = here.flatMap((ground) => waresOf(SUPPLY_GROUNDS[ground]?.gives || []));
    const low = gave.find((w) => account.goods[w].there < NUM.scant);
    if (low) lacks.push({ ware: low, state: 'short' });
    else if (gave.length && gave.every((w) => account.goods[w].from > 1 - account.goods[w].from)) { lacks.push({ ware: gave[0], state: 'bought' }); groundBought = true; }
  }
  // It lives by the road where most of what goes into its wares comes by it, or, where it makes none, most of what it needs.
  const into = inputs.flat().map(({ share, parts }) => ({ asks: share, from: fromOutside(parts) }));
  return groundBought || (!goesOn && livesByRoad(into.length ? into : beside)) ? lacks : lacks.filter(({ state }) => state !== 'bought');
}

/** The worst of several lines, with the wares behind it in the table's order. @param {ReadonlyArray<Lack>} lacks @returns {Supply | null} */
function worstOf(lacks) {
  const state = WORST_FIRST.find((s) => lacks.some((lack) => lack.state === s));
  if (!state) return null;
  const wares = new Set(lacks.filter((lack) => lack.state === state).map(({ ware }) => ware));
  return { state, wares: WARES.filter((w) => wares.has(w)).slice(0, NUM.waresNamed) };
}

/**
 * What every institution here lacks, by the name it has on the roster: two of one name are one entry.
 * @param {GoodsAccount} account @param {GoodsTown} town
 * @returns {Map<string, Lack[]>} only those that lack something
 */
export function lacksByHouse(account, town) {
  /** @type {Map<string, Lack[]>} */
  const byHouse = new Map();
  /** @type {Map<string, Lack[]>} */
  const byId = new Map();
  for (const { id, name, shown = name } of town.houses) {
    if (!byId.has(id)) byId.set(id, lacksOf(account, town.grounds, id));
    const lacks = byId.get(id) || [];
    if (lacks.length) byHouse.set(shown, [...(byHouse.get(shown) || []), ...lacks]);
  }
  return byHouse;
}

/**
 * The stored rows, in the order of the roster. An institution of which something still goes on is short of what it has none of, and not stopped; the
 * line it works stands still all the same (`settleLineSupply` reads what is lacking and not the mark).
 * @param {Map<string, Lack[]>} byHouse @param {any} record @param {(house: string) => boolean} [goesOn] whether anything it offers goes on @returns {SupplyMark[]}
 */
export function supplyMarksOf(byHouse, record, goesOn = () => false) {
  const names = [...new Set(liveInstitutions(record).map(({ name }) => String(name ?? '')))];
  return names.flatMap((house) => {
    const lacks = byHouse.get(house) || [];
    const on = lacks.some(({ state }) => state === 'stopped') && goesOn(house);
    const worst = worstOf(on ? lacks.map(({ ware, state }) => ({ ware, state: state === 'stopped' ? 'short' : state })) : lacks);
    return worst ? [{ house, ...worst }] : [];
  });
}

/** A line's definition by its id. @type {Map<string, any>} */
const LINES = new Map(Object.values(/** @type {Record<string, any>} */ (SUPPLY_CHAIN_NEEDS)).flatMap(({ chains }) => chains.map((/** @type {any} */ chain) => [chain.id, chain])));
/** The wares a ground gives, by the key a stored line carries. @param {string | null | undefined} ground */
const givenBy = (ground) => (ground ? waresOf(SUPPLY_GROUNDS[ground]?.gives || []) : []);

/** The wares that belong to a line: what its own resource gives, and what a line above it hands on. @param {any} chain a stored row @returns {Set<string>} */
function waresOfLine(chain) {
  const above = [...new Set([...(chain.upstreamChains || []), ...(CHAIN_DEPS[/** @type {keyof typeof CHAIN_DEPS} */ (chain.chainId)] || [])])];
  return new Set([
    ...givenBy(chain.resourceKey), ...givenBy(chain.resourceInputKey),
    ...above.flatMap((id) => (LINES.get(id)?.outputs || []).flatMap((/** @type {string} */ name) => waresOf(supplyGoodsOfName(name) || []))),
  ]);
}

/** The working state of a line that lacks nothing (computeActiveChains.js names the same three). @param {any} chain */
function workingStatusOf(chain) {
  if (chain.status !== 'vulnerable' && chain.status !== 'impaired') return chain.status;
  return chain.activatedByResource ? 'running' : chain.entrepot ? 'entrepot' : 'operational';
}

/**
 * Lay on every line what the institutions that work it lack of its own wares, and the status that agrees with it.
 * @param {Map<string, Lack[]>} byHouse @param {any} record its lines are written
 */
export function settleLineSupply(byHouse, record) {
  for (const chain of record.economicState.activeChains || []) {
    // A line that a place cut off from trade can't work stays as it is, and so does a maker's own. One that magic holds up keeps its
    // status, which is also how the account knows that its ground gives in full.
    if (!chain || chain.status === 'unexploited' || chain.source === 'custom' || chain.custom) continue;
    const own = waresOfLine(chain);
    const workers = liveInstitutions(record).filter((row) => (chain.processingInstitutions || []).some((/** @type {string} */ p) => institutionMatchesProcessor(row, p)));
    const worst = worstOf(workers.flatMap((/** @type {any} */ row) => byHouse.get(String(row.name ?? '')) || []).filter((/** @type {Lack} */ { ware }) => own.has(ware)));
    if (worst) chain.supply = worst; else delete chain.supply;
    if (!chainMagicallySustained(chain)) chain.status = worst ? (worst.state === 'bought' ? 'vulnerable' : 'impaired') : workingStatusOf(chain);
  }
}
