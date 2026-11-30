// READER 124b: under a mutant, which keys the owner's record, the public road and the DM-full share hold on each power's kind
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
    store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
    const n = (born.powerStructure?.factions || []).length;
    for (let i = 0; i < n; i += 1) await store.getState().renameFaction(i, `The Ashen Compact Number ${'ABCDEFGHIJ'[i]}`);
    const ren = clone(store.getState().settlement);
    const keys = (rec) => (rec.powerStructure?.factions || []).map((f) => (f?.kind ? [...Object.keys(f.kind).filter((k) => k === 'occupiedBy'), ...(f.kind.form && 'occupied' in f.kind.form ? ['form.occupied'] : [])] : null));
    appendFileSync(out, JSON.stringify({ seed: row.seed, owner: keys(ren), pub: keys(projectShareVeil(toPublicSafe(ren, { full: false, memberOverrides: null }), null)), full: keys(toPublicSafe(ren, { full: true, memberOverrides: null })) }) + '\n');
  }
}
