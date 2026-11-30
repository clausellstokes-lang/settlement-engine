// K8-17 MEASURE: per birth, the debt crisis body and the crisis card's quote, born vs every power renamed (R4's store and names);
// and every roster power whose name says /creditor/ (does the stored dmCreditor equal the NO_FACE name rule at birth?)
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { resolveFactionForRename } from 'TREE/src/domain/factionRename.js';
import { renameFactionImpl } from 'TREE/src/store/settlementRenameHelpers.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { crisisBodyOf, NO_FACE } from 'TREE/src/domain/facts/crisisBody.js';
import { voicePlanOf } from 'TREE/src/domain/voices/voicePlan.js';
import { produce } from 'immer';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Hazel', 'Tawny', 'Slate', 'Amber', 'Briar', 'Cinder', 'Dusk', 'Fallow', 'Gilt', 'Heron'];
const NOUN = ['Compact', 'Accord', 'Concord', 'Covenant'];
const wordName = (i) => `The ${ADJ[i % ADJ.length]} ${NOUN[Math.floor(i / ADJ.length) % NOUN.length]}`;
function storeOf(rec) { let state = { settlement: clone(rec), phase: 'draft', savedSettlements: [], activeSaveId: null }; return { get: () => state, set: (fn) => { state = produce(state, fn); } }; }
const crisisQuotes = (rec) => [...voicePlanOf(rec, { audience: 'owner' }).quotes.values()].filter((q) => q.kind === 'crisis').map((q) => `${q.id}: ${q.text}`);
const NOFACE = Object.values(NO_FACE).flat();
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) { const line = { seed: row.seed };
    try { const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const names = (born.powerStructure?.factions || []).map((f) => nameOf(f));
      line.creditorNamed = names.filter((n) => /creditor/i.test(String(n)));
      line.noFace = names.filter((n) => NOFACE.includes(String(n)));
      const stresses = (Array.isArray(born.stress) ? born.stress : [born.stress]).filter(Boolean).map((s) => s.type);
      line.stresses = stresses;
      if (!line.noFace.length && !line.creditorNamed.length) { appendFileSync(out, `${JSON.stringify(line)}\n`); continue; }
      const st = storeOf(born); const n = names.length;
      for (let i = 0; i < n; i++) { if (!resolveFactionForRename(st.get().settlement, i)) continue; await renameFactionImpl(st.get, st.set, i, wordName(i)); }
      const R = st.get().settlement;
      line.body = Object.fromEntries(Object.keys(NO_FACE).map((k) => [k, [crisisBodyOf(born, k), crisisBodyOf(R, k)]]));
      line.quotes = [crisisQuotes(born), crisisQuotes(R)];
    } catch (e) { line.error = String(e?.stack || e).slice(0, 800); }
    appendFileSync(out, `${JSON.stringify(line)}\n`); }
}
