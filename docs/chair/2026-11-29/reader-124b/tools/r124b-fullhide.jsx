// READER 124b probe: a DM (full) share of a town whose renamed stress power the DM HID (the curate eye card:faction:<id>),
// against the public share with the same hide. What each serves of that power.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil, CARD_KINDS } from 'TREE/src/domain/display/galleryVeil.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Willow', 'Copper', 'Juniper', 'Heron'];
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
    store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
    const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
    for (let i = 0; i < olds.length; i += 1) await store.getState().renameFaction(i, `The ${ADJ[i]} Compact`);
    const rec = clone(store.getState().settlement);
    const idx = olds.findIndex((o) => o === row.target);
    const target = rec.powerStructure.factions[idx];
    const id = CARD_KINDS.faction.idOf(target);
    const veil = writeShareVeil(null, [{ address: `card:faction:${id}`, hidden: true }]);
    const fullHidden = projectShareVeil(toPublicSafe(clone(rec), { full: true, memberOverrides: veil }), veil);
    const pubHidden = projectShareVeil(toPublicSafe(clone(rec), { full: false, memberOverrides: veil }), veil);
    const row2 = (s) => (s.powerStructure?.factions || []).find((f) => nameOf(f) === nameOf(target)) || null;
    appendFileSync(out, JSON.stringify({ seed: row.seed, born: row.target, renamed: nameOf(target), ownerKind: target.kind,
      full: row2(fullHidden) ? { kind: row2(fullHidden).kind ?? null, hidden: row2(fullHidden).hidden ?? null, desc: row2(fullHidden).desc ?? null } : null,
      pub: row2(pubHidden) ? { kind: row2(pubHidden).kind ?? null, hidden: row2(pubHidden).hidden ?? null } : null,
      fullHoldsBorn: JSON.stringify(fullHidden).includes(row.target), pubHoldsBorn: JSON.stringify(pubHidden).includes(row.target) }) + '\n');
  }
}
