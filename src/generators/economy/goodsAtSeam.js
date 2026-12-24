/**
 * generators/economy/goodsAtSeam.js: THE ACCOUNT OF GOODS ASKED OF A SETTLEMENT IN THE MAKING. It reads the state of the birth in the shape
 * of the record it will be stored as (supplyAtSeam.js), and the food of the same place in calm times, which decides how much of the bread
 * a place of its kind always buys. Only a settlement under a law with the account is asked (fortuneLaw.js :: hasGoodsAccount).
 *
 * It draws nothing: the harvest's luck is the seed's own (foodGenerator.js).
 */
import { goodsAccountOf, goodsTermOf } from '../../domain/supply/goodsAccount.js';
import { goodsTownOf } from '../../domain/supply/goodsTownInputs.js';
import { settlePrices } from '../../domain/supply/settlePrices.js';
import { lacksByHouse, settleLineSupply } from '../../domain/supply/supplyMarks.js';
import { generateFoodSecurity } from '../foodGenerator.js';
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
 * The prices, and what is lacking, laid on the economy and the services in the making.
 * @param {any} ctx the pipeline's context
 */
export function pricesAtSeam(ctx) {
  const { tier, tradeRoute, institutions, effectiveConfig, economicState } = ctx;
  const config = { ...effectiveConfig, tradeRouteAccess: tradeRoute, _fortuneSeed: ctx._seed };
  settlePrices(seamRecordOf(ctx), quietFoodOf(tier, [...institutions, ...(ctx._stapleWithheld || [])], config, economicState.foodSecurity));
}
