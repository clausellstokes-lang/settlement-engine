// K3-2 PROOF, THE BASE PASS: on each birth, the born record's sha1, its owner's page and its shared page, on the base tree, so
// the cure's pass shows births 0 and towns never renamed 0 against it.
import { ownerPage, sharePage } from './rename-harness.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
const stamp = (t) => withPublicProse(t, composePublicProse(t));
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line; const t0 = Date.now();
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const B = await ownerPage(stamp(born)); const SB = await sharePage(stamp(born));
      line = { seed: row.seed, size: row.size, bornSha: sha(born), bornViews: B.views, bornShare: SB.views };
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1500) }; }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
    console.log(row.seed, line.ms);
  }
}
