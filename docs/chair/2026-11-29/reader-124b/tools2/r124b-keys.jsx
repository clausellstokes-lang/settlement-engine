// READER 124b, second read (b0df67792): MY KEY PROBE (no pages). Per birth: every power renamed through the store's own action.
// (1) each stored key against the name readers of 912d98302's own source (the patterns copied from its diff, not from formPatterns.js);
// (2) every routed reader on born vs renamed, owner record and served record (toPublicSafe default -> projectShareVeil);
// (3) partial renames on every 6th birth (the governing power alone; every power but the governing one);
// (4) the coups: the world pulse's coup on born vs renamed (kept, re-formed label class); an ELECTION under register VII (density
//     law 2), which demotes the incumbent: which non-governing rows then hold kind.form, owner and served.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { formKindOf } from 'TREE/src/domain/seat/seatTable.js';
import { officeFamilyOfForm } from 'TREE/src/data/cultureOfficeTitles.js';
import { holderOf, isCrownedForm } from 'TREE/src/domain/seat/holderOfSeat.js';
import { SOVEREIGN_WORDS, sovereignOf } from 'TREE/src/domain/facts/sovereign.js';
import { storedFormOf } from 'TREE/src/domain/facts/powerKind.js';
import { deriveSystemVariable } from 'TREE/src/domain/causalState.js';
import { deriveMilitaryCapacity } from 'TREE/src/domain/worldPulse/militaryStrength.js';
import { divineMandateStatus, applyDivineMandate } from 'TREE/src/domain/worldPulse/religionState.js';
import { governmentFaithOf, governmentLawAffinity, governmentLawFit } from 'TREE/src/domain/worldPulse/religionLegitimacy.js';
import { rulingChainOf } from 'TREE/src/domain/dossier/powerStrata.js';
import { keeperFormOf, governmentOf } from 'TREE/src/domain/people/seatKeeper.js';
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
async function renameSome(born, which) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  const n = (born.powerStructure?.factions || []).length; let changed = 0;
  for (let i = 0; i < n; i += 1) if (which(i)) { const r = await store.getState().renameFaction(i, NEWNAME(i)); if (r?.changed) changed += 1; }
  return { rec: clone(store.getState().settlement), changed };
}
// 912d98302's own patterns (copied from its source as the diff removes them), the independent oracle for the stored verdicts
const OLD = {
  LAWFUL: /autocra|authoritarian|militar|junta|despot|tyrann|imperial|monarch|lordship|theocra|magocra|ecclesiastical|magistrat/i,
  ANARCHIC: /anarch|commune|free city|free council|peasant|frontier|lawless|warlord|failed/i,
  MARTIAL: /militar|autocra|junta|warlord|imperial|martial/i,
  PACIFIST: /commune|peasant|monastic|mercantile|merchant|free city/i,
  LAW: [[/crimin|syndicate|thiev|outlaw|pirate|bandit/, 'criminal'], [/free.?town|frontier|tribal|moot|clan|nomad|compact|commune|anarch/, 'frontier'], [/merchant|council|republic|oligarch|confeder|guild|senate|parliament/, 'centre'], [/monarch|feudal|autocra|imperial|empire|kingdom|throne|royal|king|queen|emperor|duke|dukedom|magistr|magocra|despot|dynast|principality/, 'royal']],
};
const oldOrder = (g) => (OLD.LAWFUL.test(g) ? 'lawful' : OLD.ANARCHIC.test(g) ? 'anarchic' : 'none');
const oldWar = (g) => (OLD.MARTIAL.test(g) ? 'martial' : OLD.PACIFIST.test(g) ? 'pacifist' : 'none');
const oldFaith = (label) => { const g = String(label || '').toLowerCase(); let law = 'none'; for (const [re, c] of OLD.LAW) if (re.test(g)) { law = c; break; }
  const theo = /theocra/.test(g); return { law, mandate: theo ? 'theocracy' : /monarch|feudal|autocra|imperial|empire|despot|magocra|kingdom|throne|royal|king|queen|emperor/.test(g) ? 'royal' : 'none', rule: theo ? 'theocracy' : /despot|autocra|imperial|empire/.test(g) ? 'despot' : /monarch|feudal|kingdom|throne|royal|king|queen/.test(g) ? 'traditional' : 'other' }; };
