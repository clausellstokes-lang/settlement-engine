// K3-2 (7), the chair's 05:58 ask (RENAME-BUILD 2): for EACH travelling key of a renamed power's kind, the SHARED page's lines it
// decides. Every power renamed by the DM's writer; the shared page rendered as stored, then with that one key dropped from every
// power's kind (the reader then falls to the new name). A line that moves is the key's nature, printed by the shared page.
import { sharePage } from './rename-harness.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement } from 'TREE/src/domain/factionRename.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { TRAVELLING_KIND_KEYS } from 'TREE/src/domain/facts/powerKind.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
function diffViews(a, b) { const d = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = new Set(a[k] || []); const B = new Set(b[k] || []); const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l)); if (gone.length || came.length) d[k] = { gone: gone.slice(0, 3), came: came.slice(0, 3), n: gone.length + came.length }; } return d; }
const drop = (rec, key) => { const r = clone(rec); for (const f of r.powerStructure?.factions || []) if (f?.kind && key in f.kind) delete f.kind[key]; return r; };
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const line = { seed: row.seed, corpus: row.corpus, keys: row.keys };
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const r = clone(born);
      (born.powerStructure?.factions || []).forEach((f, i) => applyFactionRenameToSettlement(r, nameOf(f), `The Ashen Compact of P${i}`, { storeKind: true }));
      const S = (await sharePage(stamp(r))).views;
      line.diff = {};
      for (const k of (row.keys || TRAVELLING_KIND_KEYS)) line.diff[k] = diffViews(S, (await sharePage(stamp(drop(r, k)))).views);
    } catch (e) { line.err = String(e?.message || e).slice(0, 200); }
    appendFileSync(out, JSON.stringify(line) + '\n');
    console.log(row.seed);
  }
}
