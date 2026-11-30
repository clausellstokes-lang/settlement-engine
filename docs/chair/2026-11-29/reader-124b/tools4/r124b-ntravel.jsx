// READER 124b 2: under a NESTED mutant (N_faith, N_pairs: a stray key one level below kind.form's eight), which stray keys the
// owner's record, the public road (toPublicSafe default -> projectShareVeil) and the DM-full share hold on the governing row.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
const FAITH = ['law', 'mandate', 'rule'];
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
    store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
    const n = (born.powerStructure?.factions || []).length;
    for (let i = 0; i < n; i += 1) await store.getState().renameFaction(i, `The Ashen Compact Number ${'ABCDEFGHIJKLMNOP'[i]}`);
    const ren = clone(store.getState().settlement);
    const stray = (rec) => (rec.powerStructure?.factions || []).flatMap((f) => { const fm = f?.kind?.form; if (!fm) return []; return [...Object.keys(fm.faith || {}).filter((k) => !FAITH.includes(k)).map((k) => `form.faith.${k}=${JSON.stringify(fm.faith[k])}`), ...('occupied' in (fm.pairs || {}) ? [`form.pairs.occupied=${JSON.stringify(fm.pairs.occupied)}`] : [])]; });
    appendFileSync(out, JSON.stringify({ seed: row.seed, owner: stray(ren), pub: stray(projectShareVeil(toPublicSafe(ren, { full: false, memberOverrides: null }), null)), full: stray(toPublicSafe(ren, { full: true, memberOverrides: null })) }) + '\n');
  }
}
