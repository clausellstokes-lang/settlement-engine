// BIRTHS (RENAME-BUILD 4, step 2): each plan row born as R4 births it; the born record's sha1 (R4's bornSha), one line per birth
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) { let line = { seed: row.seed, size: row.size };
    try { line.bornSha = sha(generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} })); } catch (e) { line.error = String(e?.stack || e).slice(0, 800); }
    appendFileSync(out, `${JSON.stringify(line)}\n`); }
}
