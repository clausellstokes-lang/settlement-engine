// READER 127-5: F1 SEED FOR SEED AGAINST THE LINE. The DM edits the holder (`applyUserEdit`: `_authored`, kept by the 'rebalance'
// reroll), then the product's people reroll (`regenNPCsPipeline`, as store/settlementRegenAction.js calls it) over N seeds of my
// own. Run on the LINE with the line's births and on the TIP with the tip's: per seed, where she lands (index, id), the office's
// holders by STORED role, her house's cards, and two hashes of the whole result: raw, and with 127's words masked (mask5.mjs).
import { createHash } from 'node:crypto';
import { readFileSync, appendFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { regenNPCsPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyUserEdit } from 'TREE/src/domain/userEdits.js';
import { mask127 } from '../tools/mask5.mjs';
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const OFFICE = new Set(['Elder Priest', 'Elder Priestess']);
export async function run(rows, nSeeds, out, prefix = 'r5-edit') {
  await loadGenerationLawPayloads();
  for (const row of rows) {
    const town0 = JSON.parse(gunzipSync(readFileSync(row.file)).toString());
    const her0 = (town0.npcs || []).find((n) => n.id === row.holderId);
    if (!her0) { appendFileSync(out, JSON.stringify({ id: row.id, error: 'no holder' }) + '\n'); continue; }
    const key = her0.institution?.key; const res = { id: row.id, holderId: row.holderId, name: her0.name, gender: her0.gender, seeds: [] };
    for (let s = 0; s < nSeeds; s++) {
      const town = JSON.parse(JSON.stringify(town0));
      const her = town.npcs.find((n) => n.id === row.holderId);
      applyUserEdit(her, 'personality', `${her.personality || ''} Keeps the old rites.`, { editedAt: '2026-12-02T00:00:00.000Z' });
      let r;
      try { r = regenNPCsPipeline(town, town.config || {}, { seed: `${prefix}-${s}` }); } catch (e) { res.seeds.push({ s, error: String(e?.message || e).slice(0, 200) }); continue; }
      const npcs = r.npcs || [];
      const at = npcs.findIndex((n) => n?.name === her.name);
      const holders = npcs.filter((n) => OFFICE.has(n?.role)).map((n) => n.id);
      const house = npcs.filter((n) => n?.institution?.key === key && n?.institution?.kind === 'house').map((n) => n.id);
      const json = JSON.stringify(r);
      res.seeds.push({ s, at, herId: npcs[at]?.id ?? null, herRole: npcs[at]?.role ?? null, holders, house, raw: sha(json), masked: sha(mask127(json)) });
    }
    appendFileSync(out, JSON.stringify(res) + '\n');
  }
}
