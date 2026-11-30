// READER 124b, second read: THE COUP ARM (the chair's condition of 20:39 UTC on 2026-11-29). On each birth with a rival:
//   C1   = the world pulse's coup on the born town (the strongest non-governing power by `power`);
//   C1RR = C1, every power renamed through the store (names A), then every power renamed again (names B);
// pages (owner and shared) of C1 vs C1RR, names mapped (C1's name and B's to one token per power; A must be gone);
// then a SECOND coup on each (the strongest rival again): kept or re-formed, the label, and the seat's stored kind.
import { ownerPage, sharePage } from './rename-harness.jsx';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const AA = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Willow', 'Copper', 'Juniper', 'Heron', 'Marrow', 'Linden', 'Tallow', 'Thistle', 'Bracken', 'Hazel'];
const BB = ['Lichen', 'Garnet', 'Quartz', 'Wicker', 'Fennel', 'Mallow', 'Tansy', 'Yarrow', 'Sorrel', 'Kestrel', 'Plover', 'Marten', 'Osprey', 'Bittern', 'Curlew', 'Dunlin', 'Gannet', 'Merlin', 'Ptarmigan', 'Shrike'];
// ORDER-FLIPPING names (the chair's 05:23 UTC: names chosen to flip the alphabetical order): rank the current names by code point
// (the order a `<` tie-break reads); the power with the FIRST current name gets the LAST new name.
const FLIP_A = ['Alder', 'Birch', 'Cedar', 'Damson', 'Elm', 'Fir', 'Gorse', 'Hawthorn', 'Ivy', 'Juniper', 'Larch', 'Maple', 'Nettle', 'Oak', 'Pine', 'Quince', 'Rowan', 'Spruce', 'Teasel', 'Yew'];
const FLIP_B = ['Amber', 'Bronze', 'Copper', 'Dun', 'Ebony', 'Flint', 'Garnet', 'Hazel', 'Iron', 'Jet', 'Khaki', 'Lead', 'Mica', 'Nickel', 'Onyx', 'Pearl', 'Quartz', 'Rust', 'Slate', 'Tin'];
const flipNames = (names, WORDS, noun) => { const order = names.map((n, i) => [String(n ?? ''), i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])); const out = new Array(names.length); order.forEach(([, i], r) => { const w = WORDS[(names.length - 1 - r) % WORDS.length]; out[i] = `The ${w}${names.length - 1 - r >= WORDS.length ? ' Second' : ''} ${noun}`; }); return out; };
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
async function renameAll(rec, nameFor) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  const n = (rec.powerStructure?.factions || []).length; let changed = 0;
  for (let i = 0; i < n; i += 1) { const r = await store.getState().renameFaction(i, nameFor(i)); if (r?.changed) changed += 1; }
  return { rec: clone(store.getState().settlement), changed };
}
function coup(rec) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!rival) return null;
  const handed = clone(rec);
  const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
  if (co.error) return { error: String(co.error) };
  const ng = governingFactionOf(co.settlement);
  return { rec: co.settlement, kept: nameOf(ng) === nameOf(g), seatIndex: (co.settlement.powerStructure?.factions || []).indexOf(ng), label: co.settlement.powerStructure?.government ?? null, seatKind: ng && 'kind' in ng ? Object.keys(ng.kind).sort() : null, winnerIndex: (rec.powerStructure?.factions || []).indexOf(rival) };
}
function diffViews(a, b) { const d = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = new Set(a[k] || []); const B = new Set(b[k] || []); const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l)); if (gone.length || came.length) d[k] = { gone, came }; } return d; }
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line; const t0 = Date.now();
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      line = { seed: row.seed, size: row.size };
      const c1 = coup(born);
      if (!c1 || c1.error) { line.none = c1 ? c1.error : 'no rival'; }
      else {
        line.c1 = { kept: c1.kept, label: c1.label, seatKind: c1.seatKind };
        const olds = (c1.rec.powerStructure?.factions || []).map((f) => nameOf(f));
        const NA = flipNames(olds, FLIP_A, 'Compact'); const A = await renameAll(c1.rec, (i) => NA[i]); const NB = flipNames(olds, FLIP_B, 'Accord'); const RR = await renameAll(A.rec, (i) => NB[i]);
        line.olds = olds; line.news = NB; line.namesA = NA; line.changed = [A.changed, RR.changed];
        line.seatKindRR = (() => { const g = governingFactionOf(RR.rec); return g && 'kind' in g ? Object.keys(g.kind).sort() : null; })();
        const P1o = await ownerPage(stamp(c1.rec)); const P1s = await sharePage(stamp(c1.rec));
        const P2o = await ownerPage(stamp(RR.rec)); const P2s = await sharePage(stamp(RR.rec));
        line.owner = diffViews(P1o.views, P2o.views); line.share = diffViews(P1s.views, P2s.views);
        const ARR = JSON.stringify(RR.rec); line.namesAleft = line.namesA.filter((n) => ARR.includes(n));
        const c2 = coup(c1.rec); const c2r = coup(RR.rec);
        if (c2 && c2r && !c2.error && !c2r.error) line.c2 = { born: { kept: c2.kept, label: c2.label, seatIndex: c2.seatIndex, winner: c2.winnerIndex }, renamed: { kept: c2r.kept, label: c2r.label, seatIndex: c2r.seatIndex, winner: c2r.winnerIndex } };
      }
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1500) }; }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
    console.log(row.seed, line.ms);
  }
}
