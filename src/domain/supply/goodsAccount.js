/**
 * domain/supply/goodsAccount.js: THE ACCOUNT OF GOODS. How much of every ware a settlement makes, wants, sells and buys, and what
 * each costs against its usual price.
 *
 *   goodsAccountOf(town)   the account of a settlement as `goodsTownInputs.js :: goodsTownOf` read it
 *   workGoods(plan)        the same for one plan: amounts and prices, before a crisis' own step
 *   goodsBalanceOf(town)   what the place sells less what it lacks, goods and services, in calm times; goodsTermOf(town): what that is worth
 *                          to its prosperity
 *
 * The walk is made three times over the wares. 1. What could be made at best, raw to finished. 2. What each asks, finished to
 * raw: the WISH of a ware counts every user in full, also where another ware would serve him, and sets its price; the DEMAND
 * counts what he really takes, the plentiful ware first, and sets what is made, bought and sold. 3. What is there, raw to
 * finished: who gets what, what the road brings of the rest, and what it costs.
 *
 * A WARE THE MAKER TOOK OFF THE TRADE LISTS is brought by nothing (goodsTownInputs.js :: struckLines). What was made here of it and of nothing else is
 * not quietly brought instead: such a ware comes from outside only as far as it came with every ware on the lists, for which the same plan is worked
 * once without the bar. So the want goes down the whole line, as in a siege, and only what the place itself still has of a ware makes it less than that.
 * An institution that is stopped for it doesn't make the things either that this account counts as made of nothing: butchers without livestock have no
 * hides and no tallow. Nor does a household make what it has nothing to make of: looms without wool or flax give no cloth, and what grows on no ground here is
 * gathered nowhere. What still came of such a ware before is dearer afterwards by a word at least, unless the place has most of what it uses without it.
 * Where the line it left is one of the exports nobody carries the ware away any more: whatever is made or won here stays here, what is over makes it as
 * cheap as where no road is open, and none of it counts as sold. What was bought of it comes on.
 *
 * A price is a multiple of the usual one and leaves this directory only as one of the seven steps (display/priceWords.js).
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/supply/goodsAccount.test.js
 */
import { CRISIS_GOODS, GOODS_NUMBERS as NUM, GOODS_TABLE, SERVICE_MIDDLES } from '../../data/goodsTable.js';
import { SERVICE_KINDS } from '../../data/serviceKinds.js';
import { SERVICE_WORTH, SERVICE_WORTH_ELSE } from '../../data/serviceInputs.js';
import { detPow } from '../../kernel/detPow.js';
import { PRICE_STEPS } from '../display/priceWords.js';
import { dearerInCrisis, goodsPlanOf, makesOf, serving, WARES } from './goodsTownInputs.js';
import { pushesOf, reasonOf } from './priceReasons.js';

/**
 * One ware in the account, in points a head and year.
 *   wish     what all its users could use of it; demand: what they really ask of it
 *   made     what the land gives and the makers make; home: what small places make for themselves
 *   local    the part of the wish that is met here; brought: the part that came from outside; over: what is made beyond the wish
 *   there    the part of the demand that is met; from: the part of what is there that came from outside
 *   given    the part that whoever isn't first gets of what he asks: people warm their houses before a smith gets charcoal; where nobody asks, of the wish
 *   sold, bought, lacking   of the demand: what is left over, what the road brings, all that isn't met here
 *   price    against the usual one; step: its word; plain: the price before a crisis' own step
 *   unknown  true: nobody here uses it and nobody makes it
 *   cut      true: nothing brings it, or no more of it than before its makers lost what they work, because the maker took a ware off the trade lists
 *   part     of what its makers here set out to make, the part that their inputs allow
 *   root     the ware that is short where this one is: itself, or what holds its makers back, down to the first that nothing holds back
 *   pushes   what pushes the price up and down most (priceReasons.js)
 * @typedef {{ wish: number, demand: number, made: number, home: number, local: number, brought: number, over: number, there: number, given: number,
 *   from: number, sold: number, bought: number, lacking: number, price: number, plain: number, step: import('../display/priceWords.js').PriceStep, unknown: boolean, cut: boolean, part: number,
 *   root: string, pushes: import('./priceReasons.js').Pushes }} WareAccount
 * @typedef {{ ware: string, asked: number, there: number, brought: number }} LinePart of what was asked: what was there, and how much of that came from outside
 * @typedef {{ any: ReadonlyArray<string>, house: string, parts: LinePart[] }} HouseLine what one institution asks for in one line
 * @typedef {{ any: ReadonlyArray<string>, share: number, parts: LinePart[] }} MakersLine what all makers of a ware ask for in one line
 * @typedef {{ goods: Record<string, WareAccount>, asks: HouseLine[], inputs: Record<string, MakersLine[]>, plan: import('./goodsTownInputs.js').GoodsPlan }} GoodsAccount
 * @typedef {import('./goodsTownInputs.js').Points} Points
 */

