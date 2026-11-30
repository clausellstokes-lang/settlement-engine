// K3-2 (7), the chair's 06:17 ask (RENAME-BUILD 2): on the towns whose renamed Occupation Authority holds `ruler: "occupier"`,
// the shared page with that value replaced by REPL (default "council", the table's plain class): (a) before the stamp (the
// stamp's prose and the served readers both), (b) after the stamp (the served readers alone).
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
function diffViews(a, b) { const d = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = new Set(a[k] || []); const B = new Set(b[k] || []); const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l)); if (gone.length || came.length) d[k] = { gone: gone.slice(0, 3), came: came.slice(0, 3), n: gone.length + came.length }; } return d; }
const repl = (rec, to) => { const r = clone(rec); let n = 0; for (const f of r.powerStructure?.factions || []) if (f?.kind?.ruler === 'occupier') { f.kind.ruler = to; n += 1; } return [r, n]; };
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  const to = process.env.REPL || 'council';
  for (const row of plan) {
    const line = { seed: row.seed, corpus: row.corpus, to };
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const r = clone(born);
      (born.powerStructure?.factions || []).forEach((f, i) => applyFactionRenameToSettlement(r, nameOf(f), `The Ashen Compact of P${i}`, { storeKind: true }));
      line.governing = (r.powerStructure?.factions || []).filter((f) => f?.kind?.ruler === 'occupier').map((f) => f.isGoverning === true);
      const st = stamp(r);
      const S = (await sharePage(st)).views;
      const [pre, n] = repl(r, to); line.replaced = n;
      line.pre = diffViews(S, (await sharePage(stamp(pre))).views);
      line.post = diffViews(S, (await sharePage(repl(st, to)[0])).views);
    } catch (e) { line.err = String(e?.message || e).slice(0, 200); }
    appendFileSync(out, JSON.stringify(line) + '\n');
    console.log(row.seed);
  }
}
