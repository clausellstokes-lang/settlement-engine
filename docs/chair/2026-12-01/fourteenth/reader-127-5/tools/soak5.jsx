// READER 127-5: the soak 1,000 born the soak corpus's own way (scripts/audit/soak-review/corpus.mjs :: birth), on any tree;
// EVERY town written gz (stamped with its public prose, as births.jsx stamps). Bundled per tree by bundle.mjs.
import { writeFileSync, mkdirSync, appendFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { birth, ensureLaws } from 'TREE/scripts/audit/soak-review/corpus.mjs';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
export async function run(from, to, out) {
  await ensureLaws(); mkdirSync(out, { recursive: true });
  let n = 0;
  for (let i = from; i < to; i += 1) {
    let rec;
    try {
      const { seed, settlement } = birth(i);
      const bornJson = JSON.stringify(settlement);
      const json = JSON.stringify(withPublicProse(settlement, composePublicProse(settlement)));
      writeFileSync(`${out}/${seed}.json.gz`, gzipSync(json));
      rec = { seed, bornHash: sha(bornJson), townHash: sha(json) };
    } catch (e) { rec = { i, error: String(e?.stack || e).slice(0, 1200) }; }
    appendFileSync(`${out}/_index.${process.pid}.jsonl`, JSON.stringify(rec) + '\n'); n += 1;
  }
  return n;
}
