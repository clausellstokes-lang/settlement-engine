// READER 124b: the record renamed by the real slice's renameFaction against renameFactionImpl over a hand-rolled immer store.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { produce } from 'immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { renameFactionImpl } from 'TREE/src/store/settlementRenameHelpers.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const clone = (v) => JSON.parse(JSON.stringify(v));
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo'];
const NEWNAME = (i) => `The ${ADJ[i % ADJ.length]} Compact`;
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const n = (born.powerStructure?.factions || []).length;
    const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
    store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
    for (let i = 0; i < n; i += 1) await store.getState().renameFaction(i, NEWNAME(i));
    const a = clone(store.getState().settlement);
    let state = { settlement: clone(born), phase: 'draft', savedSettlements: [], activeSaveId: null };
    const get = () => state; const set = (fn) => { state = produce(state, fn); };
    for (let i = 0; i < n; i += 1) await renameFactionImpl(get, set, i, NEWNAME(i));
    const b = clone(state.settlement);
    const diff = []; const walk = (x, y, p) => { if (JSON.stringify(x) === JSON.stringify(y)) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], `${p}.${k}`); } else diff.push([p, JSON.stringify(x)?.slice(0, 120), JSON.stringify(y)?.slice(0, 120)]); };
    walk(a, b, '$');
    appendFileSync(out, JSON.stringify({ seed: row.seed, same: sha(a) === sha(b), diff: diff.slice(0, 20), institutions: (a.institutions || []).map((x) => x.name).filter((x) => /oligarchy|Compact/.test(x)) }) + '\n');
  }
}
