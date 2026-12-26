/**
 * generators/economy/goodsAtSeam.js: THE ACCOUNT OF GOODS ASKED OF A SETTLEMENT IN THE MAKING. It reads the state of the birth in the shape
 * of the record it will be stored as (supplyAtSeam.js), and the food of the same place in calm times, which decides how much of the bread
 * a place of its kind always buys. Only a settlement under a law with the account is asked (fortuneLaw.js :: hasGoodsAccount).
 *
 * It draws nothing: the harvest's luck is the seed's own (foodGenerator.js).
 */
import { goodsOnlyRefusedChainsMake } from '../../domain/chainYield.js';
import { goodsAccountOf, goodsTermOf } from '../../domain/supply/goodsAccount.js';
import { goodsTownOf, struckLines, WARES, waresOfLabel } from '../../domain/supply/goodsTownInputs.js';
import { settlePrices } from '../../domain/supply/settlePrices.js';
import { GOODS_NUMBERS } from '../../data/goodsTable.js';
import { SUPPLY_GOODS } from '../../data/supplyGoods.js';
import { trueIncomeDesc } from './incomeLineSiblings.js';
import { idleWares, settleTradeLists } from '../../domain/supply/settleTradeLists.js';
import { lacksByHouse, settleLineSupply } from '../../domain/supply/supplyMarks.js';
import { ventureHouseOf } from '../../domain/facts/houseInputAtHand.js';
import { gatheredHere } from '../../domain/facts/gatheredHere.js';
import { familyWord } from '../../domain/facts/supplyStory.js';
import { hasGoodsAccount } from '../../domain/fortune/fortuneLaw.js';
import { generateFoodSecurity } from '../foodGenerator.js';
import { seatForcedExports } from './forcedExports.js';
import { standingConfigOf } from './prosperity.js';
import { seamRecordOf } from './supplyAtSeam.js';

/**
 * The food security of the settlement with no crisis in force: its own record where there is none.
 * @param {string} tier @param {any[]} roster every institution drawn, the withheld ones too
 * @param {any} config with its road and the seed of its harvest @param {any} own its food security as it is
 */
function quietFoodOf(tier, roster, config, own) {
  if (![config.stressTypes, config.intendedStressTypes].some((crises) => crises?.length)) return own;
  return generateFoodSecurity(tier, roster, standingConfigOf(config));
}

/**
 * What the lines of supply lack, laid on them as soon as they are worked: the shares of income, the crime, the garrison and what people
 * want read a line's status before the settlement is finished. The end lays it once more, with the prices.
 * @param {{ tier: string, institutions: any[], roster: any[], config: any, foodSecurity: any, activeChains: any[] }} birth
 * @returns {number} what the place sells less what it lacks, for its prosperity: in calm times and with every institution drawn, so that neither
 *   a crisis nor a house that stands empty for want of food moves it
 */
export function goodsAtSeam({ tier, institutions, roster, config, foodSecurity, activeChains }) {
  const quietFood = quietFoodOf(tier, roster, config, foodSecurity);
  const readAs = (/** @type {any[]} */ houses) => goodsTownOf({ tier, institutions: houses, config, economicState: { activeChains, foodSecurity } }, quietFood);
  const term = goodsTermOf(readAs(roster));
  const town = readAs(institutions);
  settleLineSupply(lacksByHouse(goodsAccountOf(town), town), { institutions, economicState: { activeChains } });
  return term;
}

/**
 * The food of the place in the making in calm times. @param {any} ctx the pipeline's context @param {any} economicState the economy in hand
 */
function quietFoodAtSeam({ tier, tradeRoute, institutions, effectiveConfig, _stapleWithheld, _seed }, economicState) {
  const config = { ...effectiveConfig, tradeRouteAccess: tradeRoute, _fortuneSeed: _seed };
  return quietFoodOf(tier, [...institutions, ...(_stapleWithheld || [])], config, economicState.foodSecurity);
}

/** The two words for a place with coin to spare (prosperity.js). */
const RICH = Object.freeze(['Prosperous', 'Wealthy']);

/**
 * The names of the wares that only this institution makes here. @param {string} house @param {any} ctx @param {any} economicState
 * @param {import('../../domain/supply/goodsAccount.js').GoodsAccount} account
 */
function madeOnlyBy(house, ctx, economicState, account) {
  const others = { ...ctx, institutions: ctx.institutions.filter((/** @type {any} */ { name }) => name !== house) };
  const { makes } = goodsAccountOf(goodsTownOf(seamRecordOf(others, economicState), quietFoodAtSeam(ctx, economicState))).plan;
  return WARES.filter((ware) => account.plan.makes[ware] > 0 && !(makes[ware] > 0)).map((ware) => SUPPLY_GOODS[/** @type {keyof typeof SUPPLY_GOODS} */ (ware)].name);
}

/** Whether it grows nearly all it eats. @param {any} economicState */
const feedsItself = (economicState) => Number(economicState.foodSecurity?.foodRecord?.grownPct) >= GOODS_NUMBERS.feedsItself;

