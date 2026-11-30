// READER 124b 2: the born record's sha1 (14 hex of sha1(JSON.stringify(born)), as r124b-recfp.jsx writes it), every birth, on any tree.
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try { const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} }); line = { seed: row.seed, born: createHash('sha1').update(JSON.stringify(born)).digest('hex').slice(0, 14), powers: (born.powerStructure?.factions || []).length, kinds: (born.powerStructure?.factions || []).filter((f) => f && 'kind' in f).length }; }
    catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 400) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
