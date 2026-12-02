// READER 127-5: MY TWIN, A ROAD OF MY OWN. A record (any tree's birth or save) run through a battery of downstream consumers on
// ONE tree's code (TREE). Pairing the trees: T1 line code x line record (the baseline), T2 tip x tip (the release), T3 tip x
// line record (a saved town opened at the tip), T4 line x tip record (the roll-back), T5 tip x 61c58ed56 record. Per town, per arm,
// a hash of the output with 127's words masked (mask5.mjs, both sides), so any difference is beyond 127's words. With DETAIL=1 the
// masked JSON of every arm is kept for diagnosis. Bundled per tree by bundle.mjs (aiLayer mocked as in every reader bundle).
import { createHash } from 'node:crypto';
import { readFileSync, appendFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { regenNPCsPipeline, regenHistoryPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { dealRareSecrets } from 'TREE/src/generators/people/rareSecrets.js';
import { deriveCrisisCast } from 'TREE/src/domain/crisis/crisisCast.js';
import { crisisHookFor, crisisHooksOf } from 'TREE/src/domain/crisis/crisisHooks.js';
import { collectPlotHooks } from 'TREE/src/domain/dossier/plotHooks.js';
import { collectAllHooks, deriveAllStructuredHooks, deriveEscalationClocks, deriveHookOrigin } from 'TREE/src/domain/hookEscalation.js';
import { buildAccountExport } from 'TREE/src/lib/accountData.js';
import { validateAccountImport, prepareSettlementEntry, ensureNormalizeLoaded } from 'TREE/src/lib/accountImport.js';
import { STRESS_TYPE_MAP } from 'TREE/src/data/stressTypes.js';
import { inferRoleArchetype } from 'TREE/src/domain/worldPulse/npcAgency.js';
import { rosterIdentity, envoyCandidate } from 'TREE/src/domain/worldPulse/envoyCasting.js';
import { npcFacetOf } from 'TREE/src/domain/npc/npcBank.js';
import { classOfRole, holdsOffice } from 'TREE/src/domain/roles/roleClass.js';
import { cardOfficeOf, cardHatsOf } from 'TREE/src/domain/people/cardPowers.js';
import { seatTitleRankOf, isOfficeStandIn } from 'TREE/src/domain/dossier/seatHolder.js';
import { tonightAtTheTable } from 'TREE/src/domain/summary/tonightAtTheTable.js';
import { buildAiGroundingPayload } from 'TREE/src/domain/aiGrounding.js';
import { deriveSystemState } from 'TREE/src/domain/state/deriveSystemState.js';
import { deriveCausalState } from 'TREE/src/domain/causalState.js';
import { searchDossier } from 'TREE/src/domain/dossier/dossierSearch.js';
import { sovereignOf } from 'TREE/src/domain/facts/sovereign.js';
import { extractSettlementFingerprint } from 'TREE/src/lib/structuralFingerprint.js';
import { normalizeSettlement } from 'TREE/src/domain/normalizeSettlement.js';
import { buildViewModel } from 'TREE/src/pdf/lib/viewModel.js';
import { buildFoundryModuleFiles } from 'TREE/src/foundry/moduleBuilder.js';
import { collectWorldBook } from 'TREE/src/utils/generateWorldBook.js';
import { composeTonightSheet } from 'TREE/src/domain/summary/tonightSheet.js';
import { deriveNpcProfile } from 'TREE/src/domain/npcProfile.js';
import { rulingChainOf } from 'TREE/src/domain/dossier/powerStrata.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { mask127 } from '../tools/mask5.mjs';
const ser = (v) => JSON.stringify(v, (k, x) => (x instanceof Map ? [...x] : x instanceof Set ? [...x] : typeof x === 'function' ? undefined : x)) ?? 'undefined';
const H = (v) => createHash('sha256').update(mask127(ser(v))).digest('hex').slice(0, 12);
const clone = (x) => JSON.parse(JSON.stringify(x));
const safe = (f) => { try { return f(); } catch (e) { return { ERR: String(e?.message || e).slice(0, 160) }; } };
const KINDS = Object.keys(STRESS_TYPE_MAP);
const WORDS = ['Elder Priest', 'Elder Priestess', 'priest', 'priestess', 'dean', 'senior priest', 'senior priestess', 'bishop', 'chief priestess', 'reeve', 'overseer', 'granary keeper', 'keeper of the sick', 'peat-master'];
export async function run(rows, out, opts = {}) {
  await loadGenerationLawPayloads(); await ensureNormalizeLoaded();
  const N = { plain: opts.plain ?? 3, hist: opts.hist ?? 2, rare: opts.rare ?? 100 };
  for (const row of rows) {
    const t0 = Date.now(); const line = { id: row.id, arms: {} }; const detail = {};
    const put = (k, v) => { line.arms[k] = H(v); if (opts.detail) detail[k] = mask127(ser(v)); };
    try {
      const town0 = JSON.parse(gunzipSync(readFileSync(row.file)).toString());
      const cfg = town0.config || {};
      put('plain', Array.from({ length: N.plain }, (_, s) => safe(() => regenNPCsPipeline(clone(town0), cfg, { seed: `r5-plain-${s}` }))));
      put('hist', Array.from({ length: N.hist }, (_, s) => safe(() => regenHistoryPipeline(clone(town0), cfg, { seed: `r5-hist-${s}` }))));
      put('rare', Array.from({ length: N.rare }, (_, s) => { const d = safe(() => dealRareSecrets(town0, town0.npcs, town0.relationships, { seed: `r5-rare-${s}` })); return Array.isArray(d) ? d.map((c) => [c.id, c.secret]) : d; }));
      const cast = {}; const chook = {};
      for (const K of KINDS) {
        const casts = safe(() => deriveCrisisCast(town0, [{ type: K, severity: 'major' }], String(town0._seed ?? row.id), { mintTemporary: () => null }));
        cast[K] = casts; const c1 = casts instanceof Map ? casts.get(K) : null;
        chook[K] = safe(() => [crisisHookFor(town0, { type: K, cast: c1 }), crisisHooksOf(town0, { type: K, cast: c1 })]);
      }
      put('cast', cast); put('chook', chook);
      put('hooks', safe(() => { const ph = collectPlotHooks(town0); const all = collectAllHooks(town0); return [ph, all, deriveAllStructuredHooks(town0), deriveEscalationClocks(town0), (Array.isArray(all) ? all : []).map((h) => deriveHookOrigin(String(h?.text ?? h ?? '')))]; }));
      put('io', safe(() => {
        const save = { id: 's1', name: town0.name, settlement: town0, config: cfg, createdAt: '2026-12-02T00:00:00.000Z', updatedAt: '2026-12-02T00:00:00.000Z' };
        const ex = buildAccountExport({ auth: {}, savedSettlements: [save], campaigns: [] });
        const v = validateAccountImport(JSON.stringify(ex));
        const rawEntry = (v?.value?.settlements || v?.settlements || ex.settlements || [])[0];
        const prep = prepareSettlementEntry(rawEntry, { sourceName: 'twin', importedAt: '2026-12-02T00:00:00.000Z', sourceChecksum: 'x', sourceId: 'x' });
        const back = prep?.ok ? buildAccountExport({ auth: {}, savedSettlements: [{ ...save, settlement: prep.entry.settlement || prep.entry }], campaigns: [] }) : prep;
        const strip = (o) => JSON.parse(JSON.stringify(o, (k, x) => (/exportedAt|importedAt|generatedAt|checksum/i.test(k) ? undefined : x)));
        return [v?.ok ?? v?.valid ?? null, strip(prep), strip(back)];
      }));
      put('npcRules', (town0.npcs || []).map((n) => [n.id, safe(() => inferRoleArchetype(n)), classOfRole(n.role), holdsOffice(String(n.role || '')), safe(() => cardOfficeOf(n)), safe(() => seatTitleRankOf(n)), safe(() => isOfficeStandIn(n)), safe(() => rosterIdentity(n)), safe(() => npcFacetOf(n, 'role'))]));
      put('npcPrint', (town0.npcs || []).map((n) => [n.id, safe(() => cardHatsOf(n)), safe(() => deriveNpcProfile(n, town0))]));
      put('envoy', safe(() => envoyCandidate({ tick: 0 }, 's1', town0)));
      put('tonightTable', safe(() => tonightAtTheTable(town0)));
      put('grounding', safe(() => buildAiGroundingPayload(town0)));
      put('system', safe(() => deriveSystemState(town0)));
      put('causal', safe(() => deriveCausalState(town0)));
      put('sovereign', safe(() => sovereignOf(town0)));
      put('fingerprint', safe(() => extractSettlementFingerprint(town0)));
      put('rulingChain', safe(() => rulingChainOf(town0)));
      put('searchNames', (town0.npcs || []).slice(0, 80).map((n) => safe(() => (searchDossier(town0, n.name, {}, {}).groups || []).map((g) => [g.key ?? g.type ?? g.title, (g.objects || []).map((o) => o.id ?? o.key ?? (o.names || []).join('|'))]))));
      for (const w of WORDS) put(`search:${w}`, safe(() => (searchDossier(town0, w, {}, {}).groups || []).map((g) => [g.key ?? g.type ?? g.title, (g.objects || []).map((o) => o.id ?? o.key ?? (o.names || []).join('|'))])));
      const normalized = safe(() => normalizeSettlement(town0));
      const vm = safe(() => buildViewModel({ settlement: normalized }));
      put('pdfvm', vm);
      put('foundry', safe(() => buildFoundryModuleFiles({ settlement: normalized, vm }).pages));
      put('worldBook', safe(() => ['dm', 'player'].map((mode) => collectWorldBook({ settlementIds: ['s1'] }, [{ id: 's1', name: town0.name, settlement: town0 }], { mode }).dossiers)));
      put('tonight', safe(() => [composeTonightSheet(town0), composeTonightSheet(toPublicSafe(town0))]));
    } catch (e) { line.error = String(e?.stack || e).slice(0, 800); }
    line.ms = Date.now() - t0;
    if (opts.detail) line.detail = detail;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