const { nothing: NOTHING } = NUM;
const STEP_AT = NUM.words;
const LAST_STEP = PRICE_STEPS.length - 1;

/** @param {number} price */
const within = (price) => Math.min(NUM.dearest, Math.max(NUM.cheapest, price));

/** The step a price stands on. @param {number} price @returns {import('../display/priceWords.js').PriceStep} */
export function stepOfPrice(price) {
  let at = LAST_STEP;
  while (at > 0 && price < STEP_AT[at]) at -= 1;
  return PRICE_STEPS[at];
}

/** One word dearer: the same place in the next word's range; the last word stays. @param {number} price */
export function oneWordUp(price) {
  const at = PRICE_STEPS.indexOf(stepOfPrice(price));
  if (at === LAST_STEP) return price;
  const width = STEP_AT[at + 1] - STEP_AT[at];
  // Never quite the end of the next range: that is already the word after it.
  const place = Math.min(1 - NOTHING, Math.max(0, (price - STEP_AT[at]) / width));
  return STEP_AT[at + 1] + place * (STEP_AT[at + 2] - STEP_AT[at + 1]);
}

/**
 * The price of a ware against its usual one.
 * @param {string} ware @param {{ local: number, brought: number, over: number }} there parts of the wish
 * @param {number} usual what a ware of this kind usually costs here for being usually bought @param {number} carriage @param {boolean} road
 */
export function priceOfWare(ware, { local, brought, over }, usual, carriage, road) {
  const there = local + brought;
  if (there <= NOTHING) return NUM.dearest;
  const cost = (local + carriage * brought / usual) / there;
  const price = cost * detPow(1 / there, GOODS_TABLE[ware].wait ? NUM.waits : 1);
  return over > 0 ? price / (1 + (road ? NUM.surplusOnRoad : 1) * Math.min(1, over)) : price;
}

/** What a ware takes: with what it takes only once nothing brings that any more. @param {string} w @param {ReadonlySet<string> | undefined} barred @returns {ReadonlyArray<import('../../data/goodsTable.js').WareInput>} */
const takenInto = (w, barred) => [...(GOODS_TABLE[w].of || []), ...(GOODS_TABLE[w].ofCut || []).filter(({ any }) => any.every((i) => barred?.has(i)))];

/**
 * Amounts and prices of one plan.
 * @param {import('./goodsTownInputs.js').GoodsPlan} plan
 * @param {{ before?: GoodsAccount, calm?: GoodsAccount, lost?: Points }} [beside] for a plan with wares its maker took off the trade lists: the same plan with every
 *   ware on them, and the same place in calm times, which says what of those wares is in store when a siege begins; `lost`: what institutions that
 *   are stopped for it no longer make beside, a ware to its points
 * @returns {GoodsAccount}
 */
