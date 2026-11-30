// KEY ORDER (RENAME-BUILD 4, point 124b, step 4): 71c9d87b2 re-ordered a stored governing kind's keys (ruler, body, office, form
// first). On each birth, EVERY power renamed through the store (as R4); then the SAME renamed record with each power's kind
// re-keyed (a) in the order the writer emitted BEFORE 71c9d87b2 (ruler, body, families, dmFace, dm/archetype, office, form, rest)
// and (b) in reverse order. Each variant is stamped, its owner page and shared page rendered (every tab walked), and its
// records serialised: the stamped owner record, the public road (toPublicSafe, not full) through the share veil, and the DM-full
// share (toPublicSafe full). Compared with the tip's own order: page lines (exact), and each record as JSON with every object's
// keys sorted (values); the raw JSON is also compared after sorting only the kind objects' keys (so order moved nowhere else).
import { ownerPage, sharePage } from './rename-harness.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { resolveFactionForRename } from 'TREE/src/domain/factionRename.js';
import { renameFactionImpl } from 'TREE/src/store/settlementRenameHelpers.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { produce } from 'immer';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Hazel', 'Tawny', 'Slate', 'Amber', 'Briar', 'Cinder', 'Dusk', 'Fallow', 'Gilt', 'Heron'];
const NOUN = ['Compact', 'Accord', 'Concord', 'Covenant'];
const wordName = (i) => `The ${ADJ[i % ADJ.length]} ${NOUN[Math.floor(i / ADJ.length) % NOUN.length]}`;
function storeOf(rec) { let state = { settlement: clone(rec), phase: 'draft', savedSettlements: [], activeSaveId: null }; return { get: () => state, set: (fn) => { state = produce(state, fn); } }; }
async function renameEvery(rec) {
  const st = storeOf(rec); const n = (rec.powerStructure?.factions || []).length;
  for (let i = 0; i < n; i++) { const r = resolveFactionForRename(st.get().settlement, i); if (!r) continue; await renameFactionImpl(st.get, st.set, i, wordName(i)); }
  return st.get().settlement;
}
const OLD = ['ruler', 'body', 'families', 'dmFace', 'dmArchetype', 'archetype', 'office', 'form'];
const reorder = (k, how) => { const ks = Object.keys(k); const order = how === 'old' ? [...OLD.filter((x) => ks.includes(x)), ...ks.filter((x) => !OLD.includes(x))] : [...ks].reverse(); return Object.fromEntries(order.map((x) => [x, k[x]])); };
const rekey = (rec, how) => { const c = clone(rec); for (const f of c.powerStructure?.factions || []) if (f && f.kind && typeof f.kind === 'object') f.kind = reorder(f.kind, how); return c; };
const sortAll = (v) => (Array.isArray(v) ? v.map(sortAll) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortAll(v[k])])) : v);
const sortKinds = (v) => { if (Array.isArray(v)) return v.map(sortKinds); if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'kind' && x && typeof x === 'object' && !Array.isArray(x) ? sortAll(x) : sortKinds(x)])); return v; };
const records = (t) => ({ owner: t, public: projectShareVeil(toPublicSafe(t, { full: false, memberOverrides: null }), null), full: toPublicSafe(t, { full: true, memberOverrides: null }) });
function diffViews(a, b) { let n = 0; const ex = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = a[k] || []; const B = b[k] || []; if (JSON.stringify(A) !== JSON.stringify(B)) { n++; ex.push(k); } } return { views: n, ex: ex.slice(0, 5) }; }
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const t0 = Date.now(); const line = { seed: row.seed, size: row.size };
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const R = await renameEvery(born);
      const tipOrder = (R.powerStructure?.factions || []).map((f) => (f?.kind ? Object.keys(f.kind).join(',') : null));
      line.governingOrder = tipOrder.find((o) => o && o.startsWith('ruler')) || null;
      const T = stamp(R); const TO = await ownerPage(T); const TS = await sharePage(T); const TR = records(T);
      for (const how of ['old', 'rev']) {
        const V = stamp(rekey(R, how)); const VO = await ownerPage(V); const VS = await sharePage(V); const VR = records(V);
        const rec = {}; for (const r of ['owner', 'public', 'full']) rec[r] = { values: JSON.stringify(sortAll(TR[r])) === JSON.stringify(sortAll(VR[r])), rawLessKindOrder: JSON.stringify(sortKinds(TR[r])) === JSON.stringify(sortKinds(VR[r])), raw: JSON.stringify(TR[r]) === JSON.stringify(VR[r]) };
        line[how] = { order: (rekey(R, how).powerStructure?.factions || []).map((f) => (f?.kind ? Object.keys(f.kind).join(',') : null)).find((o) => o && o.includes('ruler')) || null, owner: diffViews(TO.views, VO.views), share: diffViews(TS.views, VS.views), rec };
      }
    } catch (e) { line.error = String(e?.stack || e).slice(0, 1500); }
    line.ms = Date.now() - t0; appendFileSync(out, `${JSON.stringify(line)}\n`); console.log(row.seed, line.ms);
  }
}