const CLAIMANT = /claimant/i;
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const ticked = (s) => ({ ...s, config: { ...(s.config || {}), faithProfile: { patronSecurity: 0.9, contested: false } }, powerStructure: { ...(s.powerStructure || {}), publicLegitimacy: s.powerStructure?.publicLegitimacy?.score != null ? s.powerStructure.publicLegitimacy : { score: 50, label: 'Accepted' } } });
const vacantOf = (s) => { const t = clone(s); const g = governingFactionOf(t); if (g) g.modifiers = [...(g.modifiers || []), 'vacant']; return t; };
function readers(s) {
  const facs = s.powerStructure?.factions || [];
  const idx = (n) => (n == null ? null : facs.findIndex((f) => nameOf(f) === n));
  const out = {};
  const T = (k, f) => { try { out[k] = f(); } catch (e) { out[k] = `ERR ${String(e?.message || e).slice(0, 80)}`; } };
  for (const audience of ['owner', 'reader']) T(`holder.${audience}`, () => { const h = holderOf(s, { audience }); return [h.rule, h.kind, idx(h.holderName), h.personRule, h.refused, h.person?.name ?? null]; });
  T('law_order', () => { const v = deriveSystemVariable('law_order', s); return [v?.score, (v?.contributors || []).map((c) => [c.source ?? c.path ?? null, c.tag ?? c.kind ?? null, c.delta ?? c.value ?? null])]; });
  T('military', () => { const m = deriveMilitaryCapacity(s); return [m?.facets, (m?.contributors || m?.trace || []).map?.((c) => [c.facet ?? null, c.source ?? null, c.tag ?? null, c.delta ?? null]) ?? null]; });
  T('mandate', () => divineMandateStatus(ticked(s)));
  T('mandateApplied', () => applyDivineMandate(ticked(s))?.powerStructure?.publicLegitimacy?.score ?? null);
  const label = s.powerStructure?.government ?? s.powerStructure?.governingName;
  T('lawAffinity', () => governmentLawAffinity(governmentFaithOf(s, label)));
  T('lawFit', () => [governmentLawFit({ lawAxis: 'lawful' }, governmentFaithOf(s, label)), governmentLawFit({ lawAxis: 'chaotic' }, governmentFaithOf(s, label))]);
  T('sovereign', () => sovereignOf(s) ?? null);
  T('claimants', () => rulingChainOf(s)?.absence?.claimants?.length ?? 0);
  T('claimantsVacant', () => { const v = vacantOf(s); return (rulingChainOf(v)?.absence?.claimants || []).map(idx); });
  T('keeper', () => keeperFormOf(s));
  T('caretaker', () => caretakerFormOf('Eldest', governmentOf(s)));
  T('guild', () => guildOf(s));
  T('crown', () => { const g = governingFactionOf(s); return TIERS.map((t) => isCrownedForm(nameOf(g), t, storedFormOf(g))); });
  return out;
}
function cmp(a, b) { const d = []; for (const k of Object.keys(a)) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) d.push([k, a[k], b[k]]); return d; }
function coup(rec, cause, extra) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!rival) return null;
  const handed = clone(rec);
  if (extra?.v2) handed.config = { ...(handed.config || {}), _densityLawVersion: 2 };
  const co = transferRulingPower(handed, nameOf(rival), { cause, tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
  return co.error ? { error: String(co.error) } : { rec: co.settlement, kept: nameOf(governingFactionOf(co.settlement)) === nameOf(g), label: co.settlement.powerStructure?.government ?? null };
}
const nonGovForm = (rec) => (rec?.powerStructure?.factions || []).map((f, i) => [i, f]).filter(([, f]) => f?.isGoverning !== true && f?.kind?.form).map(([i, f]) => [i, nameOf(f), (f.modifiers || []).join(',')]);
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const [ri, row] of plan.entries()) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      line = { seed: row.seed, size: row.size, bornSha: sha(born) };
      const facs = born.powerStructure?.factions || []; const g = governingFactionOf(born);
      line.gov = { name: nameOf(g), government: born.powerStructure?.government ?? null, configGov: born.config?.government ?? null, governingName: born.powerStructure?.governingName ?? null };
      const { rec: ren, changed } = await renameSome(born, () => true);
      line.powers = facs.length; line.changed = changed;
      const rf = ren.powerStructure?.factions || [];
      const keyDiff = [];
      facs.forEach((f, i) => { const k = rf[i]?.kind; const n = nameOf(f);
        if (!k) { keyDiff.push(`${i} no kind`); return; }
        if (k.sovereign !== SOVEREIGN_WORDS.test(n)) keyDiff.push(`${i} sovereign`);
        if (k.claimant !== CLAIMANT.test(n)) keyDiff.push(`${i} claimant`);
        if (f === g) {
          const label = String(born.powerStructure?.government || born.config?.government || '');
          const want = { row: formKindOf(n), family: officeFamilyOfForm(String(n).trim().replace(/ Ascendant$/, '')), order: oldOrder(label), war: oldWar(label), faith: oldFaith(born.powerStructure?.government ?? born.powerStructure?.governingName) };
          for (const key of Object.keys(want)) if (JSON.stringify(k.form?.[key]) !== JSON.stringify(want[key])) keyDiff.push(`${i} form.${key} ${JSON.stringify(k.form?.[key])} want ${JSON.stringify(want[key])}`);
          for (const t of TIERS) if (isCrownedForm(NEWNAME(i), t, storedFormOf(rf[i])) !== isCrownedForm(n, t)) keyDiff.push(`${i} crown@${t}`);
        } else if (k.form) keyDiff.push(`${i} form on a non-governing power`);
      });
      line.keyDiff = keyDiff;
      line.formKinds = rf.map((f) => (f?.kind?.form ? 1 : 0)).reduce((a, b) => a + b, 0);
      const a = readers(born); const b = readers(ren);
      line.readerDiff = cmp(a, b);
      line.servedDiff = cmp(readers(served(born)), readers(served(ren)));
      line.fires = { order: a.law_order?.[0] !== 50 ? a.law_order?.[0] : null, will: a.military?.[0]?.will ?? null, mandate: a.mandate, sovereign: a.sovereign, guild: a.guild, crown: a.crown, keeper: a.keeper, caretaker: a.caretaker, holder: a['holder.owner'], claimantsVacant: a.claimantsVacant };
      if (ri % 6 === 0) {
        const gi = facs.indexOf(g);
        const { rec: renG } = await renameSome(born, (i) => i === gi);
        const { rec: renO } = await renameSome(born, (i) => i !== gi);
        line.partial = { govAlone: cmp(a, readers(renG)), othersAlone: cmp(a, readers(renO)), govAloneServed: cmp(readers(served(born)), readers(served(renG))) };
      }
      const cb = coup(born, 'coup'); const cr = coup(ren, 'coup');
      if (cb && cr && cb.rec && cr.rec) line.pulseCoup = { bornKept: cb.kept, renKept: cr.kept, bornClass: formKindOf(cb.label), renClass: cb.kept ? 'kept' : formKindOf(cr.label), sameLabel: cb.kept ? cr.kept : cb.label === cr.label, readerDiff: cmp(readers(cb.rec), readers(cr.rec)), nonGovForm: nonGovForm(cr.rec), servedNonGovForm: nonGovForm(served(cr.rec)) };
      const eb = coup(born, 'election', { v2: true }); const er = coup(ren, 'election', { v2: true });
      if (eb && er && eb.rec && er.rec) line.electionV2 = { bornKept: eb.kept, renKept: er.kept, nonGovForm: nonGovForm(er.rec), servedNonGovForm: nonGovForm(served(er.rec)), fullNonGovForm: nonGovForm(toPublicSafe(er.rec, { full: true, memberOverrides: null })), readerDiff: cmp(readers(eb.rec), readers(er.rec)) };
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1500) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
