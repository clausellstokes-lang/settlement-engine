// K3-2 (7) PROOF (RENAME-BUILD 2): every power of the birth renamed by the DM's writer (storeKind), then the OWNER page and the
// SHARED page rendered (every tab walked). Run on the base tree (kind.face, travelling) and the cure tree (kind.dmFace,
// owner-only); the two runs' views are diffed by analyze-k327p.mjs.
import { ownerPage, sharePage } from './rename-harness.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement } from 'TREE/src/domain/factionRename.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const line = { seed: row.seed, size: row.size };
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const r = clone(born);
      (born.powerStructure?.factions || []).forEach((f, i) => applyFactionRenameToSettlement(r, nameOf(f), `The Ashen Compact of P${i}`, { storeKind: true }));
      line.kinds = (r.powerStructure?.factions || []).map((f) => f?.kind ?? null);
      const t = stamp(r);
      line.owner = (await ownerPage(t)).views;
      line.share = (await sharePage(t)).views;
    } catch (e) { line.err = String(e?.message || e).slice(0, 200); }
    appendFileSync(out, JSON.stringify(line) + '\n');
    console.log(row.seed);
  }
}
