// READER 127-4: THE PEOPLE REROLL OVER AN EDITED OFFICE HOLDER (bundled per tree by bundle.mjs). The DM edits the holder
// (`applyUserEdit`, the product's own edit: `_authored`, so the 'rebalance' reroll keeps her), then the product's people
// reroll (`regenNPCsPipeline`, as store/settlementRegenAction.js calls it) runs over N seeds. Per seed: where the kept
// holder lands (her slot, the id she takes, whom she displaces), every card holding the office word afterwards, and a hash
// of the whole reroll result with the office word folded ("Elder Priestess" -> "Elder Priest").
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { regenNPCsPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyUserEdit } from 'TREE/src/domain/userEdits.js';
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const fold = (s) => s.replace(/Elder Priestess/g, 'Elder Priest');
const OFFICE = new Set(['Elder Priest', 'Elder Priestess']);
export async function run(files, nSeeds, holderIds) {
  await loadGenerationLawPayloads();
  const out = [];
  for (const [i, f] of files.entries()) {
    const town0 = JSON.parse(gunzipSync(readFileSync(f)).toString());
    const holderId = holderIds?.[i] ?? (town0.npcs || []).find((n) => OFFICE.has(n.role) && n.gender === 'female')?.id;
    if (!holderId) { out.push({ file: f, error: 'no holder' }); continue; }
    for (let s = 0; s < nSeeds; s++) {
      const town = JSON.parse(JSON.stringify(town0));
      const her = town.npcs.find((n) => n.id === holderId);
      applyUserEdit(her, 'personality', `${her.personality || ''} Keeps the old rites.`, { editedAt: '2026-12-01T00:00:00.000Z' });
      let res;
      try { res = regenNPCsPipeline(town, town.config || {}, { seed: `reader127-4-reroll-${s}` }); } catch (e) { out.push({ file: f, s, error: String(e?.stack || e).slice(0, 400) }); continue; }
      const npcs = res.npcs || [];
      const at = npcs.findIndex((n) => n?.name === her.name);
      const holders = npcs.map((n, k) => [k, n?.name, n?.gender, n?.title, n?.role]).filter((r) => OFFICE.has(r[4]));
      const json = JSON.stringify(res);
      out.push({ file: f.split('/').slice(-2).join('/'), s, her: her.name, at, herRole: npcs[at]?.role, herId: npcs[at]?.id, holders, preserved: res._preservation?.preserved, displaced: res._preservation?.displacements ?? null, hash: sha(json), folded: sha(fold(json)) });
    }
  }
  return out;
}
