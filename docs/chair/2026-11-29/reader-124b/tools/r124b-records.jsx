// READER 124b records harness (no pages). Per plan row:
//  born sha; every power renamed by THE STORE's OWN ACTION (renameFaction), names "The <Adj> Compact";
//  the owner kinds and the SERVED kinds (toPublicSafe default -> projectShareVeil) with each power's born name;
//  the coup the WORLD PULSE runs (applyWorldPulse's opts: cause 'coup', seatCircumstances thunk), on born and on renamed:
//    the seat law's kept-form decision, the roster shape (names mapped back), the governing row's category / desc;
//  the stored kind through every OWNER road: local save + reload, the cloud's admit, JSON export + import, normalizeSettlement,
//    and the gallery import of the served record (travelling keys only).
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { toPublicSafe, veilPublicPayload } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { saves, admitSupabaseSavedSettlementRows } from 'TREE/src/lib/saves.js';
import { buildAccountExport } from 'TREE/src/lib/accountData.js';
import { validateAccountImport, prepareSettlementEntry, ensureNormalizeLoaded } from 'TREE/src/lib/accountImport.js';
import { normalizeSettlement } from 'TREE/src/domain/normalizeSettlement.js';
import { scrubImportedConfig, scrubImportedTreasury, scrubGalleryImportLivingContent, scrubImportedEditState } from 'TREE/src/lib/importScrub.js';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';

