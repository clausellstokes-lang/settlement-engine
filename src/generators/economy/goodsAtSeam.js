/**
 * generators/economy/goodsAtSeam.js: THE ACCOUNT OF GOODS ASKED OF A SETTLEMENT IN THE MAKING. It reads the state of the birth in the shape
 * of the record it will be stored as (supplyAtSeam.js), and the food of the same place in calm times, which decides how much of the bread
 * a place of its kind always buys. Only a settlement under a law with the account is asked (fortuneLaw.js :: hasGoodsAccount).
 *
 * It draws nothing: the harvest's luck is the seed's own (foodGenerator.js).
 */
import { settlePrices } from '../../domain/supply/settlePrices.js';
import { generateFoodSecurity } from '../foodGenerator.js';
import { standingConfigOf } from './prosperity.js';
import { seamRecordOf } from './supplyAtSeam.js';

/** The food security of the settlement with no crisis in force: its own record where there is none. @param {any} ctx @returns {any} */
export function quietFoodAtSeam(ctx) {
  const { tier, tradeRoute, institutions, effectiveConfig, economicState } = ctx;
  if (![effectiveConfig.stressTypes, effectiveConfig.intendedStressTypes].some((crises) => crises?.length)) return economicState.foodSecurity;
  return generateFoodSecurity(tier, [...institutions, ...(ctx._stapleWithheld || [])], { ...standingConfigOf(effectiveConfig), tradeRouteAccess: tradeRoute, _fortuneSeed: ctx._seed });
}

/**
 * The prices laid on the economy and the services in the making.
 * @param {any} ctx the pipeline's context
 */
export function pricesAtSeam(ctx) {
  settlePrices(seamRecordOf(ctx), quietFoodAtSeam(ctx));
}
