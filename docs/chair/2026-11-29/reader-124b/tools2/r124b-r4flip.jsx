// READER 124b, second read (TIP? 124b b0df67792): R4 on every birth. Per plan row: the born town's owner page and shared page;
// EVERY power renamed, one at a time, through THE STORE's OWN ACTION `renameFaction(index, name)` (createSettlementSlice under
// zustand + immer), roster order, to digit-free word names; the renamed town's owner page and shared page. No coup pages here
// (the coup arm is its own run). The analyser maps every power's old and new name to one token per power.
import { ownerPage, sharePage } from './rename-harness.jsx';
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
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const served = (t) => projectShareVeil(toPublicSafe(t, { full: false, memberOverrides: null }), null);
const ADJ = ["Ashen", "Cobalt", "Umber", "Vellum", "Saffron", "Pewter", "Russet", "Sable", "Ochre", "Indigo", "Willow", "Copper", "Juniper", "Heron", "Marrow", "Linden", "Tallow", "Thistle", "Bracken", "Hazel", "Lichen", "Garnet", "Quartz", "Wicker", "Fennel", "Mallow", "Tansy", "Yarrow", "Sorrel", "Kestrel", "Plover", "Marten", "Osprey", "Bittern", "Curlew", "Dunlin", "Gannet", "Merlin", "Ptarmigan", "Shrike"];
const FLIP = ['Alder', 'Birch', 'Cedar', 'Damson', 'Elm', 'Fir', 'Gorse', 'Hawthorn', 'Ivy', 'Juniper', 'Larch', 'Maple', 'Nettle', 'Oak', 'Pine', 'Quince', 'Rowan', 'Spruce', 'Teasel', 'Yew'];
const flipNames = (names) => { const order = names.map((n, i) => [String(n ?? ''), i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])); const out = new Array(names.length); order.forEach(([, i], r) => { const k = names.length - 1 - r; out[i] = `The ${FLIP[k % FLIP.length]}${k >= FLIP.length ? ' Second' : ''} Compact`; }); return out; };
const stubSlice = () => ({
  auth: { user: null, tier: 'free', loading: false },
  config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true,
  isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
function storeWith(rec) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  return store;
}
async function renameAll(born) {
  const store = storeWith(born);
  const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
  const NN = flipNames(olds);
  const results = [];
  for (let i = 0; i < olds.length; i += 1) {
    const r = await store.getState().renameFaction(i, NN[i]);
    results.push({ i, changed: !!r?.changed });
  }
  return { rec: clone(store.getState().settlement), olds, results };
}
function diffViews(a, b) { const d = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = new Set(a[k] || []); const B = new Set(b[k] || []); const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l)); if (gone.length || came.length) d[k] = { gone, came }; } return d; }
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line; const t0 = Date.now();
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      line = { seed: row.seed, size: row.size, bornSha: sha(born) };
      const B = await ownerPage(stamp(born)); const SB = await sharePage(stamp(born));
      const R = await renameAll(born);
      line.olds = R.olds; line.news = flipNames(R.olds); line.unchanged = R.results.filter((r) => !r.changed).map((r) => r.i);
      line.kinds = (R.rec.powerStructure?.factions || []).map((f) => (f && 'kind' in f ? f.kind : null));
      const pub = served(R.rec);
      line.servedHoldsOld = R.olds.filter((o) => o && JSON.stringify(pub).includes(o));
      const O = await ownerPage(stamp(R.rec)); const S = await sharePage(stamp(R.rec));
      line.owner = diffViews(B.views, O.views); line.share = diffViews(SB.views, S.views);
      line.views = { B: Object.keys(B.views).length, O: Object.keys(O.views).length, SB: Object.keys(SB.views).length, S: Object.keys(S.views).length };
      line.lines = { B: Object.values(B.views).reduce((a, v) => a + (v?.length || 0), 0), SB: Object.values(SB.views).reduce((a, v) => a + (v?.length || 0), 0) };
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1500) }; }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
    console.log(row.seed, line.ms);
  }
}