const clone = (v) => JSON.parse(JSON.stringify(v));
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Willow', 'Copper', 'Juniper', 'Heron', 'Marrow', 'Linden', 'Tallow', 'Thistle', 'Bracken', 'Hazel', 'Lichen', 'Garnet', 'Quartz', 'Wicker', 'Fennel', 'Mallow', 'Tansy', 'Yarrow', 'Sorrel', 'Kestrel', 'Plover', 'Marten', 'Osprey', 'Bittern', 'Curlew', 'Dunlin', 'Gannet', 'Merlin', 'Ptarmigan', 'Shrike'];
const NEWNAME = (i) => `The ${ADJ[i % ADJ.length]}${i >= ADJ.length ? ' Second' : ''} Compact`;
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
async function renameAll(born) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
  let changed = 0;
  for (let i = 0; i < olds.length; i += 1) { const r = await store.getState().renameFaction(i, NEWNAME(i)); if (r?.changed) changed += 1; }
  return { rec: clone(store.getState().settlement), olds, changed };
}
/** The world pulse's coup (applyWorldPulse :: transferRulingPower's opts) by the strongest non-governing power. */
function pulseCoup(rec) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!rival) return null;
  const handed = clone(rec);
  const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
  if (co.error) return { error: String(co.error) };
  return { rec: co.settlement, from: nameOf(g), winner: nameOf(rival) };
}
/** A roster's shape with every name mapped to its roster token (old and new names alike). */
function shape(rec, toToken) {
  const tok = (n) => toToken.get(n) ?? `=${n}`;
  return {
    governing: tok(rec.powerStructure?.governingName), government: tok(rec.powerStructure?.government),
    rows: (rec.powerStructure?.factions || []).map((f) => ({ n: tok(nameOf(f)), gov: f.isGoverning === true, cat: f.category ?? null, desc: f.desc ? sha(String(f.desc).split(nameOf(f)).join('§')) : null, mods: f.modifiers ?? null, power: f.power })),
  };
}
const kindsOf = (rec) => (rec?.powerStructure?.factions || []).map((f) => (f && 'kind' in f ? f.kind : null));
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  await ensureNormalizeLoaded();
  const ROADS = process.env.R124B_ROADS === '1';
  for (const row of plan) {
    let line; const t0 = Date.now();
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      line = { seed: row.seed, size: row.size, bornSha: sha(born), bornKinds: kindsOf(born).filter(Boolean).length };
      const cb = pulseCoup(born);
      if (cb?.rec) { line.coupBornSha = sha(cb.rec); }
      const R = await renameAll(born);
      line.olds = R.olds; line.changed = R.changed; line.renamedSha = sha(R.rec);
      line.kinds = kindsOf(R.rec);
      const pub = projectShareVeil(toPublicSafe(R.rec, { full: false, memberOverrides: null }), null);
      line.served = (pub.powerStructure?.factions || []).map((f) => ({ n: nameOf(f), kind: f && 'kind' in f ? f.kind : null }));
      line.servedFull = (toPublicSafe(R.rec, { full: true, memberOverrides: null }).powerStructure?.factions || []).map((f) => (f && 'kind' in f ? f.kind : null));
      line.servedHoldsOld = R.olds.filter((o) => o && JSON.stringify(pub).includes(o));
      // the coup on both, names mapped to tokens
      const toToken = new Map(); R.olds.forEach((o, i) => { toToken.set(o, `P${i}`); toToken.set(NEWNAME(i), `P${i}`); });
      const cr = pulseCoup(R.rec);
      if (cb && cr) {
        line.coup = { bornFrom: cb.from, bornWinner: cb.winner, renFrom: cr.from, renWinner: cr.winner, bornError: cb.error ?? null, renError: cr.error ?? null };
        if (cb.rec && cr.rec) {
          line.coup.bornKept = nameOf(governingFactionOf(cb.rec)) === cb.from;
          line.coup.renKept = nameOf(governingFactionOf(cr.rec)) === cr.from;
          line.coup.sameShape = JSON.stringify(shape(cb.rec, toToken)) === JSON.stringify(shape(cr.rec, toToken));
          if (!line.coup.sameShape) { line.coup.bornShape = shape(cb.rec, toToken); line.coup.renShape = shape(cr.rec, toToken); }
          line.coup.renKinds = kindsOf(cr.rec);
        }
      }
      if (ROADS) {
        const want = JSON.stringify(line.kinds);
        const roads = {};
        const entry = { name: R.rec.name, tier: R.rec.tier, settlement: clone(stamp(R.rec)), config: R.rec._config || null, seed: R.rec._seed || null, aiData: {}, campaignState: { phase: 'draft', eventLog: [] }, versionHistory: [] };
        try { globalThis.localStorage.clear(); const id = await saves.save(clone(entry)); const list = await saves.list(); const back = list.find((e) => String(e.id) === String(id)) || list[0]; roads.R1_local = JSON.stringify(kindsOf(back?.settlement)) === want; } catch (e) { roads.R1_local = `ERR ${String(e).slice(0, 160)}`; }
        try { const rowc = { id: '00000000-0000-4000-8000-000000000001', user_id: 'u', name: R.rec.name, tier: R.rec.tier, data: clone(entry.settlement), config: entry.config, seed: entry.seed, ai_data: {}, campaign_state: entry.campaignState, version_history: [], toggles: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
          const ad = await admitSupabaseSavedSettlementRows([rowc]); roads.R1_cloud = JSON.stringify(kindsOf(ad.entries[0]?.settlement)) === want; } catch (e) { roads.R1_cloud = `ERR ${String(e).slice(0, 160)}`; }
        try { const exp = buildAccountExport({ auth: { user: { id: 'u', email: null } }, savedSettlements: [{ ...clone(entry), id: 'local-1' }], campaigns: [], customContent: {} });
          const text = typeof exp === 'string' ? exp : JSON.stringify(exp); const v = validateAccountImport(text); if (!v.ok) throw new Error(`validate ${v.reason}`);
          const p = prepareSettlementEntry(v.value.settlements[0], { sourceName: 'export.json' }); if (!p.ok) throw new Error(`prepare ${p.reason}`);
          roads.R2_export = JSON.stringify(kindsOf(JSON.parse(text).settlements?.[0]?.settlement)) === want; roads.R2_import = JSON.stringify(kindsOf(p.entry.settlement)) === want; } catch (e) { roads.R2_import = `ERR ${String(e).slice(0, 160)}`; }
        try { roads.R5_normalize = JSON.stringify(kindsOf(normalizeSettlement(clone(entry.settlement)))) === want; } catch (e) { roads.R5_normalize = `ERR ${String(e).slice(0, 160)}`; }
        try { const data = toPublicSafe(clone(entry.settlement), { full: false, memberOverrides: null });
          const o = { ...data }; delete o.seed; delete o._seed; delete o._config; if (o.config && typeof o.config === 'object') { o.config = { ...o.config }; delete o.config._seed; } delete o.dmNotes; delete o.dossierNotes; delete o.narrativeNotes;
          const dossier = veilPublicPayload({ id: 'row-1', name: R.rec.name, tier: R.rec.tier, settlement: o }); const s = (dossier.settlement && typeof dossier.settlement === 'object') ? dossier.settlement : {};
          const imported = scrubImportedEditState(scrubGalleryImportLivingContent(scrubImportedTreasury(normalizeSettlement({ ...s, neighbourNetwork: [], neighborRelationship: null, interSettlementRelationships: [], _seed: undefined, config: scrubImportedConfig(s.config), importedFrom: { slug: 'x', sourceName: dossier.name || s.name || null, importedAt: 'now' } }))));
          roads.R4_gallery = JSON.stringify(kindsOf(imported)) === JSON.stringify(line.served.map((x) => x.kind)); } catch (e) { roads.R4_gallery = `ERR ${String(e).slice(0, 160)}`; }
        line.roads = roads;
      }
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1500) }; }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
    console.log(row.seed, line.ms);
  }
}
