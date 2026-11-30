// READER 124b: where a born name stands on the public road after every power is renamed (paths of the served JSON), and on the line.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Willow', 'Copper', 'Juniper', 'Heron'];
const NEWNAME = (i) => `The ${ADJ[i % ADJ.length]} Compact`;
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
function paths(v, needle, p = '$', out = []) { if (typeof v === 'string') { if (v.includes(needle)) out.push([p, v.slice(0, 160)]); } else if (Array.isArray(v)) v.forEach((x, i) => paths(x, needle, `${p}[${i}]`, out)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k.includes(needle)) out.push([`${p}.<key>${k}`, '']); paths(x, needle, `${p}.${k}`, out); } return out; }
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
    const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
    store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
    for (let i = 0; i < olds.length; i += 1) await store.getState().renameFaction(i, NEWNAME(i));
    const raw = clone(store.getState().settlement); const rec = withPublicProse(clone(raw), composePublicProse(raw));
    const pub = projectShareVeil(toPublicSafe(clone(rec), { full: false, memberOverrides: null }), null);
    const hidden = (born.powerStructure?.factions || []).filter((f) => f?.hidden).map(nameOf);
    const found = {}; for (const o of olds) { const p = paths(pub, o); if (p.length) found[o] = p.slice(0, 8); }
    const ownerFound = {}; for (const o of olds) { const p = paths(rec, o); if (p.length) ownerFound[o] = p.slice(0, 6); }
    appendFileSync(out, JSON.stringify({ seed: row.seed, olds, hidden, found, ownerFound }) + '\n');
  }
}
