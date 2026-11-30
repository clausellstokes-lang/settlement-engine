// THE VOICES' LINES per birth (RENAME-BUILD 4, at the merge of the voices): the exact page lines CardVoice prints on the owner's
// screen (“text”, the byline `name, role`, the DM's "DM In truth, ….") from voicePlanOf(record, owner), on the born town and on the
// town with every power renamed (R4's names, R4's store), and on the coup arm's two records (coup alone; coup + two renames).
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { resolveFactionForRename } from 'TREE/src/domain/factionRename.js';
import { renameFactionImpl } from 'TREE/src/store/settlementRenameHelpers.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { voicePlanOf } from 'TREE/src/domain/voices/voicePlan.js';
import { produce } from 'immer';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Hazel', 'Tawny', 'Slate', 'Amber', 'Briar', 'Cinder', 'Dusk', 'Fallow', 'Gilt', 'Heron'];
const NOUN = ['Compact', 'Accord', 'Concord', 'Covenant'];
const wordName = (i) => `The ${ADJ[i % ADJ.length]} ${NOUN[Math.floor(i / ADJ.length) % NOUN.length]}`;
const COUP_EVERY = Number(process.env.COUP_EVERY || 6);
function storeOf(rec) { let state = { settlement: clone(rec), phase: 'draft', savedSettlements: [], activeSaveId: null }; return { get: () => state, set: (fn) => { state = produce(state, fn); } }; }
async function renameEvery(rec) { const st = storeOf(rec); const n = (rec.powerStructure?.factions || []).length; for (let i = 0; i < n; i++) { const r = resolveFactionForRename(st.get().settlement, i); if (!r) continue; await renameFactionImpl(st.get, st.set, i, wordName(i)); } return st.get().settlement; }
async function renameSeat(rec, to) { const st = storeOf(rec); const g = governingFactionOf(rec); const i = (rec.powerStructure?.factions || []).indexOf(g); await renameFactionImpl(st.get, st.set, i, to); return st.get().settlement; }
function coup(rec) { const g = governingFactionOf(rec); const rival = (rec.powerStructure?.factions || []).filter((f) => f && f !== g && f.isGoverning !== true && !f.hidden).sort((a, b) => Number(b.power) - Number(a.power))[0]; if (!g || !rival) return null; const handed = clone(rec); const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) }); return co.error ? null : { rec: co.settlement, from: nameOf(g), to: nameOf(governingFactionOf(co.settlement)) }; }
const linesOf = (rec) => { const out = []; for (const q of voicePlanOf(rec, { audience: 'owner' }).quotes.values()) { out.push(`“${q.text}”`, q.speaker.role ? `${q.speaker.name}, ${q.speaker.role}` : q.speaker.name); if (q.liar) out.push(`DM In truth, ${q.liar.inTruth}.`); } return out; };
export async function run(plan, out) {
  await loadGenerationLawPayloads(); let k = 0;
  for (const row of plan) { const line = { seed: row.seed };
    try { const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      line.born = linesOf(stamp(born)); line.renamed = linesOf(stamp(await renameEvery(born)));
      if (k++ % COUP_EVERY === 0) { const c = coup(born); if (c && c.to !== c.from) { const r2 = await renameSeat(await renameSeat(c.rec, 'The Quiet Lantern'), 'The Grey Lantern'); line.coup = linesOf(stamp(c.rec)); line.coupRenamed = linesOf(stamp(r2)); } }
    } catch (e) { line.error = String(e?.stack || e).slice(0, 800); }
    appendFileSync(out, `${JSON.stringify(line)}\n`); }
}
