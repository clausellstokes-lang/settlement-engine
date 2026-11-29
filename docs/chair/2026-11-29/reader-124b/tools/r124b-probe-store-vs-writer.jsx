// READER 124b probe: the store's action against the writer alone, on one town: the two renamed records, deep-diffed.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement } from 'TREE/src/domain/factionRename.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stubSlice = () => ({
  auth: { user: null, tier: 'free', loading: false },
  config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true,
  isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
function deepDiff(a, b, path = '', out = []) {
  if (out.length > 60) return out;
  if (JSON.stringify(a) === JSON.stringify(b)) return out;
  if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) deepDiff(a[k], b[k], `${path}.${k}`, out);
  } else out.push(`${path}: ${JSON.stringify(a)?.slice(0, 160)} => ${JSON.stringify(b)?.slice(0, 160)}`);
  return out;
}
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
    const w = clone(born);
    olds.forEach((o, i) => applyFactionRenameToSettlement(w, o, `The Ashen Compact of P${i}`, { storeKind: true }));
    const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
    store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
    const res = [];
    for (let i = 0; i < olds.length; i += 1) res.push(await store.getState().renameFaction(i, `The Ashen Compact of P${i}`));
    const st = clone(store.getState().settlement);
    appendFileSync(out, JSON.stringify({ seed: row.seed, olds, res: res.map((r) => ({ changed: r?.changed, touched: r?.touched })), storeVsWriter: deepDiff(w, st), bornVsStoreTop: deepDiff(born, st).filter((l) => !/\.factions\.\d+\.kind/.test(l)).slice(0, 40) }) + '\n');
  }
}
