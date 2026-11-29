// READER 124b probe: a demoting coup on the born town and on the same town with every power renamed (the store's action).
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { rulerKindOf } from 'TREE/src/domain/facts/rulerKind.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo'];
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
const rows = (s) => ({ governingName: s.powerStructure?.governingName, government: s.powerStructure?.government, ruler: rulerKindOf(s),
  factions: (s.powerStructure?.factions || []).map((f) => ({ name: nameOf(f), gov: f.isGoverning === true, cat: f.category, power: f.power, mods: f.modifiers, kind: f.kind ? Object.keys(f.kind).join(',') : null })) });
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
    store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
    const n = (born.powerStructure?.factions || []).length;
    for (let i = 0; i < n; i += 1) await store.getState().renameFaction(i, `The ${ADJ[i]} Compact`);
    const ren = clone(store.getState().settlement);
    const pick = (rec) => { const g = governingFactionOf(rec); return (rec.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0]; };
    const cb = transferRulingPower(clone(born), nameOf(pick(born)), { cause: 'coup', demoteIncumbent: true });
    const cr = transferRulingPower(clone(ren), nameOf(pick(ren)), { cause: 'coup', demoteIncumbent: true });
    appendFileSync(out, JSON.stringify({ seed: row.seed, born: rows(born), renamed: rows(ren), coupBorn: cb.error ? { error: cb.error } : rows(cb.settlement), coupRenamed: cr.error ? { error: cr.error } : rows(cr.settlement), cbFrom: cb.from ?? null, cbTo: cb.to ?? null, crTo: cr.to ?? null }) + '\n');
  }
}
