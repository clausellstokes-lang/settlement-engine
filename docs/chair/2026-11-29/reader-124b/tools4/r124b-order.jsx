// READER 124b 2: THE ORDER PROBE (no pages; every birth). The attack on stopper 2's class and on its key, "born position":
//  (1) every reader that PICKS or ORDERS among powers, answered on the born town and on the town with every power renamed through
//      the store to ORDER-FLIPPING names (the power whose name sorts first gets the name that sorts last), names mapped to one
//      token per born position: coupContenders (the top three challengers, in order: byWeightDescThenName), holderOf (owner's and
//      the served record's), legitimateRemnantOf, describeTraditions (owner and reader), derivePowerStrata's roles;
//  (2) the same after the world pulse's coup (C1 against C1 renamed);
//  (3) the key itself: the roster's order (as born positions) after the rename, after the coup, and through every owner road
//      (local save and reload, the cloud's admit, the JSON export and import, normalizeSettlement) and the gallery import.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { coupContenders } from 'TREE/src/domain/rulingPowerCoup.js';
import { legitimateRemnantOf } from 'TREE/src/domain/rulingPowerSeat.js';
import { holderOf } from 'TREE/src/domain/seat/holderOfSeat.js';
import { describeTraditions } from 'TREE/src/domain/traditions/traditionDescription.js';
import { derivePowerStrata } from 'TREE/src/domain/dossier/powerStrata.js';
import { factionArchetype } from 'TREE/src/domain/factionArchetypes.js';
import { toPublicSafe, veilPublicPayload } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { saves, admitSupabaseSavedSettlementRows } from 'TREE/src/lib/saves.js';
import { buildAccountExport } from 'TREE/src/lib/accountData.js';
import { validateAccountImport, prepareSettlementEntry, ensureNormalizeLoaded } from 'TREE/src/lib/accountImport.js';
import { normalizeSettlement } from 'TREE/src/domain/normalizeSettlement.js';
import { scrubImportedConfig, scrubImportedTreasury, scrubGalleryImportLivingContent, scrubImportedEditState } from 'TREE/src/lib/importScrub.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const served = (t) => projectShareVeil(toPublicSafe(t, { full: false, memberOverrides: null }), null);
const FLIP = ['Alder', 'Birch', 'Cedar', 'Damson', 'Elm', 'Fir', 'Gorse', 'Hawthorn', 'Ivy', 'Juniper', 'Larch', 'Maple', 'Nettle', 'Oak', 'Pine', 'Quince', 'Rowan', 'Spruce', 'Teasel', 'Yew'];
const flipNames = (names, WORDS, noun) => { const order = names.map((n, i) => [String(n ?? ''), i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])); const out = new Array(names.length); order.forEach(([, i], r) => { const k = names.length - 1 - r; out[i] = `The ${WORDS[k % WORDS.length]}${k >= WORDS.length ? ' Second' : ''} ${noun}`; }); return out; };
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
async function renameAll(rec, names) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  for (let i = 0; i < names.length; i += 1) await store.getState().renameFaction(i, names[i]);
  return clone(store.getState().settlement);
}
function coup(rec) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!rival) return null;
  const handed = clone(rec);
  const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
  return co.error ? null : co.settlement;
}
const names = (rec) => (rec?.powerStructure?.factions || []).map((f) => nameOf(f));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Every reader that picks or orders among powers, with each name as its roster token. `nm` = this record's roster names. */
function readers(rec) {
  const nm = names(rec);
  const tok = (n) => { const i = nm.indexOf(n); return i < 0 ? `=${n}` : `P${i}`; };
  const pairs = nm.map((n, i) => [n, i]).filter(([n]) => n).sort((a, b) => b[0].length - a[0].length);
  const text = (s) => { let t = String(s ?? ''); for (const [n, i] of pairs) { const bare = n.replace(/^the\s+/i, ''); t = t.replace(new RegExp(`(?:[Tt]he\\s+)?${esc(bare)}`, 'g'), `§P${i}`); } return t; };
  const out = {};
  try { const c = coupContenders(rec); out.contenders = (c?.challengers || []).map((x) => tok(x.name)); out.contW = (c?.challengers || []).map((x) => [x.weight, x.power]); } catch (e) { out.contenders = `ERR ${String(e).slice(0, 80)}`; }
  try { const h = holderOf(rec, { audience: 'owner' }); out.holder = [h.rule ?? null, h.holder ? tok(nameOf(h.holder)) : null]; } catch (e) { out.holder = `ERR ${String(e).slice(0, 80)}`; }
  try { const pub = served(rec); const pn = names(pub); const h = holderOf(pub, { audience: 'reader' }); out.holderServed = [h.rule ?? null, h.holder ? tok(nameOf(h.holder)) : null]; out.servedOrder = pn.map(tok); } catch (e) { out.holderServed = `ERR ${String(e).slice(0, 80)}`; }
  try { const r = legitimateRemnantOf(rec); out.remnant = r ? tok(nameOf(r)) : null; } catch (e) { out.remnant = `ERR ${String(e).slice(0, 80)}`; }
  try { const set = rec.traditions ?? rec.culturalIdentity?.traditions ?? rec.culture?.traditions ?? null; out.trad = set ? text(JSON.stringify(describeTraditions(set, rec, { audience: 'owner' }))) : null; out.tradR = set ? text(JSON.stringify(describeTraditions(set, served(rec), { audience: 'reader' }))) : null; } catch (e) { out.trad = `ERR ${String(e).slice(0, 80)}`; }
  try { const st = derivePowerStrata(rec, {}); out.strata = [(st.powers || []).map((p) => [tok(p.name), p.role ?? null]), (st.roster || []).map((p) => tok(p.name))]; } catch (e) { out.strata = `ERR ${String(e).slice(0, 80)}`; }
  return out;
}
/** Ties in `power` among the roster (the exposure of a name-ordered pick): pairs [i, j, power, archetype i, archetype j]. */
const ties = (rec) => { const f = rec?.powerStructure?.factions || []; const out = []; for (let i = 0; i < f.length; i += 1) for (let j = i + 1; j < f.length; j += 1) if (Number(f[i]?.power) === Number(f[j]?.power)) out.push([i, j, Number(f[i]?.power), factionArchetype(f[i]), factionArchetype(f[j])]); return out; };
const diffKeys = (a, b) => Object.keys({ ...a, ...b }).filter((k) => k !== 'contW' && JSON.stringify(a[k]) !== JSON.stringify(b[k]));
async function roads(rec) {
  const want = JSON.stringify(names(rec)); const out = {};
  const entry = { name: rec.name, tier: rec.tier, settlement: clone(stamp(rec)), config: rec._config || null, seed: rec._seed || null, aiData: {}, campaignState: { phase: 'draft', eventLog: [] }, versionHistory: [] };
  try { globalThis.localStorage.clear(); const id = await saves.save(clone(entry)); const list = await saves.list(); const back = list.find((e) => String(e.id) === String(id)) || list[0]; out.local = JSON.stringify(names(back?.settlement)) === want; } catch (e) { out.local = `ERR ${String(e).slice(0, 120)}`; }
  try { const rowc = { id: '00000000-0000-4000-8000-000000000001', user_id: 'u', name: rec.name, tier: rec.tier, data: clone(entry.settlement), config: entry.config, seed: entry.seed, ai_data: {}, campaign_state: entry.campaignState, version_history: [], toggles: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    const ad = await admitSupabaseSavedSettlementRows([rowc]); out.cloud = JSON.stringify(names(ad.entries[0]?.settlement)) === want; } catch (e) { out.cloud = `ERR ${String(e).slice(0, 120)}`; }
  try { const exp = buildAccountExport({ auth: { user: { id: 'u', email: null } }, savedSettlements: [{ ...clone(entry), id: 'local-1' }], campaigns: [], customContent: {} });
    const textOut = typeof exp === 'string' ? exp : JSON.stringify(exp); const v = validateAccountImport(textOut); if (!v.ok) throw new Error(`validate ${v.reason}`);
    const p = prepareSettlementEntry(v.value.settlements[0], { sourceName: 'export.json' }); if (!p.ok) throw new Error(`prepare ${p.reason}`);
    out.exported = JSON.stringify(names(JSON.parse(textOut).settlements?.[0]?.settlement)) === want; out.imported = JSON.stringify(names(p.entry.settlement)) === want; } catch (e) { out.imported = `ERR ${String(e).slice(0, 120)}`; }
  try { out.normalize = JSON.stringify(names(normalizeSettlement(clone(entry.settlement)))) === want; } catch (e) { out.normalize = `ERR ${String(e).slice(0, 120)}`; }
  try { const data = toPublicSafe(clone(entry.settlement), { full: false, memberOverrides: null });
    const o = { ...data }; delete o.seed; delete o._seed; delete o._config; if (o.config && typeof o.config === 'object') { o.config = { ...o.config }; delete o.config._seed; } delete o.dmNotes; delete o.dossierNotes; delete o.narrativeNotes;
    const dossier = veilPublicPayload({ id: 'row-1', name: rec.name, tier: rec.tier, settlement: o }); const s = (dossier.settlement && typeof dossier.settlement === 'object') ? dossier.settlement : {};
    const imported = scrubImportedEditState(scrubGalleryImportLivingContent(scrubImportedTreasury(normalizeSettlement({ ...s, neighbourNetwork: [], neighborRelationship: null, interSettlementRelationships: [], _seed: undefined, config: scrubImportedConfig(s.config), importedFrom: { slug: 'x', sourceName: dossier.name || s.name || null, importedAt: 'now' } }))));
    // the gallery import holds the served rows: the same RELATIVE order as the owner's roster
    const got = names(imported); const all = names(rec); let at = -1; out.gallery = got.every((n) => { const i = all.indexOf(n, at + 1); if (i < 0) return false; at = i; return true; }); out.galleryRows = [got.length, all.length]; } catch (e) { out.gallery = `ERR ${String(e).slice(0, 120)}`; }
  return out;
}
export async function run(plan, out) {
  await loadGenerationLawPayloads(); await ensureNormalizeLoaded();
  for (const row of plan) {
    let line; const t0 = Date.now();
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const olds = names(born); const NN = flipNames(olds, FLIP, 'Compact');
      line = { seed: row.seed, size: row.size, n: olds.length, ties: ties(born) };
      const R = await renameAll(born, NN);
      line.inPlace = JSON.stringify(names(R)) === JSON.stringify(NN);
      const a = readers(born); const b = readers(R);
      line.born = diffKeys(a, b); if (line.born.length) line.bornDetail = Object.fromEntries(line.born.map((k) => [k, [a[k], b[k]]]));
      line.contW = a.contW;
      line.roads = await roads(R);
      const c1 = coup(born);
      if (c1) {
        const cold = names(c1);
        line.coupOrder = cold.map((n, i) => (n === olds[i] ? i : olds.indexOf(n))); line.coupN = cold.length; line.coupTies = ties(c1);
        const c1r = coup(R); // the coup on the renamed town: the same rows by position?
        line.coupOnRenamedSameRows = c1r ? JSON.stringify(names(c1r).map((n) => { const i = NN.indexOf(n); return i < 0 ? '?' : i; })) === JSON.stringify(cold.map((n) => { const i = olds.indexOf(n); return i < 0 ? '?' : i; })) : null;
        const NC = flipNames(cold, FLIP, 'Compact'); const RC = await renameAll(c1, NC);
        line.coupInPlace = JSON.stringify(names(RC)) === JSON.stringify(NC);
        const ca = readers(c1); const cb = readers(RC);
        line.coup = diffKeys(ca, cb); if (line.coup.length) line.coupDetail = Object.fromEntries(line.coup.map((k) => [k, [ca[k], cb[k]]]));
        line.coupContW = ca.contW;
        line.coupRoads = await roads(RC);
      } else line.coup = null;
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1200) }; }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
