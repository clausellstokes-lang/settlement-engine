// READER 124b 2: THE UNSEATED HOUSE, every birth (no pages). Every power renamed through the store; then each road by which the seat
// passes: the world pulse's coup; a coup with demoteIncumbent: true; and each lawful passage (succession, election, appointment) and
// a conquest under density law 2 (config._densityLawVersion = 2, where the lawful passages demote). After each: every row that does
// NOT govern and still holds a key of GOVERNING_VERDICTS (ruler, body, office, form), on the owner's record, the public road
// (toPublicSafe default -> projectShareVeil) and the DM-full share. The list is read from the tree's own facts/powerKind.js.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import * as PK from 'TREE/src/domain/facts/powerKind.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { appendFileSync } from 'node:fs';
const GV = PK.GOVERNING_VERDICTS ? [...PK.GOVERNING_VERDICTS] : ['ruler', 'body', 'office', 'form'];
const clone = (v) => JSON.parse(JSON.stringify(v));
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
async function renameAll(born) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  const n = (born.powerStructure?.factions || []).length;
  for (let i = 0; i < n; i += 1) await store.getState().renameFaction(i, `The ${'Alder Birch Cedar Damson Elm Fir Gorse Hawthorn Ivy Juniper Larch Maple Nettle Oak Pine Quince Rowan Spruce Teasel Yew'.split(' ')[i % 20]}${i >= 20 ? ' Second' : ''} Compact`);
  return clone(store.getState().settlement);
}
function pass(rec, cause, extra) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!rival) return null;
  const handed = clone(rec);
  if (extra?.v2) handed.config = { ...(handed.config || {}), _densityLawVersion: 2 };
  const co = transferRulingPower(handed, nameOf(rival), { cause, tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed), ...(extra?.demote ? { demoteIncumbent: true } : {}) });
  return co.error ? { error: String(co.error) } : co.settlement;
}
const held = (rec) => (rec?.powerStructure?.factions || []).map((f, i) => (f?.isGoverning === true || !f?.kind || typeof f.kind !== 'object' ? null : [i, GV.filter((k) => k in f.kind)])).filter((x) => x && x[1].length);
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const ren = await renameAll(born);
      line = { seed: row.seed, size: row.size, gv: GV, kindsBefore: (ren.powerStructure?.factions || []).filter((f) => f?.kind).length, nonGovBefore: held(ren) };
      for (const [tag, cause, extra] of [['pulse', 'coup', null], ['demote', 'coup', { demote: true }], ['succession2', 'succession', { v2: true }], ['election2', 'election', { v2: true }], ['appointment2', 'appointment', { v2: true }], ['conquest2', 'conquest', { v2: true }]]) {
        const c = pass(ren, cause, extra);
        if (!c || c.error) { line[tag] = c ? { error: c.error } : null; continue; }
        const rowsN = (c.powerStructure?.factions || []).length; const before = (ren.powerStructure?.factions || []).length;
        const dep = (c.powerStructure?.factions || []).filter((f) => (f?.modifiers || []).some((m) => /deposed|fell_from_power/.test(String(m))));
        line[tag] = { kept: nameOf(governingFactionOf(c)) === nameOf(governingFactionOf(ren)), appended: rowsN - before, deposed: dep.length, deposedKeys: dep.map((f) => (f.kind ? Object.keys(f.kind).sort().join(',') : null)),
          owner: held(c), pub: held(projectShareVeil(toPublicSafe(c, { full: false, memberOverrides: null }), null)), full: held(toPublicSafe(c, { full: true, memberOverrides: null })) };
      }
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 800) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
