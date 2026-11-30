// READER 124b: THE STALE-NAME CENSUS. Every power renamed through the store; every string leaf of the renamed record (and of its public
// projection) that still holds a power's BORN name as a whole word, by path pattern; a leaf whose born-name hit lies inside a house's
// own name (institutions[].name), or a pick of the mention words, is set apart.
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
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Willow', 'Copper', 'Juniper', 'Heron', 'Marrow', 'Linden', 'Tallow', 'Thistle', 'Bracken', 'Hazel'];
const NEWNAME = (i) => `The ${ADJ[i % ADJ.length]}${i >= ADJ.length ? ' Second' : ''} Compact`;
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function leaves(v, p, out) { if (typeof v === 'string') out.push([p, v]); else if (Array.isArray(v)) v.forEach((x) => leaves(x, `${p}[]`, out)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, `${p}.${k}`, out); return out; }
function stale(rec, olds, houses) {
  const res = {};
  const res2 = olds.map((o) => (o ? new RegExp(`(^|[^\\p{L}\\p{N}])${esc(o)}($|[^\\p{L}\\p{N}])`, 'u') : null));
  for (const [p, s] of leaves(rec, '$', [])) {
    olds.forEach((o, i) => {
      if (!res2[i] || !res2[i].test(s)) return;
      const inHouse = houses.some((h) => h !== o && h.includes(o) && s.includes(h)) || (houses.includes(o) && /institution|\.name$|house/i.test(p));
      const key = `${inHouse ? 'HOUSE ' : ''}${p}`;
      (res[key] ||= []).push(s.slice(0, 100));
    });
  }
  return res;
}
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
      const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
      store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
      for (let i = 0; i < olds.length; i += 1) await store.getState().renameFaction(i, NEWNAME(i));
      const ren = clone(store.getState().settlement);
      const houses = (ren.institutions || []).map((x) => x?.name).filter(Boolean);
      const pub = projectShareVeil(toPublicSafe(clone(ren), { full: false, memberOverrides: null }), null);
      const so = stale(ren, olds, houses); const sp = stale(pub, olds, houses);
      line = { seed: row.seed, size: row.size, owner: Object.fromEntries(Object.entries(so).map(([k, v]) => [k, [v.length, v[0]]])), pub: Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, [v.length, v[0]]])) };
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 800) }; }
    appendFileSync(out, JSON.stringify(line) + '\n');
  }
}
