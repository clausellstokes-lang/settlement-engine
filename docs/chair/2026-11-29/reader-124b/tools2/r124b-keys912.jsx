// READER 124b, second read: the SAME readers as r124b-keys.jsx, called as 912d98302 exports them (no stored form there), on born vs
// every power renamed through the store: what moved at 912d98302 (the baseline the tip's routing must bring to 0).
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { holderOf, isCrownedForm } from 'TREE/src/domain/seat/holderOfSeat.js';
import { sovereignOf } from 'TREE/src/domain/facts/sovereign.js';
import { deriveSystemVariable } from 'TREE/src/domain/causalState.js';
import { deriveMilitaryCapacity } from 'TREE/src/domain/worldPulse/militaryStrength.js';
import { divineMandateStatus, applyDivineMandate } from 'TREE/src/domain/worldPulse/religionState.js';
import { governmentLawAffinity, governmentLawFit } from 'TREE/src/domain/worldPulse/religionLegitimacy.js';
import { rulingChainOf } from 'TREE/src/domain/dossier/powerStrata.js';
import { keeperFormOf } from 'TREE/src/domain/people/seatKeeper.js';
import { caretakerFormOf } from 'TREE/src/domain/people/cardPowers.js';
import { guildOf } from 'TREE/src/domain/facts/guild.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
const served = (s) => projectShareVeil(toPublicSafe(s, { full: false, memberOverrides: null }), null);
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
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const ticked = (s) => ({ ...s, config: { ...(s.config || {}), faithProfile: { patronSecurity: 0.9, contested: false } }, powerStructure: { ...(s.powerStructure || {}), publicLegitimacy: s.powerStructure?.publicLegitimacy?.score != null ? s.powerStructure.publicLegitimacy : { score: 50, label: 'Accepted' } } });
const vacantOf = (s) => { const t = clone(s); const g = governingFactionOf(t); if (g) g.modifiers = [...(g.modifiers || []), 'vacant']; return t; };
function readers(s) {
  const facs = s.powerStructure?.factions || []; const idx = (n) => (n == null ? null : facs.findIndex((f) => nameOf(f) === n)); const out = {};
  const T = (k, f) => { try { out[k] = f(); } catch (e) { out[k] = `ERR ${String(e?.message || e).slice(0, 80)}`; } };
  for (const audience of ['owner', 'reader']) T(`holder.${audience}`, () => { const h = holderOf(s, { audience }); return [h.rule, h.kind, idx(h.holderName), h.personRule, h.refused, h.person?.name ?? null]; });
  T('law_order', () => { const v = deriveSystemVariable('law_order', s); return [v?.score, (v?.contributors || []).map((c) => [c.source ?? c.path ?? null, c.tag ?? c.kind ?? null, c.delta ?? c.value ?? null])]; });
  T('military', () => { const m = deriveMilitaryCapacity(s); return [m?.facets, (m?.contributors || m?.trace || []).map?.((c) => [c.facet ?? null, c.source ?? null, c.tag ?? null, c.delta ?? null]) ?? null]; });
  T('mandate', () => divineMandateStatus(ticked(s)));
  T('mandateApplied', () => applyDivineMandate(ticked(s))?.powerStructure?.publicLegitimacy?.score ?? null);
  const label = s.powerStructure?.government ?? s.powerStructure?.governingName;
  T('lawAffinity', () => governmentLawAffinity(label));
  T('lawFit', () => [governmentLawFit({ lawAxis: 'lawful' }, label), governmentLawFit({ lawAxis: 'chaotic' }, label)]);
  T('sovereign', () => sovereignOf(s) ?? null);
  T('claimants', () => rulingChainOf(s)?.absence?.claimants?.length ?? 0);
  T('claimantsVacant', () => (rulingChainOf(vacantOf(s))?.absence?.claimants || []).map(idx));
  T('keeper', () => keeperFormOf(s));
  T('caretaker', () => caretakerFormOf('Eldest', nameOf(governingFactionOf(s)) || null));
  T('guild', () => guildOf(s));
  T('crown', () => { const g = governingFactionOf(s); return TIERS.map((t) => isCrownedForm(nameOf(g), t)); });
  return out;
}
function cmp(a, b) { const d = []; for (const k of Object.keys(a)) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) d.push([k, a[k], b[k]]); return d; }
function coup(rec) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!rival) return null;
  const handed = clone(rec);
  const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
  return co.error ? { error: String(co.error) } : { rec: co.settlement, kept: nameOf(governingFactionOf(co.settlement)) === nameOf(g), label: co.settlement.powerStructure?.government ?? null };
}
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      line = { seed: row.seed, size: row.size, bornSha: sha(born) };
      const ren = await renameAll(born);
      line.readerDiff = cmp(readers(born), readers(ren));
      line.servedDiff = cmp(readers(served(born)), readers(served(ren)));
      const cb = coup(born); const cr = coup(ren);
      if (cb?.rec && cr?.rec) line.pulseCoup = { bornKept: cb.kept, renKept: cr.kept, sameLabel: cb.kept ? cr.kept : cb.label === cr.label };
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1500) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
