// READER 124b: kind.sovereign and kind.claimant, the other direction: every power renamed TO a name holding a sovereign word and the
// claimant word ("The Royal <Adj> Claimant Compact"), the seat planted vacant on both sides. The born answers must stand: the new
// name is read nowhere. Also renamed to plain names, for the born claimant/sovereign towns.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf } from 'TREE/src/domain/rulingPower.js';
import { sovereignOf } from 'TREE/src/domain/facts/sovereign.js';
import { rulingChainOf } from 'TREE/src/domain/dossier/powerStrata.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const served = (s) => projectShareVeil(toPublicSafe(s, { full: false, memberOverrides: null }), null);
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Willow', 'Copper', 'Juniper', 'Heron'];
const LOUD = (i) => `The Royal ${ADJ[i % ADJ.length]} Claimant Compact`;
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
const vacantOf = (s) => { const t = clone(s); const g = governingFactionOf(t); if (g) g.modifiers = [...(g.modifiers || []), 'vacant']; return t; };
const claim = (s) => (rulingChainOf(vacantOf(s))?.absence?.claimants || []).length;
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const n = (born.powerStructure?.factions || []).length;
    const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
    store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
    for (let i = 0; i < n; i += 1) await store.getState().renameFaction(i, LOUD(i));
    const ren = clone(store.getState().settlement);
    appendFileSync(out, JSON.stringify({ seed: row.seed, sov: [sovereignOf(born) ?? null, sovereignOf(ren) ?? null, sovereignOf(served(born)) ?? null, sovereignOf(served(ren)) ?? null], claim: [claim(born), claim(ren), claim(served(born)), claim(served(ren))] }) + '\n');
  }
}
