/**
 * ACCEPT READ A (2026-12-04) — THE BIRTH on the release tree (lane/close-2026-12-02 @ 9ef2cdc3a).
 *
 * Changed from the pilot's copy (docs/chair/2026-11-30/cold-read-pilot/tools/birth.shared.mjs):
 *  1. Absolute imports (the tools live in scratch, outside the repository).
 *  2. The config is the PLAN ROW'S OWN, given whole (plan.json carries DEFAULT_CONFIG expanded at the size, plus the
 *     generate lane's riders: the four empty constraint bags and `_randomizePriorities: true`, which
 *     src/store/settlementGenerateAction.js :: generateSettlementAction adds for a fresh store, randomSliderMode true).
 *     The pilot passed DEFAULT_CONFIG + choices with no riders, i.e. flat 50 priorities, which is NOT what the Create
 *     page births.
 *  3. The content runtime is the lane's (loadSettlementContentRuntimeOptions = settlementContentRuntimeOptions over a
 *     fresh store: no campaign, the custom-content slice at rest, no explicit tunable intent).
 *  4. The pipeline call is the generation core's (src/workers/generationRequest.js :: runSettlementOp):
 *     generateSettlementPipeline(fullConfig, null, { seed, ...contentRuntime }); with no previous settlement and no locks
 *     the roster carry is the identity, and the lane's post-steps are identities for a first, free/anon birth
 *     (reconcileSettlementChange with no prior settlement; activateFaithIfEntitled leaves faith latent below premium).
 *  5. The public prose is stamped as the save path stamps it (src/lib/saves.js :: withPublicProse over
 *     composePublicProse), so the players' page reads what a saved, shared town carries.
 */
import { createHash } from 'node:crypto';
import { generateSettlementPipeline } from '/home/user/settlement-engine/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '/home/user/settlement-engine/src/domain/display/publicProse.js';
import { composePublicProse } from '/home/user/settlement-engine/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '/home/user/settlement-engine/src/domain/density/densityCreateBoundary.js';
import { createCustomContentSlice } from '/home/user/settlement-engine/src/store/customContentSlice.js';
import { settlementContentRuntimeOptions } from '/home/user/settlement-engine/src/store/settlementContentRuntime.js';
import { eligibleCustomContent } from '/home/user/settlement-engine/src/domain/customContentSchema.js';
import { contentRuntimeFromCampaignBinding } from '/home/user/settlement-engine/src/domain/content/contentEnvironment.js';

/** A fresh store's content-runtime state (the lane reads it with loadSettlementContentRuntimeOptions). */
export function freshContentState(config) {
  /** @type {any} */ let st;
  const slice = createCustomContentSlice(() => {}, () => st);
  st = { ...slice, activeCampaignId: null, campaigns: [], config, configExplicitFields: {} };
  return st;
}

/** Born and stamped. `fingerprint` proves the render files read ONE town. */
export async function bornAndStamped(row) {
  await loadGenerationLawPayloads();
  const st = freshContentState(row.config);
  const options = { seed: row.seed, ...settlementContentRuntimeOptions(st, contentRuntimeFromCampaignBinding, eligibleCustomContent) };
  const fullConfig = birthConfig({ ...row.config });
  const born = generateSettlementPipeline(fullConfig, null, options);
  const town = withPublicProse(born, composePublicProse(born));
  const fingerprint = createHash('sha256').update(JSON.stringify(born)).digest('hex').slice(0, 16);
  return { born, town, config: fullConfig, options, fingerprint, customContent: st.customContent };
}
