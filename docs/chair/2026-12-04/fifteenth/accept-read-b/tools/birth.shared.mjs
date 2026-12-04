/**
 * ACCEPT READ B (2026-12-04) — THE BIRTH, on the tree being read (the line 9ef2cdc3a). Brought up from the cold-read
 * pilot's birth.shared.mjs (lane/cold-read-pilot-2026-11-30), with THREE CHANGES so a town is born as a DM's own forge
 * births it (src/store/settlementGenerateAction.js :: generateSettlementAction, read at 9ef2cdc3a):
 *   1. THE SLIDER MODE. The store ships `randomSliderMode: true` (src/store/configSlice.js), and the action then spreads
 *      `_randomizePriorities: true` into the birth config, so resolveConfig ROLLS the five priorities per seed. The pilot
 *      (and the sameness census it copied) births with flat 50s, which is NOT the default control state. A plan row
 *      carries `randomSliderMode` (default true); the birth spreads the flag exactly as the action does.
 *   2. THE CONTENT RUNTIME through the action's own door, `loadSettlementContentRuntimeOptions(state)`, over a store
 *      holding the custom-content slice at rest (no custom content; no campaign): the same options the census computed.
 *   3. THE ACTION'S POST-BIRTH STEPS. `carryLockedRosterThroughGenerate(null, fresh, null)` (the worker's op) and
 *      `activateFaithIfEntitled` = `activateLatentPantheon` (the action: every forge activates the latent pantheon,
 *      which writes config.primaryDeityRef and the deity snapshots the Faith tab reads). `carryLockedSections` and
 *      `reconcileSettlementChange` are identities for a first forge (no locks, no prior settlement) and are not called.
 * Then the public prose is stamped as the save path stamps it (src/lib/saves.js :: withPublicProse over
 * composePublicProse), as the pilot did. The four toggle maps are the store's defaults ({}), which resolveConfig reads
 * as `config._xToggles || {}`: passing them or not is the same birth.
 */
import { createHash } from 'node:crypto';
import { generateSettlementPipeline, carryLockedRosterThroughGenerate } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../../../../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../../../../../src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { createCustomContentSlice } from '../../../../../../src/store/customContentSlice.js';
import { loadSettlementContentRuntimeOptions } from '../../../../../../src/store/settlementContentRuntime.js';
import { activateLatentPantheon } from '../../../../../../src/domain/worldPulse/latentPantheon.js';

/** The plan row's DM config: the wizard's DEFAULT_CONFIG with the row's choices over it (what updateConfig leaves). */
export const configOf = (row) => ({ ...DEFAULT_CONFIG, ...row.choices, settType: row.size });

/** The config the action hands the pipeline (`fullConfig`). */
export function fullConfigOf(row) {
  const birthInputs = { ...configOf(row) };
  delete birthInputs.seed;
  return birthConfig({
    ...birthInputs,
    _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {},
    ...(row.randomSliderMode !== false ? { _randomizePriorities: true } : {}),
  });
}

/** Born, post-processed as the action does, and stamped as the save path does. `fingerprint` proves the render files read ONE town. */
export async function bornAndStamped(row) {
  /** @type {any} */ let st;
  const slice = createCustomContentSlice(() => {}, () => st);
  st = { ...slice, activeCampaignId: null, campaigns: [], config: configOf(row), configExplicitFields: {} };
  const config = fullConfigOf(row);
  const contentRuntime = await loadSettlementContentRuntimeOptions(st);
  await loadGenerationLawPayloads();
  const fresh = generateSettlementPipeline(config, null, { seed: row.seed, ...contentRuntime });
  const { settlement } = carryLockedRosterThroughGenerate(null, fresh, null);
  let born = settlement;
  try { born = activateLatentPantheon(settlement); } catch { born = settlement; }
  const town = withPublicProse(born, composePublicProse(born));
  const fingerprint = createHash('sha256').update(JSON.stringify(born)).digest('hex').slice(0, 16);
  return { born, town, config, options: contentRuntime, fingerprint };
}
