// K5 PAGE MEASURE: per birth, whether any stored string holds a word opening on a capital outside A-Z (the only towns the
// cure can touch); for those, the owner's page (every tab walked + the non-DOM surfaces) and the shared page, in full.
import { ownerPage, sharePage } from './rename-harness.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const NONASCII_CAP = /(?:^|[^\p{L}\p{M}])(?![A-Z])\p{Lu}/u;
function words(v, out) { if (typeof v === 'string') { if (NONASCII_CAP.test(v)) out.push(v.slice(0, 80)); } else if (Array.isArray(v)) v.forEach((x) => words(x, out)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => words(x, out)); return out; }
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line; const t0 = Date.now();
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const hits = words(born, []);
      line = { seed: row.seed, size: row.size, name: born.name, bornSha: sha(born), hits: hits.length, hitEx: [...new Set(hits)].slice(0, 6) };
      if (hits.length) { const t = stamp(born); line.owner = (await ownerPage(t)).views; line.share = (await sharePage(t)).views; }
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1500) }; }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
