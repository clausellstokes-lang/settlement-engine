/**
 * ACCEPT READ B (2026-12-04) — THE BIRTH ON PRODUCTION'S TREE (master 813e14228), for the (S2) comparison. The same
 * birth as ../birth.shared.mjs (master's generateSettlementAction does the same steps: `_randomizePriorities` from the
 * store's `randomSliderMode: true`, `loadSettlementContentRuntimeOptions`, the worker op's roster carry, and
 * `activateFaithIfEntitled` = `activateLatentPantheon`), with ONE difference: master has no public-prose stamp
 * (no src/domain/display/publicProse.js; master's src/lib/saves.js writes the record as born), so the town is the born
 * record. run.sh copies this file over birth.shared.mjs in production's copy of the tools.
 */
import { createHash } from 'node:crypto';
import { generateSettlementPipeline, carryLockedRosterThroughGenerate } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { createCustomContentSlice } from '../../../../../../src/store/customContentSlice.js';
import { loadSettlementContentRuntimeOptions } from '../../../../../../src/store/settlementContentRuntime.js';
import { activateLatentPantheon } from '../../../../../../src/domain/worldPulse/latentPantheon.js';

export const configOf = (row) => ({ ...DEFAULT_CONFIG, ...row.choices, settType: row.size });

export function fullConfigOf(row) {
  const birthInputs = { ...configOf(row) };
  delete birthInputs.seed;
  return birthConfig({
    ...birthInputs,
    _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {},
    ...(row.randomSliderMode !== false ? { _randomizePriorities: true } : {}),
  });
}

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
  const town = born;
  const fingerprint = createHash('sha256').update(JSON.stringify(born)).digest('hex').slice(0, 16);
  return { born, town, config, options: contentRuntime, fingerprint };
}
