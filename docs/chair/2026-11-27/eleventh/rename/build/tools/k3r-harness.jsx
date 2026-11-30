// K3 PROOF, THE RENAME BACK ON THE BASE: the governing power renamed there, again and back by the cascade writer (no kind on the
// base), the record against the born one; the paths that differ
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement } from 'TREE/src/domain/factionRename.js';
import { governingFactionOf, nameOf } from 'TREE/src/domain/rulingPower.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
function diffPaths(a, b, p = '', out = []) { if (out.length > 6) return out; if (JSON.stringify(a) === JSON.stringify(b)) return out;
  if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diffPaths(a[k], b[k], `${p}.${k}`, out); return out; }
  out.push(`${p}: ${JSON.stringify(a)?.slice(0, 90)} -> ${JSON.stringify(b)?.slice(0, 90)}`); return out; }
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) { let line;
    try { const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const g = governingFactionOf(born); const old = g ? nameOf(g) : null;
      if (!old) line = { seed: row.seed, skip: true }; else { const r = clone(born);
        applyFactionRenameToSettlement(r, old, 'The Ashen Compact'); applyFactionRenameToSettlement(r, 'The Ashen Compact', 'The Quiet Hand'); applyFactionRenameToSettlement(r, 'The Quiet Hand', old);
        const d = diffPaths(born, r); line = { seed: row.seed, old, same: !d.length, diff: d }; }
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 600) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`); }
}
