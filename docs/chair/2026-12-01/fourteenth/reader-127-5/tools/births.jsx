// READER 127: births of a plan slice on TREE, the stamped record written gz per town. Bundled by bundle.mjs.
import { createHash } from 'node:crypto';
import { writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
export async function run(plan, outDir, corpus) {
  await loadGenerationLawPayloads();
  mkdirSync(outDir, { recursive: true });
  const index = [];
  for (const row of plan) {
    const t0 = Date.now();
    let rec;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const bornJson = JSON.stringify(born);
      const town = withPublicProse(born, composePublicProse(born));
      const json = JSON.stringify(town);
      writeFileSync(`${outDir}/${row.seed}.json.gz`, gzipSync(json));
      rec = { corpus, seed: row.seed, size: row.size, bornHash: sha(bornJson), townHash: sha(json), ms: Date.now() - t0 };
    } catch (e) {
      rec = { corpus, seed: row.seed, size: row.size, error: String(e?.stack || e).slice(0, 1500) };
    }
    index.push(rec);
    writeFileSync(`${outDir}/_index.${process.pid}.jsonl`, index.map((r) => JSON.stringify(r)).join('\n') + '\n');
  }
  return index;
}
