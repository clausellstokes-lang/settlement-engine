// READER 124b, second read: after the world pulse's coup on a town whose every power the DM renamed (the store's own action),
// which rows hold which kind keys, governing or not; and what the served record (toPublicSafe default -> projectShareVeil) and the
// DM-full share carry on each row. Also a demoting coup (demoteIncumbent: true), as the density ascension and the pulse can ask.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Willow', 'Copper', 'Juniper', 'Heron', 'Marrow', 'Linden', 'Tallow', 'Thistle', 'Bracken', 'Hazel', 'Lichen', 'Garnet', 'Quartz', 'Wicker', 'Fennel', 'Mallow', 'Tansy', 'Yarrow', 'Sorrel', 'Kestrel', 'Plover', 'Marten', 'Osprey', 'Bittern', 'Curlew', 'Dunlin', 'Gannet', 'Merlin', 'Ptarmigan', 'Shrike'];
const NEWNAME = (i) => `The ${ADJ[i % ADJ.length]}${i >= ADJ.length ? ' Second' : ''} Compact`;
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
async function renameAll(born) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  const n = (born.powerStructure?.factions || []).length;
  for (let i = 0; i < n; i += 1) await store.getState().renameFaction(i, NEWNAME(i));
  return clone(store.getState().settlement);
}
function coup(rec, demote) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!rival) return null;
  const handed = clone(rec);
  const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed), ...(demote ? { demoteIncumbent: true } : {}) });
  return co.error ? { error: String(co.error) } : co.settlement;
}
const rows = (rec) => (rec?.powerStructure?.factions || []).map((f) => ({ n: nameOf(f), gov: f?.isGoverning === true, keys: f && f.kind && typeof f.kind === 'object' ? Object.keys(f.kind).sort() : null, form: f?.kind?.form ? JSON.stringify(f.kind.form) : null, deposed: (f?.modifiers || []).includes('deposed') }));
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const ren = await renameAll(born);
      line = { seed: row.seed, size: row.size };
      for (const [tag, demote] of [['pulse', false], ['demote', true]]) {
        const c = coup(ren, demote);
        if (!c || c.error) { line[tag] = c ? { error: c.error } : null; continue; }
        const pub = projectShareVeil(toPublicSafe(c, { full: false, memberOverrides: null }), null);
        const full = toPublicSafe(c, { full: true, memberOverrides: null });
        const nonGovForm = rows(c).filter((r) => !r.gov && r.form);
        const pubNonGovForm = rows(pub).filter((r) => !r.gov && r.form);
        const fullNonGovForm = rows(full).filter((r) => !r.gov && r.form);
        line[tag] = { kept: nameOf(governingFactionOf(c)) === nameOf(governingFactionOf(ren)), nRows: rows(c).length, nonGovForm, pubNonGovForm: pubNonGovForm.map((r) => r.n), fullNonGovForm: fullNonGovForm.map((r) => r.n), govKeys: rows(c).find((r) => r.gov)?.keys ?? null, deposedKeys: rows(c).filter((r) => r.deposed).map((r) => r.keys) };
      }
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 800) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
