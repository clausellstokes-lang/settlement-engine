// READER 127-5: THE TITLE-ROLE REROLL, seed for seed, tree against tree. A DM-edited woman of a 127 face (the dean, the bishop,
// the priest; her house a 'house'), picked by ID so the same person is rerolled on the line and on the tip; N seeds of my own.
// Per seed: how many cards stand for her house afterwards (>1: a duplicate face of one house), where she lands, and a hash of
// the result with 127's words masked. Bundled per tree.
import { createHash } from 'node:crypto';
import { readFileSync, appendFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { regenNPCsPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyUserEdit } from 'TREE/src/domain/userEdits.js';
import { mask127 } from '../tools/mask5.mjs';
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
export async function run(rows, n, out, prefix = 'r5-title') {
  await loadGenerationLawPayloads();
  for (const row of rows) {
    const t0 = JSON.parse(gunzipSync(readFileSync(row.file)).toString());
    const her0 = (t0.npcs || []).find((c) => c.id === row.personId);
    if (!her0) { appendFileSync(out, JSON.stringify({ id: row.id, personId: row.personId, error: 'no person' }) + '\n'); continue; }
    const key = her0.institution?.key; const res = { id: row.id, personId: row.personId, name: her0.name, role: her0.role, title: her0.title, face: her0.institution?.title, seeds: [] };
    for (let s = 0; s < n; s++) {
      const t = JSON.parse(JSON.stringify(t0)); const h = t.npcs.find((c) => c.id === row.personId);
      applyUserEdit(h, 'personality', `${h.personality || ''} Keeps the old rites.`, { editedAt: '2026-12-02T00:00:00.000Z' });
      let r; try { r = regenNPCsPipeline(t, t.config || {}, { seed: `${prefix}-${s}` }); } catch (e) { res.seeds.push({ s, error: String(e?.message || e).slice(0, 200) }); continue; }
      const npcs = r.npcs || [];
      const house = npcs.filter((c) => c?.institution?.key === key && c?.institution?.kind === 'house').map((c) => c.id);
      const at = npcs.findIndex((c) => c?.name === h.name);
      const json = JSON.stringify(r);
      res.seeds.push({ s, dup: house.length > 1, house, at, herId: npcs[at]?.id ?? null, masked: sha(mask127(json)) });
    }
    appendFileSync(out, JSON.stringify(res) + '\n');
  }
}