export function workGoods(plan, { before, calm, lost } = {}) {
  const { home, land, toOrder, grain, open, carriage } = plan;
  /** What a ware takes, each line with the wares of it that serve. @param {string} w */
  const intoOf = (w) => takenInto(w, plan.barred).map(({ any, share }) => ({ any: serving(plan, any), all: any, share }));
  const makes = { ...plan.makes };
  for (const [w, points] of Object.entries(lost || {})) makes[w] = Math.max(0, makes[w] - points);
  /** Whether nothing brings this ware, though something would bring another; the food record counts the grain. @param {string} w */
  const barred = (w) => w !== 'grain' && plan.barred?.has(w) === true && (open > 0 || plan.smuggled > 0);
  /** Whoever may choose goes first to what comes, then to what is made here of a ware that nothing brings, and last to that ware. @param {string} w */
  const hollow = (w) => (barred(w) ? 2 : plan.barred?.size && (makes[w] || 0) + (toOrder[w] || 0) > 0 && intoOf(w).some(({ any }) => any.every(barred)) ? 1 : 0);
  const road = open > 0;
  /** Whether a road carries off what is over. @param {string} w */
  const carried = (w) => road && !plan.stays?.has(w);
  /** What is dear for being taken off: it came before, and what is here without it is too little. Nothing is cheaper for it. @param {string} w @param {number} local @param {number} price */
  const dearerCut = (w, local, price) => {
    if (!before || !plan.barred?.has(w)) return price;
    const was = before.goods[w];
    return Math.max(price, barred(w) && local < NUM.scant && was.brought > NOTHING ? oneWordUp(was.price) : was.price);
  };
  /** What a ware of the middle place costs for the part of it that is usually bought. @param {string} w */
  const usualOf = (w) => 1 + NUM.usuallyBought * (plan.usual[w] || 0);
  /** The part of a gap that comes in from outside. @param {string} w */
  const arrives = (w) => {
    if (w === 'grain' || barred(w)) return 0;
    if (road) return Math.min(1, open * plan.arrives(w));
    return GOODS_TABLE[w].crop && w !== 'ale' ? 0 : plan.smuggled;
  };

  /** @type {Points} */ const wish = { ...plan.people };
  /** @type {Points} */ const demand = { ...plan.people };
  /** What people themselves ask, before any maker. @type {Points} */ const first = { ...plan.people };

  // 1. What could be made at best.
  /** @type {Points} */ const possible = {};
  for (const w of WARES) {
    const most = (makes[w] || 0) + (toOrder[w] || 0);
    let part = 1;
    if (most > 0) {
      for (const { any, share } of intoOf(w)) {
        const comes = any.every(barred) ? 0 : open;
        if (comes >= 1 || any.includes('grain')) continue;
        const here = Math.min(1, any.reduce((sum, i) => sum + possible[i] + home[i], 0) / (most * share));
        part = Math.min(part, here + (1 - here) * comes);
      }
    }
    possible[w] = (land[w] || 0) + most * part;
  }

  /**
   * Shares an amount out among the wares that can serve: the plentiful first. The rest is asked of the one best supplied, but nobody is sent to
   * a ware that nothing brings while another comes, and no maker to one that isn't even enough for those who come first, while another would serve him.
   */
  const shareOut = (/** @type {ReadonlyArray<string>} */ any, /** @type {number} */ amount, /** @type {boolean} */ comesFirst) => {
    /** @type {Array<[string, number]>} */
    const parts = [];
    /** @param {string} w @param {number} points */
    const ask = (w, points) => {
      const own = parts.find(([ware]) => ware === w);
      if (own) own[1] += points; else parts.push([w, points]);
    };
    const wares = any.map((w, place) => ({ w, place, free: Math.max(0, possible[w] + home[w] - demand[w]), supplied: (possible[w] + home[w]) / (wish[w] || 1), taken: !comesFirst && first[w] > possible[w] + home[w] + NOTHING ? 1 : 0 }));
    let left = amount;
    for (const { w, free } of [...wares].sort((x, y) => y.free - x.free || x.place - y.place)) {
      const points = Math.min(left, free);
      if (points > 0) { ask(w, points); left -= points; }
    }
    if (left > NOTHING) ask([...wares].sort((x, y) => hollow(x.w) - hollow(y.w) || x.taken - y.taken || y.supplied - x.supplied || x.place - y.place)[0].w, left);
    for (const [w, points] of parts) {
      demand[w] += points;
      if (comesFirst) first[w] += points;
    }
    return parts;
  };

  // 2. What each asks. Institutions and the people's warmth first, then the makers, finished to raw.
  const askedParts = plan.asks.map(({ any, amount, first: comesFirst }) => {
    for (const w of any) wish[w] += amount;
    return shareOut(serving(plan, any), amount, comesFirst === true);
  });
  /** @type {Points} */ const work = {};
  /** @type {Points} */ const spare = {};
  /** @type {Record<string, Array<{ any: ReadonlyArray<string>, share: number, grain: boolean, parts: Array<[string, number]> }>>} */
  const lines = {};
  for (const w of [...WARES].reverse()) {
    const lack = Math.max(0, demand[w] - home[w] - (land[w] || 0));
    const hands = Math.min(Math.max(makes[w] || 0, Math.min(toOrder[w] || 0, lack)), plan.mostWork(w, Math.max(demand[w], wish[w])));
    // Beyond what the place needs they work only as far as a road carries it away.
    work[w] = Math.min(hands, lack + open * Math.max(0, hands - lack));
    spare[w] = hands - work[w];
    lines[w] = hands <= 0 ? [] : intoOf(w).map(({ any, all, share }) => {
      if (any.includes('grain')) return { any, share, grain: true, parts: [] };
      const amount = work[w] * share;
      for (const i of all) wish[i] += amount;
      return { any, share, grain: false, parts: amount > 0 ? shareOut(any, amount, false) : [] };
    });
  }

  // 3. What is there, who gets it, and what it costs.
  /** @type {Record<string, WareAccount>} */ const goods = {};
  /** The part a user who isn't first gets of what he asks. @type {Points} */ const given = {};
  /** What nobody asked for. @type {Points} */ const left = {};
  /** @type {Record<string, MakersLine[]>} */ const inputs = {};
  for (const w of WARES) {
    const usual = usualOf(w);
    if (w === 'grain') { goods[w] = { ...grainAccount(grain, usual, carriage, road), cut: plan.barred?.has('grain') === true }; given[w] = 1; left[w] = 0; continue; }

    let part = 1; // of the work that the inputs allow
    /** The ware that allows the least. @type {string | null} */ let tightest = null;
    /** The ware that adds most to the price for being brought. @type {{ ware: string, by: number } | null} */ let brings = null;
    let dearer = 0; // what the brought part of the inputs adds to the price of what is made
    inputs[w] = [];
    /** Mills and bakers do only the work the harvest allows; their lines say what they would ask for in a good year. */
    const gets = GOODS_TABLE[w].crop ? plan.grainFor(w) : 1;
    for (const { any, share, grain: ofGrain, parts } of lines[w]) {
      if (ofGrain) {
        const from = grain.brought / (grain.local + grain.brought || 1);
        const by = share * from * (carriage / usualOf('grain') - 1);
        dearer += by;
        if (by > (brings?.by ?? 0)) brings = { ware: 'grain', by };
        const asked = share * (gets > NOTHING ? work[w] / gets : wish[w]);
        if (asked > NOTHING) inputs[w].push({ any, share, parts: [{ ware: 'grain', asked, there: asked * gets, brought: asked * gets * from }] });
        continue;
      }
      const amount = work[w] * share;
      if (amount <= NOTHING) continue;
      let got = 0;
      let extra = 0;
      /** @type {LinePart[]} */ const line = [];
      for (const [i, asked] of parts) {
        const there = asked * given[i];
        const brought = there * goods[i].from;
        got += there;
        const by = brought * (carriage / usualOf(i) - 1);
        extra += by;
        if (by * share / amount > (brings?.by ?? 0)) brings = { ware: i, by: by * share / amount };
        line.push({ ware: i, asked: GOODS_TABLE[i].crop ? asked / gets : asked, there, brought });
      }
      // What is still missing is taken from any other ware that serves and that nobody asked for.
      for (const i of any) {
        const points = Math.min(amount - got, left[i]);
        if (points <= NOTHING) continue;
        left[i] -= points;
        got += points;
        line.push({ ware: i, asked: 0, there: points, brought: 0 });
      }
      if (got / amount < part - NOTHING) tightest = mostMissing(line);
      part = Math.min(part, got / amount);
      dearer += share * extra / Math.max(got, NOTHING);
      inputs[w].push({ any, share, parts: line });
    }
    let made = (land[w] || 0) + work[w] * part;
    if (spare[w] > NOTHING) made += workLeftovers(spare[w], lines[w], left);

    const here = home[w] + made;
    const W = wish[w];
    const D = demand[w];
    // Its makers here lost what they work, and nothing replaces it: no more of the ware itself is brought than before.
    // Of a harvest that nothing adds to any more they mill, bake and brew less, and what came in as flour, bread or ale comes no further for it either.
    const starved = GOODS_TABLE[w].crop === true && plan.barred?.has('grain') === true && !!before && gets < before.plan.grainFor(w) - NOTHING;
    const was = before && (lost?.[w] || starved || plan.unmade?.has(w) || (work[w] > NOTHING && part < before.goods[w].part - NOTHING)) ? before.goods[w] : null;
    const came = was ? Math.min(was.brought, was.there * was.from) : 1;
    const cut = barred(w) || !!was;
    const nowhere = barred(w) && W <= NOTHING && made <= NOTHING; // whoever comes to ask for it finds none
    const local = W > NOTHING ? Math.min(1, here / W) : nowhere ? 0 : 1;
    const brought = Math.min((1 - local) * arrives(w), came);
    const firm = here - (plan.thin[w] || 0); // what worked-out ground still gives fills a want, and is never a plenty
    const over = W > NOTHING ? Math.max(0, firm / W - 1) : firm > NOTHING && made > NOTHING ? 1 : 0;
    const kept = GOODS_TABLE[w].crop === true && !plan.surplus; // no more of the harvest is sold than is left over
    let taken = { local, brought, over: kept ? 0 : over };
    const plainly = priceOfWare(w, taken, usual, carriage, carried(w));
    let price = plainly;
    const raised = price * (1 + dearer * ((made - (land[w] || 0)) / (here + brought * W || 1)));
    // Where a road is open nothing made here costs more than the same ware brought in.
    price = road && dearer > 0 ? Math.max(price, Math.min(raised, priceOfWare(w, { local: 0, brought: was ? 0 : arrives(w), over: 0 }, usual, carriage, true))) : raised;
    const store = GOODS_TABLE[w].wait ? plan.store * (calm && (cut || calm.goods[w].cut) ? calm.goods[w].there : 1) : 0; // what never came is in no store
    const input = store > brought && local < 1 ? 1 : price / plainly; // a siege's store is there already: nothing of it is brought
    if (store > brought && local < 1) {
      taken = { local: Math.min(1, local + store), brought: 0, over: 0 };
      price = priceOfWare(w, taken, usual, carriage, road);
    }
    const worth = within(price);
    price = dearerCut(w, taken.local, worth);
    const inYears = plan.homeWhole[w] + Math.min(Math.max(makes[w] || 0, toOrder[w] || 0), Math.max(0, demand[w] - plan.homeWhole[w])); // where the harvest is enough
    const holds = heldBackBy({ missing: W - here, harvest: GOODS_TABLE[w].crop ? inYears - home[w] - work[w] : 0, input: work[w] * (1 - part), tightest })
      ?? (plan.unmade?.has(w) && !barred(w) ? GOODS_TABLE[w].of?.[0].any.find((i) => plan.barred?.has(i) || plan.unmade?.has(i)) : null);
    const root = holds ? goods[holds].root : w;

    // The real flow.
    const met = D > NOTHING ? Math.min(1, here / D) : nowhere ? 0 : 1;
    const outside = Math.max(Math.min((1 - met) * arrives(w), came), (1 - met) * store);
    const there = met + outside;
    const others = D - first[w];
    given[w] = GOODS_TABLE[w].wait || others <= NOTHING ? there : Math.min(1, Math.max(0, there * D - first[w]) / others);
    if (cut && GOODS_TABLE[w].beneath) given[w] = 0; // it stands on no list, so only its being taken off says that none is here
    left[w] = Math.max(0, here - D - (plan.thin[w] || 0));
    goods[w] = {
      wish: W, demand: D, made, home: home[w], local, brought, over: kept ? 0 : over, there, given: D > NOTHING || given[w] === 0 ? given[w] : Math.min(1, taken.local + taken.brought), from: there > NOTHING ? outside / there : 0,
      sold: 0, bought: outside * D, lacking: (1 - met) * D, price, plain: price, step: stepOfPrice(price), unknown: (W <= NOTHING && made <= NOTHING && !nowhere) || GOODS_TABLE[w].beneath === true, cut, part,
      root, pushes: pushesOfWare(w, root, taken, { usual, carriage, road: carried(w), unmade: barred(w) && made <= NOTHING, maker: (plan.makers[w]?.length ?? 0) > 0 ? lackedInput(goods, w) : undefined, lift: price / worth }, brings && brings.ware, input),
    };
  }
  for (const w of WARES) if (w !== 'grain') goods[w].sold = plan.stays?.has(w) || (GOODS_TABLE[w].crop && !plan.surplus) ? 0 : left[w];

  /** @type {HouseLine[]} */
  const asks = [];
  plan.asks.forEach(({ any, house }, at) => {
    if (house) asks.push({ any, house, parts: askedParts[at].map(([ware, asked]) => ({ ware, asked, there: asked * given[ware], brought: asked * given[ware] * goods[ware].from })) });
  });
  return { goods, asks, inputs, plan };
}

