// READER 124b dump harness: every power renamed by the store's own action, the record stamped as the save path stamps it,
// written whole (one JSON line per birth) for the SQL sanitizer's run in pglite; with the client's toPublicSafe default kinds.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Willow', 'Copper', 'Juniper', 'Heron', 'Marrow', 'Linden', 'Tallow', 'Thistle', 'Bracken', 'Hazel', 'Lichen', 'Garnet', 'Quartz', 'Wicker', 'Fennel', 'Mallow', 'Tansy', 'Yarrow', 'Sorrel', 'Kestrel', 'Plover', 'Marten', 'Osprey', 'Bittern', 'Curlew', 'Dunlin', 'Gannet', 'Merlin', 'Ptarmigan', 'Shrike'];
const NEWNAME = (i) => `The ${ADJ[i % ADJ.length]}${i >= ADJ.length ? ' Second' : ''} Compact`;
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
    store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
    const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
    for (let i = 0; i < olds.length; i += 1) await store.getState().renameFaction(i, NEWNAME(i));
    const rec = withPublicProse(clone(store.getState().settlement), composePublicProse(store.getState().settlement));
    const client = (toPublicSafe(clone(rec), { full: false, memberOverrides: null }).powerStructure?.factions || []).map((f) => (f && 'kind' in f ? f.kind : null));
    appendFileSync(out, JSON.stringify({ seed: row.seed, olds, client, rec }) + '\n');
  }
}
