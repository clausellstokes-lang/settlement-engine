#!/usr/bin/env node
/**
 * staple-dump.mjs (STAPLE MEASURE 1; a reader's measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-measure/tools/staple-dump.mjs <out.jsonl> [limit]
 *
 * ONE pass over the 720 births the engine step's tools use (censusPlan('r2'), the same configs and seeds as
 * engine-step/tools/corpus-dump.mjs). Per birth, one JSON line of the food facts the staple questions read: the land
 * (terrain, route, water kind, resources present and available), the culture (key and, for a blend, its two keys),
 * the food writer's output (the record, the chains, the sources, the stores, the shares), the roster's names, the
 * import lists, the necessity imports, the trade dependencies, and every viability, structural and coherence line
 * that names grain, a mill, bread, a bakery, flour, a staple or food. Scratch output; the tables it feeds are in
 * REPORT.md with the tool that reads them.
 */
import { writeFileSync, appendFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { waterAccessKind } from '../../../../../../src/domain/tradeRouteSemantics.js';
import { availableNativeResourceKeys } from '../../../../../../src/domain/resourceSemantics.js';

const [out, limitArg] = process.argv.slice(2);
const limit = limitArg ? Number(limitArg) : Infinity;
await loadGenerationLawPayloads();
const arr = (v) => (Array.isArray(v) ? v : []);
const FOODY = /grain|\bmills?\b|miller|bread|bak(er|ery)|flour|staple|food|granar|harvest|famine/i;
const text = (x) => (typeof x === 'string' ? x : JSON.stringify(x ?? ''));
const pick = (list) => arr(list).filter((w) => FOODY.test(text(w))).map((w) => (typeof w === 'string' ? w : {
  title: w.title ?? null, category: w.category ?? null, severity: w.severity ?? null, description: w.description ?? w.text ?? w.message ?? null,
  institution: w.institution ?? null, resource: w.resource ?? null, type: w.type ?? null, chain: w.chain ?? null,
  kind: w.kind ?? null, impact: w.impact ?? null, reason: w.reason ?? null,
}));
writeFileSync(out, '');
let n = 0;
for (const row of censusPlan('r2')) {
  if (n >= limit) break;
  const cfg = configOf(row, DEFAULT_CONFIG, birthConfig);
  const s = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
  const c = s.config || {};
  const e = s.economicState || {};
  const fs = e.foodSecurity || {};
  const ev = s.economicViability || {};
  const line = {
    seed: row.seed, crisis: row.crisis, tier: s.tier, population: s.population,
    terrain: c.terrainType ?? null, route: c.tradeRouteAccess ?? null,
    water: waterAccessKind(c.terrainType || 'plains', c.tradeRouteAccess || 'road'),
    nearby: arr(c.nearbyResources), available: availableNativeResourceKeys(c), depleted: arr(c.nearbyResourcesDepleted),
    culture: c.culture ?? null, cultureKey: c.cultureProfileKey ?? null,
    cultureSources: arr(s.culturalIdentity?.sourceKeys), cultureLabel: s.culturalIdentity?.label ?? null,
    stresses: arr(c.stressTypes),
    food: {
      label: fs.label, foodRatio: fs.foodRatio, deficitPct: fs.deficitPct, surplusPct: fs.surplusPct,
      dailyNeed: fs.dailyNeed, dailyProduction: fs.dailyProduction, importCoverage: fs.importCoverage, magicOffset: fs.magicOffset,
      effectiveAgriculture: fs.effectiveAgriculture, activeChains: arr(fs.activeChains), diversityNote: fs.diversityNote,
      storageMonths: fs.storageMonths, importPct: fs.importPct, resilienceScore: fs.resilienceScore,
      prosperityMod: fs.prosperityMod ?? null, record: fs.foodRecord ?? null,
    },
    houses: arr(s.institutions).map((h) => ({ id: h.catalogId ?? null, name: h.name, category: h.category ?? null, status: h.status ?? null })),
    imports: arr(e.primaryImports), exports: arr(e.primaryExports), localProduction: arr(e.localProduction),
    necessityImports: arr(e.necessityImports),
    deps: arr(e.tradeDependencies).map((d) => ({ institution: d.institution, resource: d.resource, severity: d.severity })),
    chains: arr(e.activeChains).map((ch) => ({ id: ch.chainId, status: ch.status, resourceKey: ch.resourceKey ?? null, processing: ch.processingInstitutions ?? null, upstreamMissing: ch.upstreamMissing ?? null })),
    viability: { issues: pick(ev.issues), warnings: pick(ev.warnings), dependencies: pick(ev.dependencies), suggestions: pick(ev.suggestions) },
    raImports: pick(s.resourceAnalysis?.imports), raGaps: pick(s.resourceAnalysis?.gaps),
    structural: pick(s.structuralViolations), structuralSuggestions: pick(s.structuralSuggestions), coherence: pick(s.coherenceNotes),
  };
  appendFileSync(out, JSON.stringify(line) + '\n');
  n += 1;
}
console.log(`staple-dump: ${n} births -> ${out}`);
