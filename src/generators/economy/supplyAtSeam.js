/**
 * generators/economy/supplyAtSeam.js: THE ACCOUNT'S INPUT ASKED OF A TOWN IN THE MAKING (ENGINE STEP 1, unit 1 (d);
 * E-115 point 3 (a)). The seam is the end of `economyReconcilePass`'s re-derivation, where the houses, the grounds, the
 * road and the food record are final. There the birth's own state is handed to the supply adapter
 * (`domain/supply/supplyTownInputs.js`) in the shape of the record it will be stored as: the tier, the roster, the
 * resolved config (stored as `config`), the economy in hand, the stress container and the services (a house the siege
 * stops is read against the services a row of its own gives, `facts/tradeAtWork.js :: houseStoppedBySiege`). The adapter reads every input
 * by the record's own readers, so the input at the seam is the stored record's own, letter for letter (held birth by
 * birth by `tests/generators/supplyAtSeam.test.js` and over the corpus by the lane's tool).
 *
 * Pure: it reads the state and writes nothing; no draw, no clock.
 */
import { supplyTownInputs } from '../../domain/supply/supplyTownInputs.js';

/**
 * The birth's state at the seam, in the stored record's shape (only the fields the adapter reads).
 * @param {any} ctx the pipeline's context
 * @param {any} [economicState] the economy in hand at the seam (the step's own, which may not yet stand on ctx)
 */
export function seamRecordOf(ctx, economicState = ctx?.economicState) {
  return {
    tier: ctx?.tier,
    institutions: ctx?.institutions,
    config: ctx?.effectiveConfig,
    economicState,
    stress: ctx?.stress,
    availableServices: ctx?.availableServices,
  };
}

/**
 * The account's input asked at the seam.
 * @param {any} ctx the pipeline's context
 * @param {any} [economicState] the economy in hand at the seam
 * @returns {ReturnType<typeof supplyTownInputs>}
 */
export function supplyInputAtSeam(ctx, economicState = ctx?.economicState) {
  return supplyTownInputs(seamRecordOf(ctx, economicState));
}