/**
 * What it sells and buys, by its account; what the maker forced, added or struck out holds.
 * @param {any} ctx the pipeline's context @param {any} economicState its two lists are written
 * @param {import('../../domain/supply/goodsAccount.js').GoodsAccount} [finished] the account the prices stand on; without it more is still to come, and
 *   nothing joins the lists
 * @param {any} [resourceAnalysis] its gaps name the failed venture, if there is one: neither its material, which lies nowhere near and is not brought
 *   in, nor what nobody else here makes joins a list
 * @param {boolean} [held] the place is finished, and the lists are laid on it once more: like the last time, what nobody here gathers leaves them
 */
export function tradeListsAtSeam(ctx, economicState, finished, resourceAnalysis, held = false) {
  const account = finished ?? goodsAccountOf(goodsTownOf(seamRecordOf(ctx, economicState), quietFoodAtSeam(ctx, economicState)));
  const { tier, goodsToggles } = ctx;
  const { exports: added = [], imports: asked = [], transit: _through, removed = [] } = ctx.effectiveConfig.customTradeGoods || {};
  const labels = economicState.customTradeLabels || {};
  const oneOf = (/** @type {any[]} */ ...lists) => {
    const folded = new Set(lists.flat().map((label) => String(label).toLowerCase()));
    return (/** @type {string} */ label) => folded.has(label.toLowerCase());
  };
  const forced = seatForcedExports([], goodsToggles, tier).map((name) => name.toLowerCase());
  const makersSale = oneOf(labels.exports || [], added);
  const excluded = Object.entries(goodsToggles || {}).filter(([key, toggle]) => key.startsWith(`${tier}_good_`) && (toggle === false || toggle?.allow === false)).map(([key]) => key.slice(`${tier}_good_`.length));
  const venture = ventureHouseOf({ institutions: ctx.institutions, economicState, resourceAnalysis });
  const failed = venture ? [familyWord(venture.family), ...madeOnlyBy(venture.name, ctx, economicState, account)] : [];
  const stopped = goodsOnlyRefusedChainsMake(economicState.activeChains);
  const gathered = finished || held ? { gathered: (/** @type {string} */ label) => gatheredHere(ctx, label) } : {};
  const { exports, imports } = settleTradeLists({ exports: economicState.primaryExports || [], imports: economicState.primaryImports || [] }, account, {
    ...gathered, sold: (label) => makersSale(label) || forced.some((name) => label.toLowerCase().includes(name)),
    bought: oneOf(labels.imports || [], asked), wanted: oneOf(economicState.factionWants || []),
    unmade: (label) => stopped.has(label.replace(/\s*\([^)]*\)/g, '').toLowerCase()), struck: [...excluded, ...removed, ...failed], idle: finished ? idleWares(seamRecordOf(ctx, economicState), account) : [], fill: !!finished, rich: RICH.includes(economicState.prosperity), feedsItself: feedsItself(economicState),
  });
  Object.assign(economicState, { primaryExports: exports, primaryImports: imports });
}

/** The sentences on the income name what is sold and bought: each was asked about everything else when it was written, and only that has moved since. @param {any} ctx @param {any} economicState */
function incomeSentencesAtSeam(ctx, economicState) {
  const roster = ctx.institutions.map((/** @type {any} */ { name }) => String(name).toLowerCase());
  const asked = { roster, besieged: false, imports: economicState.primaryImports, exports: economicState.primaryExports, chains: [], top: true, managedForest: true,
    struck: struckLines(ctx.effectiveConfig, economicState.primaryImports).filter(({ side }) => side !== 'exports').flatMap(({ wares }) => wares) };
  for (const row of economicState.incomeSources || []) row.desc = trueIncomeDesc(row.desc, asked);
}

/**
 * Lay two lists on a finished place, less what its account says is no longer sold or bought. Nothing joins them.
 * @param {any} ctx the pipeline's context @param {{ primaryExports: string[], primaryImports: string[] }} lists
 */
export function heldListsAtSeam(ctx, lists) {
  const { economicState } = ctx;
  Object.assign(economicState, lists);
  if (!hasGoodsAccount(ctx.effectiveConfig)) return;
  tradeListsAtSeam(ctx, economicState, undefined, undefined, true);
  incomeSentencesAtSeam(ctx, economicState);
}

/**
 * The prices, what is lacking, and what is sold and bought, laid on the economy and the services in the making, out of one account; the needs the ground
 * lists, which name no grain where the place feeds itself; and the sentences on the income, which name what is sold and bought.
 * @param {any} ctx the pipeline's context @param {any} resourceAnalysis the ground's own reading, its gaps written
 */
export function pricesAtSeam(ctx, resourceAnalysis) {
  const { economicState } = ctx;
  const account = settlePrices(seamRecordOf(ctx), quietFoodAtSeam(ctx, economicState));
  tradeListsAtSeam(ctx, economicState, account, resourceAnalysis);
  // carts from the country around bring the little grain it lacks: it is no part of what is needed and not brought in
  const needs = resourceAnalysis?.imports;
  if (account.plan.open > 0 && feedsItself(economicState) && Array.isArray(needs?.critical)) {
    needs.critical = needs.critical.filter((/** @type {string} */ need) => { const wares = waresOfLabel(String(need)); return !wares.length || wares.some((ware) => ware !== 'grain'); });
  }
  incomeSentencesAtSeam(ctx, economicState);
}