/** @param {LinePart[]} line of what was asked @returns {string | null} the ware most of it is missing of */
function mostMissing(line) {
  /** @type {LinePart | null} */ let most = null;
  for (const row of line) if (row.asked > 0 && (!most || row.asked - row.there > most.asked - most.there + NOTHING)) most = row;
  return most && most.ware;
}

/**
 * What holds the makers of a ware back: the input with which whole at least half of the lack would be gone. The harvest is one: the
 * mills, the bakers, the brewers and people at home grind and brew no more than it gives.
 * @param {{ missing: number, harvest: number, input: number, tightest: string | null }} what missing of the wish; what more there would be with
 *   a harvest that is enough, and with the input whole that allows the least
 * @returns {string | null}
 */
function heldBackBy({ missing, harvest, input, tightest }) {
  const enough = Math.max(NOTHING, missing * NUM.rootFrom);
  if (harvest >= enough && harvest > input) return 'grain';
  return input >= enough ? tightest : null;
}

/**
 * What is said of a ware that is short though it is made here: the first of its inputs that is short, or that mostly comes from outside, else that there is too little of it.
 * @param {Record<string, WareAccount>} goods the inputs' own accounts, worked before it @param {string} w @returns {string}
 */
export function lackedInput(goods, w) {
  const inputs = (GOODS_TABLE[w].of || []).map(({ any }) => any.reduce((best, i) => ((goods[i]?.there ?? 0) > (goods[best]?.there ?? 0) ? i : best))).filter((i) => goods[i]);
  const short = inputs.find((i) => goods[i].there < NUM.scant);
  if (short) return `short:${goods[short].root}`;
  const bought = inputs.find((i) => goods[i].from >= NUM.fromOutside);
  return bought ? `outside:${bought}` : 'short';
}

