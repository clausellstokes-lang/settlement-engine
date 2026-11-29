// READER 124b (b): for each town whose SERVED kind holds a value given by one born name (or two), does the SHARED page print it?
// Every power renamed by the store's own action (digit-free names); the shared page rendered as served, then with that ONE key
// dropped from that ONE power's kind (its reader falls to the new name). No line moves => the served value names the born power
// and the page does not state it.
import { sharePage } from './rename-harness.jsx';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Willow', 'Copper', 'Juniper', 'Heron', 'Marrow', 'Linden', 'Tallow', 'Thistle', 'Bracken', 'Hazel', 'Lichen', 'Garnet', 'Quartz', 'Wicker', 'Fennel', 'Mallow', 'Tansy', 'Yarrow', 'Sorrel', 'Kestrel', 'Plover', 'Marten', 'Osprey', 'Bittern', 'Curlew', 'Dunlin', 'Gannet', 'Merlin', 'Ptarmigan', 'Shrike'];
const NEWNAME = (i) => `The ${ADJ[i % ADJ.length]}${i >= ADJ.length ? ' Second' : ''} Compact`;
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
function diffViews(a, b) { const d = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = new Set(a[k] || []); const B = new Set(b[k] || []); const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l)); if (gone.length || came.length) d[k] = { gone: gone.slice(0, 4), came: came.slice(0, 4), n: gone.length + came.length }; } return d; }
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const line = { seed: row.seed, size: row.size, targets: row.targets }; const t0 = Date.now();
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
      store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
      const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
      for (let i = 0; i < olds.length; i += 1) await store.getState().renameFaction(i, NEWNAME(i));
      const rec = clone(store.getState().settlement);
      const S = (await sharePage(stamp(rec))).views;
      line.drops = [];
      const seen = new Set();
      for (const t of row.targets) {
        const k = `${t.i}:${t.key}`; if (seen.has(k)) continue; seen.add(k);
        const r = clone(rec); const f = r.powerStructure.factions[t.i];
        if (!f?.kind || !(t.key in f.kind)) { line.drops.push({ ...t, missing: true }); continue; }
        delete f.kind[t.key];
        const d = diffViews(S, (await sharePage(stamp(r))).views);
        line.drops.push({ ...t, moved: Object.values(d).reduce((a, x) => a + x.n, 0), views: Object.keys(d), diff: d });
      }
    } catch (e) { line.error = String(e?.stack || e).slice(0, 600); }
    line.ms = Date.now() - t0;
    appendFileSync(out, JSON.stringify(line) + '\n');
    console.log(row.seed, line.ms);
  }
}
