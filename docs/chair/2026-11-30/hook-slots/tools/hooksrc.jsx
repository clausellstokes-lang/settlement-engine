// HOOK-SLOTS: the same births, no page: the owner's collector (storedHookShown.js :: collectPlotHooksShown) per town, each
// hook's text with its category and source, so the census can name the SOURCE of every printed hook the pools do not hold.
import { appendFileSync } from 'node:fs';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { collectPlotHooksShown } from 'TREE/src/domain/dossier/storedHookShown.js';
const stamp = (t) => withPublicProse(t, composePublicProse(t));
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const t = stamp(generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} }));
      line = { seed: row.seed, hooks: collectPlotHooksShown(t).map((h) => [h.text, h.category, h.crisis ? 'crisis' : '', String(h.source ?? '').slice(0, 40)]) };
    } catch (e) { line = { seed: row.seed, error: String(e).slice(0, 300) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