/**
 * What pushes the price of a ware, before a crisis' own step (priceOfWare's factors, and its inputs').
 * @param {string} w @param {string} root @param {{ local: number, brought: number, over: number }} parts as the price took them
 * @param {{ usual: number, carriage: number, road: boolean, unmade?: boolean, maker?: string, lift?: number }} at `unmade`: nothing brings it any more and nobody here makes it; `maker`: somebody here makes it, and this is what is said of what they lack (`lackedInput`); `lift`: what its being taken off adds @param {string | null} brings the input that adds most for being brought
 * @param {number} input what the inputs brought make of the price
 */
function pushesOfWare(w, root, { local, brought, over }, { usual, carriage, road, unmade, maker, lift = 1 }, brings, input) {
  const there = local + brought;
  // too few hands to make it only where nobody here makes it; where somebody does, what they lack, or plainly too little
  const short = root !== w ? `short:${root}` : maker ?? (GOODS_TABLE[w].of && !unmade ? 'makers' : 'short');
  if (there <= NOTHING) return pushesOf([[short, NUM.dearest]]);
  return pushesOf([
    [short, lift * detPow(1 / there, GOODS_TABLE[w].wait ? NUM.waits : 1)],
    ['much', over > 0 ? 1 / (1 + (road ? NUM.surplusOnRoad : 1) * Math.min(1, over)) : 1],
    ['outside', (local + carriage * brought / usual) / there],
    [brings && `outside:${brings}`, input],
  ]);
}

