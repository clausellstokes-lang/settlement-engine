// K3-2 (7) MEASURE: what the SHARED page prints by a renamed power's stored `face` and `archetype`. Every power renamed by the
// DM's writer; the shared page rendered as stored, then with every power's kind.face dropped, then with kind.archetype dropped.
import { sharePage } from './rename-harness.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement } from 'TREE/src/domain/factionRename.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
function diffViews(a, b) { const d = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = new Set(a[k] || []); const B = new Set(b[k] || []); const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l)); if (gone.length || came.length) d[k] = { gone: gone.slice(0, 4), came: came.slice(0, 4), n: gone.length + came.length }; } return d; }
const drop = (rec, field) => { const r = clone(rec); for (const f of r.powerStructure?.factions || []) if (f?.kind && field in f.kind) { if (field === 'face') f.kind.face = []; else delete f.kind[field]; } return r; };
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line = { seed: row.seed, size: row.size };
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const r = clone(born);
      (born.powerStructure?.factions || []).forEach((f, i) => applyFactionRenameToSettlement(r, nameOf(f), `The Ashen Compact of P${i}`, { storeKind: true }));
      line.values = (r.powerStructure?.factions || []).map((f, i) => ({ old: nameOf(born.powerStructure.factions[i]), face: f?.kind?.face ?? null, archetype: f?.kind?.archetype ?? null, category: f?.category ?? null }));
      const S = (await sharePage(stamp(r))).views;
      line.faceDiff = diffViews(S, (await sharePage(stamp(drop(r, "face")))).views);
      line.archDiff = diffViews(S, (await sharePage(stamp(drop(r, "archetype")))).views);
    } catch (e) { line.err = String(e?.message || e).slice(0, 200); }
    appendFileSync(out, JSON.stringify(line) + '\n');
    console.log(row.seed);
  }
}
