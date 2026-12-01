/**
 * COLD-READ PILOT (2026-11-30) — THE BIRTH, which is NOT the pilot's own: `birthOf` is
 * scripts/census/sameness-census.render.census.jsx :: birthOf (the row-with-config branch, SAME-2 part 3), copied
 * verbatim — the plan row's config passed to birthConfig as given, with the store's content runtime at rest as the
 * options (a vanilla content environment, exactly as a DM's standalone forge reads it) — then the public prose stamped
 * as the save path stamps it (src/lib/saves.js :: withPublicProse over composePublicProse), as the census does.
 * The DM's custom traditions are NOT a birth input in the product (a vanilla environment hands generation no custom
 * content; the Traditions tab merges the DM's library, `customContent.traditions`, at the view): the render files hand
 * them to the page through the store, as the app's store holds them.
 */
import { createHash } from 'node:crypto';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../../../../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../../../../../src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';

/** scripts/census/sameness-census.render.census.jsx :: birthOf, verbatim but for the import paths. */
async function birthOf(row) {
  if (!row.config) return [birthConfig({ ...DEFAULT_CONFIG, settType: row.size }), { seed: row.seed, customContent: {} }];
  const { createCustomContentSlice } = await import('../../../../../../src/store/customContentSlice.js');
  const { settlementContentRuntimeOptions } = await import('../../../../../../src/store/settlementContentRuntime.js');
  const { eligibleCustomContent } = await import('../../../../../../src/domain/customContentSchema.js');
  const { contentRuntimeFromCampaignBinding } = await import('../../../../../../src/domain/content/contentEnvironment.js');
  /** @type {any} */ let st;
  const slice = createCustomContentSlice(() => {}, () => st);
  st = { ...slice, activeCampaignId: null, campaigns: [], config: { ...DEFAULT_CONFIG, settType: row.size }, configExplicitFields: {} };
  return [birthConfig(row.config), { seed: row.seed, ...settlementContentRuntimeOptions(st, contentRuntimeFromCampaignBinding, eligibleCustomContent) }];
}

/** The plan row's full config: the wizard's DEFAULT_CONFIG with the row's choices over it (what updateConfig leaves). */
export const configOf = (row) => ({ ...DEFAULT_CONFIG, ...row.choices, settType: row.size });

/** Born and stamped. `fingerprint` proves the three render files read ONE town. */
export async function bornAndStamped(row) {
  await loadGenerationLawPayloads();
  const full = { ...row, config: configOf(row) };
  const [config, options] = await birthOf(full);
  const born = generateSettlementPipeline(config, null, options);
  const town = withPublicProse(born, composePublicProse(born));
  const fingerprint = createHash('sha256').update(JSON.stringify(born)).digest('hex').slice(0, 16);
  return { born, town, config, options, fingerprint };
}

/**
 * SIZING (the chair's follow-up): the SAMENESS-MEASURE seat's birth of a C or V plan row, exactly as its harness births it
 * (docs/chair/2026-11-30/sameness/tools/harness.jsx on lane/sameness-measure-2026-11-30: generateSettlementPipeline(
 * birthConfig(row.config), null, { seed, customContent: {} }), then the public prose stamped), so the corpora are its corpora.
 */
export async function bornAsSameness(row) {
  await loadGenerationLawPayloads();
  const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
  const town = withPublicProse(born, composePublicProse(born));
  return { born, town };
}

/** The culture the town was born with (a profile key), read from wherever the record keeps it. */
export function cultureOf(t) {
  const KEYS = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek'];
  for (const v of [t?.culture, t?.cultureProfileKey, t?.config?.cultureProfileKey, t?.config?.culture, t?.cultureProfile?.key, t?.identity?.culture]) {
    if (typeof v === 'string' && KEYS.includes(v)) return v;
  }
  return 'unknown';
}