/** @param {import('./goodsTownInputs.js').GrainShare} grain @param {number} usual @param {number} carriage @param {boolean} road @returns {WareAccount} */
function grainAccount({ local, brought, over }, usual, carriage, road) {
  const need = GOODS_TABLE.grain.use;
  const price = within(priceOfWare('grain', { local, brought, over }, usual, carriage, road || brought > 0));
  const there = Math.min(1, local + brought);
  return {
    wish: need, demand: need, made: local * need, home: 0, local, brought, over, there, given: there, from: there > NOTHING ? brought / there : 0,
    sold: over * need, bought: brought * need, lacking: (1 - local) * need, price, plain: price, step: stepOfPrice(price), unknown: false, cut: false, part: 1,
    root: 'grain', pushes: pushesOfWare('grain', 'grain', { local, brought, over }, { usual, carriage, road: road || brought > 0 }, null, 1),
  };
}

/**
 * Hands that nobody needs work what is left over of their inputs.
 * @param {number} hands @param {Array<{ any: ReadonlyArray<string>, share: number, grain: boolean }>} lines @param {Points} left is taken from
 * @returns {number} what they make
 */
function workLeftovers(hands, lines, left) {
  const own = lines.filter((line) => !line.grain);
  const made = own.reduce((most, { any, share }) => Math.min(most, any.reduce((sum, i) => sum + left[i], 0) / share), hands);
  if (made <= NOTHING) return 0;
  for (const { any, share } of own) {
    let need = made * share;
    for (const i of any) {
      const points = Math.min(need, left[i]);
      left[i] -= points;
      need -= points;
    }
  }
  return made;
}

/**
 * What a place that struck lines off its trade lists gets no more, and what it sells no more. Where the settings don't say which list a line left, one of
 * which the place has something to sell left the exports, and what it buys comes on; nothing of any other is brought.
 * A ware that no line of the imports names, that no ground here gives and nobody here makes of what is here or is brought is no stand-in for one that was taken off.
 * What households make for themselves goes the same way: only of a stuff that is here or comes. A fire they gather anywhere.
 * @param {import('./goodsTownInputs.js').GoodsTown} town @returns {{ barred: Set<string>, stays: Set<string>, absent: Set<string>, unmade: Set<string> }}
 */
