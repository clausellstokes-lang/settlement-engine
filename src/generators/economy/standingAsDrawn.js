/**
 * economy/standingAsDrawn.js: THE PLACE'S STANDING AND ITS PRINTED LABEL, READ OFF THE ROSTER AS DRAWN (moved out of `economicState.js`, 2026-12-26, for
 * the cohesion ceiling). The roster as drawn holds the houses that the staple withheld (STAPLE BUILD 6: a town is not poorer for a house its staple does
 * not need). The one draw is `computeBaseProsperity`'s, in the place it always had.
 */
import { computeBaseProsperity, deriveProsperityLabels, standingBaseProsperity } from './prosperity.js';
import { resolveNativeEconomicInputs } from './nativeEconomicInputs.js';

/**
 * @param {{ tier: any, tradeRoute: any, institutions: any, instNames: any, drawnRoster: any, config: any, incomes: any, foodSec: any, goodsTerm: any }} at
 * @returns {ReturnType<typeof deriveProsperityLabels>} COHERENCE-UPKEEP-5 (R3): beside the printed label, the label with no crisis in force, the one draw replayed
 */
export function standingAsDrawn({ tier, tradeRoute, institutions, instNames, drawnRoster, config, incomes, foodSec, goodsTerm }) {
  const names = drawnRoster === institutions ? instNames : resolveNativeEconomicInputs(config, drawnRoster).institutionNames;
  const { label } = computeBaseProsperity(tier, tradeRoute, drawnRoster, config, names, incomes, foodSec, goodsTerm);
  return deriveProsperityLabels(label, standingBaseProsperity(tier, tradeRoute, drawnRoster, config, names, incomes, goodsTerm), config, drawnRoster);
}
