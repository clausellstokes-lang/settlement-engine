#!/usr/bin/env node
/**
 * birth-corpus.mjs (FLOWS MEASURE 1, a reader seat; it changes nothing under src or tests).
 *
 * Run from the repository root:
 *   node docs/chair/2026-12-11/eighteenth/flows-measure/tools/birth-corpus.mjs <out.json> [--limit=<n>]
 *
 * THE CORPUS is the repository's own census of towns: the 720 births of
 * tests/components/pageCensusWalk.shared.mjs :: censusPlan('r2') (six sizes; 60 calm and 4 under each of
 * fifteen forced crises, per size), born exactly as scripts/census/page-census.render.census.jsx births them
 * (generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} })
 * after loadGenerationLawPayloads()), with no page rendered. Then the look's two sample towns, born as
 * tests/design/organicSampleTowns.test.jsx :: snapshotOf births them (seeds look-city and look-thorp).
 *
 * It writes one JSON array: per town the fields of the record a supply line reads (the grounds, the houses,
 * the economic state's lines, trade lists, needs and services, the Resources record). `--limit=<n>` keeps every
 * k-th row of the plan (a smoke run).
 */
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';

const out = process.argv[2];
if (!out) { console.error('usage: birth-corpus.mjs <out.json> [--limit=<n>]'); process.exit(2); }
const limitArg = process.argv.find((a) => a.startsWith('--limit='));
const limit = limitArg ? Number(limitArg.slice(8)) : 0;
let plan = censusPlan('r2');
if (limit > 0) plan = plan.filter((_, i) => i % Math.ceil(plan.length / limit) === 0);

/** The fields kept of one born town. */
function keep(s, row) {
  const e = s.economicState || {};
  const c = s.config || {};
  const ra = s.resourceAnalysis || {};
  return {
    seed: row.seed, size: row.size, crisis: row.crisis, look: row.look || false,
    tier: s.tier, route: c.tradeRouteAccess, terrain: c.terrainType, magic: c.magicExists === false ? 0 : (c.priorityMagic ?? 50),
    stressTypes: c.stressTypes || [], intendedStressTypes: c.intendedStressTypes || [],
    nearby: c.nearbyResources || [], nearbyNative: c.nearbyResourcesNative || [], depleted: c.nearbyResourcesDepleted || [],
    nativeDepleted: c.nearbyResourcesNativeDepleted || [],
    institutions: (s.institutions || []).map((i) => ({ name: i.name, catalogId: i.catalogId || null, category: i.category, status: i.status ?? null, condition: i.condition ?? null, source: i.source })),
    econ: {
      activeChains: e.activeChains || [], primaryExports: e.primaryExports || [], primaryImports: e.primaryImports || [],
      necessityImports: e.necessityImports || [], tradeDependencies: e.tradeDependencies || [], localProduction: e.localProduction || [],
      institutionalServices: e.institutionalServices || [], isEntrepot: e.isEntrepot, transit: e.transit ?? null, tradeAccess: e.tradeAccess,
    },
    resourceAnalysis: { availableResources: ra.availableResources, resourceConditions: ra.resourceConditions, resourceChains: ra.resourceChains, exploitation: ra.exploitation, imports: ra.imports, exports: ra.exports, gaps: ra.gaps },
    activeConditions: s.activeConditions || [],
  };
}

const t0 = Date.now();
await loadGenerationLawPayloads();
const towns = [];
for (const row of plan) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  towns.push(keep(s, row));
}
for (const t of [{ settType: 'city', seed: 'look-city' }, { settType: 'thorp', seed: 'look-thorp' }]) {
  const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: t.settType }), null, { seed: t.seed, customContent: {} });
  towns.push(keep(s, { seed: t.seed, size: t.settType, crisis: null, look: true }));
}
writeFileSync(out, JSON.stringify(towns));
console.log(`birth-corpus: ${towns.length} towns in ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${out}`);