function sidesOf(town) {
  const plan = goodsPlanOf(withFoodAsItCame(town), { calm: true });
  const { goods } = workGoods(plan);
  const leftExports = (/** @type {import('./goodsTownInputs.js').StruckLine} */ { wares, side }) => (side ? side === 'exports' : wares.some((w) => goods[w].sold > NOTHING));
  const of = (/** @type {boolean} */ exports) => new Set((town.struck || []).filter((line) => leftExports(line) === exports).flatMap(({ wares }) => wares));
  const barred = of(false);
  const comes = new Set((town.named || []).filter((w) => !barred.has(w)));
  /** @type {Set<string>} */ const here = new Set();
  // every input stands above what is made of it; a fire is found anywhere
  /** What no household makes any more. @type {Set<string>} */ const unmade = new Set();
  /** Of what a ware is made, or, where it grows, the harvest or a ground. @param {string} w */
  const without = (w) => {
    const [stuff] = GOODS_TABLE[w].of || (w === 'animal_feed' ? [{ any: ['grain'] }] : []);
    if (!plan.home[w] || GOODS_TABLE[w].fuel && !stuff || !(barred.has(w) || stuff?.any.some((i) => barred.has(i) || unmade.has(i)))) return false;
    return (plan.land[w] || 0) <= 0 && !stuff?.any.some((i) => here.has(i) || comes.has(i));
  };
  const has = (/** @type {string} */ w) => (w === 'grain' ? town.quietFood.grown > 0 : (plan.land[w] || 0) + (unmade.has(w) ? 0 : plan.home[w]) > 0
    || ((plan.makes[w] || 0) + (plan.toOrder[w] || 0) > 0 && takenInto(w, barred).every(({ any }) => any.some((i) => here.has(i) || comes.has(i) || GOODS_TABLE[i].fuel))));
  for (const w of WARES) {
    if (without(w)) unmade.add(w);
    if (has(w)) here.add(w);
  }
  const absent = new Set(WARES.filter((w) => !here.has(w) && !comes.has(w)));
  // the same stuff a step on goes with it: where a smith takes iron or its ore, no iron comes for the ore that was taken off
  const steps = (/** @type {string} */ one, /** @type {string} */ other) => (GOODS_TABLE[one].of || []).some(({ any }) => any.includes(other));
  const along = town.houses.flatMap(({ id }) => makesOf(id).needs).flatMap((any) => any.filter((w) => absent.has(w) && any.some((off) => barred.has(off) && !here.has(off) && (steps(w, off) || steps(off, w)))));
  return { barred: new Set([...barred, ...along]), stays: of(true), absent, unmade };
}

/**
 * What the institutions that lack a ware nothing brings no longer make beside: as far as they can still work, which is as far as the best of what they
 * make of other wares goes on, or, where they make nothing of any, as far as what they need is still here.
 * @param {GoodsAccount} now @param {GoodsAccount} before @returns {Points}
 */
function lostBeside(now, before) {
  /** What is left of it against before. @param {number} is @param {number} was */
  const leftOf = (is, was) => (was > NOTHING ? Math.min(1, is / was) : 1);
  /** @param {string} house */
  const works = (house) => {
    const { worked: made, pressed, needs } = makesOf(house);
    const worked = [...made, ...pressed.filter((w) => takenInto(w, now.plan.barred).length > takenInto(w, undefined).length)];
    if (worked.length) return Math.max(...worked.map((w) => leftOf(now.goods[w].part, before.goods[w].part)));
    return Math.min(1, ...needs.map((any) => Math.max(...serving(now.plan, any).map((w) => (now.goods[w].cut ? leftOf(now.goods[w].there, before.goods[w].there) : 1)))));
  };
  /** @type {Points} */ const lost = {};
  for (const w of WARES) {
    const points = (now.plan.makers[w] || []).reduce((sum, { house, points: all }) => sum + (makesOf(house).beside.includes(w) && !makesOf(house).pressed.includes(w) ? all * (1 - works(house)) : 0), 0);
    if (points > NOTHING) lost[w] = points;
  }
  return lost;
}

/** The town with the food that came in before its maker took grain off the imports. @param {import('./goodsTownInputs.js').GoodsTown} town @returns {import('./goodsTownInputs.js').GoodsTown} */
function withFoodAsItCame(town) {
  const whole = (/** @type {import('./goodsTownInputs.js').TownFood} */ food) => (food.cut ? { ...food, carried: food.carried + food.cut } : food);
  return { ...town, food: whole(town.food), quietFood: whole(town.quietFood) };
}

/** One of its two plans, its calm times or its crises. @param {import('./goodsTownInputs.js').GoodsTown} town @param {{ calm: boolean }} how @param {GoodsAccount} [calm] */
function workedPlan(town, how, calm) {
  const plan = goodsPlanOf(town, how);
  if (!town.struck?.length) return workGoods(plan);
  const sides = sidesOf(town);
  const kept = (/** @type {Points} */ home) => Object.fromEntries(Object.entries(home).map(([w, points]) => [w, sides.unmade.has(w) ? 0 : points]));
  const cut = { ...plan, ...sides, home: kept(plan.home), homeWhole: kept(plan.homeWhole) };
  const before = workGoods(goodsPlanOf(withFoodAsItCame(town), how));
  let account = workGoods(cut, { before, calm });
  // What one house no longer makes can stop the next; the line is a few houses long.
  for (let step = 0, lost = lostBeside(account, before); step < WARES.length && Object.keys(lost).length; step += 1) {
    account = workGoods(cut, { before, calm, lost });
    const more = lostBeside(account, before);
    if (Object.keys(more).length === Object.keys(lost).length && Object.keys(more).every((w) => Math.abs(more[w] - (lost[w] || 0)) < NOTHING)) break;
    lost = more;
  }
  return account;
}

