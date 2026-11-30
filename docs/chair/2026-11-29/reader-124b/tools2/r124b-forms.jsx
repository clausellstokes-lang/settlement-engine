// READER 124b, second read: THE PER-FORM PROBE through the REAL STORE. For every form F of GOVERNMENT_FAMILY (61) and a host birth of
// each size: the host's governing row made F (its name, the government label, governingName), so the town reads F as a born seat
// does; then every power renamed by the store's own action. Every routed reader on the F-town vs the renamed F-town, owner's and
// served; the world pulse's coup on each (kept or re-formed, and the re-formed label); and the stored form (governing row only).
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { GOVERNMENT_FAMILY } from 'TREE/src/data/cultureOfficeTitles.js';
import { holderOf, isCrownedForm } from 'TREE/src/domain/seat/holderOfSeat.js';
import { sovereignOf } from 'TREE/src/domain/facts/sovereign.js';
import { storedFormOf } from 'TREE/src/domain/facts/powerKind.js';
import { deriveSystemVariable } from 'TREE/src/domain/causalState.js';
import { deriveMilitaryCapacity } from 'TREE/src/domain/worldPulse/militaryStrength.js';
import { divineMandateStatus, applyDivineMandate } from 'TREE/src/domain/worldPulse/religionState.js';
import { governmentFaithOf, governmentLawAffinity, governmentLawFit } from 'TREE/src/domain/worldPulse/religionLegitimacy.js';
import { rulingChainOf } from 'TREE/src/domain/dossier/powerStrata.js';
import { keeperFormOf, governmentOf } from 'TREE/src/domain/people/seatKeeper.js';
import { caretakerFormOf } from 'TREE/src/domain/people/cardPowers.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const served = (s) => projectShareVeil(toPublicSafe(s, { full: false, memberOverrides: null }), null);
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Willow', 'Copper'];
const NEWNAME = (i) => `The ${ADJ[i % ADJ.length]} Compact`;
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
async function renameAll(rec) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  const n = (rec.powerStructure?.factions || []).length;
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
  T('will', () => deriveMilitaryCapacity(s)?.facets?.will);
  T('mandate', () => divineMandateStatus(ticked(s)));
  T('mandateApplied', () => applyDivineMandate(ticked(s))?.powerStructure?.publicLegitimacy?.score ?? null);
  const label = s.powerStructure?.government ?? s.powerStructure?.governingName;
  T('lawAffinity', () => governmentLawAffinity(governmentFaithOf(s, label)));
  T('lawFit', () => [governmentLawFit({ lawAxis: 'lawful' }, governmentFaithOf(s, label)), governmentLawFit({ lawAxis: 'chaotic' }, governmentFaithOf(s, label))]);
  T('sovereign', () => sovereignOf(s) ?? null);
  T('claimantsVacant', () => (rulingChainOf(vacantOf(s))?.absence?.claimants || []).map(idx));
  T('keeper', () => keeperFormOf(s));
  T('caretaker', () => caretakerFormOf('Eldest', governmentOf(s)));
  T('crown', () => { const g = governingFactionOf(s); return TIERS.map((t) => isCrownedForm(nameOf(g), t, storedFormOf(g))); });
  return out;
}
function coup(rec) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!rival) return null;
  const handed = clone(rec);
  const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
  return co.error ? { error: String(co.error) } : { rec: co.settlement, kept: nameOf(governingFactionOf(co.settlement)) === nameOf(g), label: co.settlement.powerStructure?.government ?? null };
}
function cmp(a, b) { const d = []; for (const k of Object.keys(a)) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) d.push([k, a[k], b[k]]); return d; }
function asForm(born, F) {
  const t = clone(born); const g = governingFactionOf(t); const old = nameOf(g);
  g.faction = F; if (g.name != null) g.name = F;
  t.powerStructure.government = F; t.powerStructure.governingName = F;
  for (const r of t.powerStructure.factionRelationships || []) if (Array.isArray(r.pair)) r.pair = r.pair.map((n) => (n === old ? F : n));
  return t;
}
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  const FORMS = Object.keys(GOVERNMENT_FAMILY);
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    for (const F of FORMS) {
      const line = { seed: row.seed, size: row.size, form: F };
      try {
        const ft = asForm(born, F);
        const ren = await renameAll(ft);
        const g = governingFactionOf(ren);
        line.storedForm = !!storedFormOf(g);
        line.nonGovForm = (ren.powerStructure?.factions || []).filter((f) => f !== g && f?.kind?.form).length;
        const a = readers(ft); const b = readers(ren);
        line.diff = cmp(a, b); line.servedDiff = cmp(readers(served(ft)), readers(served(ren)));
        line.fires = { order: a.law_order?.[0], will: a.will, mandate: a.mandate, holder: a['holder.owner'], crown: a.crown, caretaker: a.caretaker, sovereign: a.sovereign, lawAffinity: a.lawAffinity };
        const cb = coup(ft); const cr = coup(ren);
        if (cb?.rec && cr?.rec) { line.coup = { bornKept: cb.kept, renKept: cr.kept, bornLabel: cb.label, renLabel: cr.kept ? null : cr.label, after: cmp(readers(cb.rec), readers(cr.rec)) }; }
      } catch (e) { line.error = String(e?.stack || e).slice(0, 600); }
      appendFileSync(out, `${JSON.stringify(line)}\n`);
    }
  }
}
