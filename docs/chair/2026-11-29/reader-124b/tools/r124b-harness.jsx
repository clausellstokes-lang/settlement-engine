// READER 124b's harness (scratch; never committed under src or tests). Per plan row:
//  B / SB : the born town's owner page and shared page (stamped as the save path stamps);
//  every power renamed, ONE AT A TIME, through THE STORE's OWN ACTION `renameFaction(index, name)` (createSettlementSlice under
//  zustand + immer, as tests/domain/powerKindKeepsOnRename.test.js builds it), roster order, to "The Ashen Compact of P<i>";
//  O / S  : the renamed town's owner page and shared page;
//  CB / CR: a demoting coup (the strongest non-governing power by `power`) on the born town and on the renamed town: owner pages.
// The analyser maps every power's old and new name to its own token and counts lines beyond the names.
import { ownerPage, sharePage } from './rename-harness.jsx';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';

const clone = (v) => JSON.parse(JSON.stringify(v));
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const served = (t) => projectShareVeil(toPublicSafe(t, { full: false, memberOverrides: null }), null);
const ADJ = ["Ashen", "Cobalt", "Umber", "Vellum", "Saffron", "Pewter", "Russet", "Sable", "Ochre", "Indigo", "Willow", "Copper", "Juniper", "Heron", "Marrow", "Linden", "Tallow", "Thistle", "Bracken", "Hazel", "Lichen", "Garnet", "Quartz", "Wicker", "Fennel", "Mallow", "Tansy", "Yarrow", "Sorrel", "Kestrel", "Plover", "Marten", "Osprey", "Bittern", "Curlew", "Dunlin", "Gannet", "Merlin", "Ptarmigan", "Shrike"];
const NEWNAME = (i) => `The ${ADJ[i % ADJ.length]}${i >= ADJ.length ? ' Second' : ''} Compact`;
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
/** Every power renamed by the store's own action, roster order. */
async function renameAll(born) {
  const store = storeWith(born);
  const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
  const results = [];
  for (let i = 0; i < olds.length; i += 1) {
    const r = await store.getState().renameFaction(i, NEWNAME(i));
    results.push({ i, changed: !!r?.changed, oldName: r?.oldName ?? null });
  }
  return { rec: clone(store.getState().settlement), olds, results };
}
function coupOf(rec) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!rival) return { none: true };
  const co = transferRulingPower(clone(rec), nameOf(rival), { cause: 'coup', demoteIncumbent: true });
  return co.error ? { error: String(co.error) } : { rec: co.settlement, winner: nameOf(rival) };
}
function diffViews(a, b) { const d = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = new Set(a[k] || []); const B = new Set(b[k] || []); const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l)); if (gone.length || came.length) d[k] = { gone, came }; } return d; }

export async function run(plan, out) {
  await loadGenerationLawPayloads();
  const PAGES = process.env.R124B_PAGES !== '0';
  const RENAME = process.env.R124B_RENAME !== '0';
  for (const row of plan) {
    let line; const t0 = Date.now();
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      line = { seed: row.seed, size: row.size, bornSha: sha(born), bornKinds: (born.powerStructure?.factions || []).filter((f) => f && 'kind' in f).length };
      const B = PAGES ? await ownerPage(stamp(born)) : null;
      const SB = PAGES ? await sharePage(stamp(born)) : null;
      if (PAGES) { line.B = B.views; line.SB = SB.views; }
      const cb = coupOf(born);
      if (cb.rec) { line.coupBornSha = sha(cb.rec); line.coupWinnerBorn = cb.winner; if (PAGES) line.CB = (await ownerPage(stamp(cb.rec))).views; } else line.coupBorn = cb;
      if (RENAME) {
        const R = await renameAll(born);
        line.olds = R.olds; line.results = R.results; line.renamedSha = sha(R.rec);
        line.kinds = (R.rec.powerStructure?.factions || []).map((f) => (f && 'kind' in f ? f.kind : null));
        const pub = served(R.rec);
        line.servedKinds = (pub.powerStructure?.factions || []).map((f) => ({ name: nameOf(f), kind: f && 'kind' in f ? f.kind : null }));
        line.servedHoldsOld = R.olds.filter((o) => o && JSON.stringify(pub).includes(o));
        if (PAGES) {
          const O = await ownerPage(stamp(R.rec)); const S = await sharePage(stamp(R.rec));
          line.owner = diffViews(B.views, O.views); line.share = diffViews(SB.views, S.views);
        }
        const cr = coupOf(R.rec);
        if (cr.rec) { line.coupWinnerRenamed = cr.winner; if (PAGES && line.CB) line.coup = diffViews(line.CB, (await ownerPage(stamp(cr.rec))).views); } else line.coupRenamed = cr;
      }
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1500) }; }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
    console.log(row.seed, line.ms);
  }
}