/**
 * The account of a settlement. A ware that a crisis names is dearer than its shortage alone makes it, and always a word dearer
 * than in the same place in calm times. A siege's store makes nothing cheaper than it was before the siege.
 * @param {import('./goodsTownInputs.js').GoodsTown} town
 * @returns {GoodsAccount}
 */
export function goodsAccountOf(town) {
  const { wordUp, aboveQuiet } = dearerInCrisis(town);
  if (!wordUp.size && !aboveQuiet.size) return workedPlan(town, { calm: false });
  const calm = workedPlan(town, { calm: true });
  const account = workedPlan(town, { calm: false }, calm);
  for (const w of WARES) {
    const ware = account.goods[w];
    if (account.plan.store && ware.local < 1 - NOTHING && !ware.unknown && calm.goods[w].price > ware.price) {
      ware.price = calm.goods[w].price;
      ware.pushes = calm.goods[w].pushes;
    }
    ware.plain = ware.price;
    ware.step = stepOfPrice(ware.price);
    if (!wordUp.has(w) && !aboveQuiet.has(w)) continue;
    const raised = wordUp.has(w) ? oneWordUp(ware.price) : ware.price;
    ware.price = within(Math.max(raised, oneWordUp(calm.goods[w].price)));
    ware.step = stepOfPrice(ware.price);
    const crisis = wordUp.get(w) ?? aboveQuiet.get(w) ?? '';
    // A failed harvest is no demand: what is made of it is short of grain.
    const own = !CRISIS_GOODS[crisis]?.failsHarvest || !(w === 'grain' || GOODS_TABLE[w].crop) ? `want:${crisis}` : w === 'grain' ? 'short' : 'short:grain';
    ware.pushes = pushesOf([[ware.pushes.up && ware.pushes.up.why, ware.pushes.up?.by ?? 1], [ware.pushes.down && ware.pushes.down.why, 1 / (ware.pushes.down?.by ?? 1)], [own, ware.price / ware.plain]]);
  }
  return account;
}

/** Why a ware isn't at its usual price. @param {WareAccount} ware @returns {string | null} */
export const whyOfWare = ({ price, pushes }) => reasonOf(price, pushes);

/**
 * The wares not at their usual price, in the table's order, each with its reason.
 * @param {GoodsAccount} account @returns {Array<{ ware: string, step: import('../display/priceWords.js').PriceStep, why: string | null }>}
 */
export const priceStepsOf = ({ goods }) => WARES.filter((w) => !goods[w].unknown && goods[w].step !== 'usual').map((ware) => ({ ware, step: goods[ware].step, why: whyOfWare(goods[ware]) }));

/**
 * What the place sells less what it lacks, goods and services, in calm times, in points a head.
 * @param {import('./goodsTownInputs.js').GoodsTown} town
 * @returns {{ balance: number, sold: number, lacking: number, services: number, missed: number }}
 */
export function goodsBalanceOf(town) {
  const { goods, plan } = workedPlan(town, { calm: true });
  const out = { balance: 0, sold: 0, lacking: 0, services: 0, missed: 0 };
  for (const w of WARES) {
    const weight = GOODS_TABLE[w].crop ? NUM.cropWeight : 1; // their grain is already counted
    out.sold += weight * goods[w].sold * plan.open;
    out.lacking += weight * goods[w].lacking;
  }
  for (const [kind, { houses, common }] of Object.entries(SERVICE_MIDDLES)) {
    if (!SERVICE_KINDS[kind].priced) continue;
    const middle = houses[plan.size] || 1;
    const here = plan.kinds[kind] || 0;
    const worth = SERVICE_WORTH[kind] ?? SERVICE_WORTH_ELSE;
    if (here > middle) out.services += worth * Math.min(1, here / middle - 1) * plan.open;
    else if (!here && common[plan.size] >= NUM.commonFrom) out.missed += worth;
  }
  out.balance = out.sold - out.lacking + out.services - out.missed;
  return out;
}

/**
 * What the balance does to the prosperity of a place of its size: 0 at the middle, half a step at either end of the usual, never more than one.
 * A thorp counts as doing well only where it sells clearly more than it lacks, so its 0 stands above its middle.
 * @param {import('./goodsTownInputs.js').GoodsTown} town @returns {number}
 */
export function goodsTermOf(town) {
  const { balance } = goodsBalanceOf(town);
  return NUM.balanceShift[town.size] + Math.max(-1, Math.min(1, NUM.balanceTerm * (balance - NUM.balanceMiddle[town.size]) / NUM.balanceHalfWidth[town.size]));
}
