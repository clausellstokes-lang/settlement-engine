// K2-4 / K2-6 PROOF: the town's rename by its one writer, on each birth, with no edit and with both homes edited through the
// ledger's own writer; the sha1 of each result's JSON (compared across trees by the analyser)
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { renameTownInRecord } from 'TREE/src/domain/townRename.js';
import { applyUserEdit } from 'TREE/src/domain/userEdits.js';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const sha = (v) => createHash('sha1').update(JSON.stringify(v, (k, x) => (k === 'editedAt' ? '<clock>' : x))).digest('hex'); // editedAt is the clock's (applyUserEdit stamps it), so it is held out of the hash
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) { let line;
    try { const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const old = born.name; const plain = renameTownInRecord(clone(born), old, 'Quillmarsh');
      const ed = clone(born); for (const p of ['arrivalScene', 'pressureSentence']) { if (!ed[p]) ed[p] = `${old} keeps its own counsel.`; applyUserEdit(ed, p, `${old} at dusk, as I wrote it (${p}).`); }
      const edited = renameTownInRecord(ed, old, 'Quillmarsh');
      line = { seed: row.seed, born: sha(born), plain: sha(plain), edited: sha(edited) };
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 600) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`); }
}
