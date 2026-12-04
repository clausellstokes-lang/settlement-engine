/**
 * ACCEPT READ A (2026-12-04) — THE BIRTH on PRODUCTION's tree (master @ 813e14228), for the (S2) comparison.
 * The release copy (../tools/birth.shared.mjs) with production's modules: the same plan row config (production's
 * DEFAULT_CONFIG is byte-identical and its generate lane adds the same riders, `_randomizePriorities` included), the
 * same content runtime, the same pipeline call. Production has no public-prose stamp (src/domain/display/publicProse.js
 * does not exist there): its save path writes the born record (src/lib/saves.js writes `data: settlement`), so the
 * shared town IS the born record.
 */
import { createHash } from 'node:crypto';
import { generateSettlementPipeline } from '/home/user/prod/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '/home/user/prod/src/domain/density/densityCreateBoundary.js';
import { createCustomContentSlice } from '/home/user/prod/src/store/customContentSlice.js';
import { settlementContentRuntimeOptions } from '/home/user/prod/src/store/settlementContentRuntime.js';
import { eligibleCustomContent } from '/home/user/prod/src/domain/customContentSchema.js';
import { contentRuntimeFromCampaignBinding } from '/home/user/prod/src/domain/content/contentEnvironment.js';

export function freshContentState(config) {
  /** @type {any} */ let st;
  const slice = createCustomContentSlice(() => {}, () => st);
  st = { ...slice, activeCampaignId: null, campaigns: [], config, configExplicitFields: {} };
  return st;
}

export async function bornAndStamped(row) {
  await loadGenerationLawPayloads();
  const st = freshContentState(row.config);
  const options = { seed: row.seed, ...settlementContentRuntimeOptions(st, contentRuntimeFromCampaignBinding, eligibleCustomContent) };
  const fullConfig = birthConfig({ ...row.config });
  const born = generateSettlementPipeline(fullConfig, null, options);
  const town = born;
  const fingerprint = createHash('sha256').update(JSON.stringify(born)).digest('hex').slice(0, 16);
  return { born, town, config: fullConfig, options, fingerprint, customContent: st.customContent };
}
