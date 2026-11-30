// THE VOICES' POWER-CARD BODY under a rename (RENAME-BUILD 4, at the merge): voices/cardsOf.js:354 tests the stress face row's
// leaderless text (stressPowerRowOf, which reads kind.dmFace first for a renamed power). Per birth: every power card's `body` on the
// born town and on the town with every power renamed (R4's store and names), matched by the roster position of the card's power.
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { resolveFactionForRename } from 'TREE/src/domain/factionRename.js';
import { renameFactionImpl } from 'TREE/src/store/settlementRenameHelpers.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { cardsOf } from 'TREE/src/domain/voices/cardsOf.js';
import { produce } from 'immer';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Hazel', 'Tawny', 'Slate', 'Amber', 'Briar', 'Cinder', 'Dusk', 'Fallow', 'Gilt', 'Heron'];
const NOUN = ['Compact', 'Accord', 'Concord', 'Covenant'];
const wordName = (i) => `The ${ADJ[i % ADJ.length]} ${NOUN[Math.floor(i / ADJ.length) % NOUN.length]}`;
function storeOf(rec) { let state = { settlement: clone(rec), phase: 'draft', savedSettlements: [], activeSaveId: null }; return { get: () => state, set: (fn) => { state = produce(state, fn); } }; }
const bodies = (rec) => { const names = (rec.powerStructure?.factions || []).map((f) => nameOf(f)); const out = {}; for (const c of cardsOf(rec, { audience: 'owner' }).filter((c) => c.kind === 'power')) out[names.indexOf(c.power)] = c.body; return out; };
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) { const line = { seed: row.seed };
    try { const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const st = storeOf(born); const n = (born.powerStructure?.factions || []).length;
      for (let i = 0; i < n; i++) { if (!resolveFactionForRename(st.get().settlement, i)) continue; await renameFactionImpl(st.get, st.set, i, wordName(i)); }
      line.born = bodies(born); line.renamed = bodies(st.get().settlement);
    } catch (e) { line.error = String(e?.stack || e).slice(0, 800); }
    appendFileSync(out, `${JSON.stringify(line)}\n`); }
}
