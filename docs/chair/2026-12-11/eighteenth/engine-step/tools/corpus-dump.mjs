#!/usr/bin/env node
/**
 * corpus-dump.mjs (ENGINE STEP MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/corpus-dump.mjs <out.jsonl> [limit]
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/corpus-dump.mjs <out.jsonl> city   (the look's sample city alone, as a3-run.mjs births it)
 *
 * ONE pass over the corpus as the account lane's a3-run.mjs births it (censusPlan('r2'), the same configs and seeds),
 * with the pipeline's onStep hook. Per birth, one JSON line: the two lists as they stood after each step that moved
 * them (so a label's first step is known), the record's supply fields, the account's input and output, the twelve
 * laws' breaches, and the time of the birth and of the account (adapter + account + laws) apart. The row tools
 * (m5-makers.mjs and the others) read this file; it is scratch and is not pinned (the tables it feeds are).
 */
import { writeFileSync, appendFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { supplyTownInputs } from '../../../../../../src/domain/supply/supplyTownInputs.js';
import { supplyAccount } from '../../../../../../src/domain/supply/supplyAccount.js';
import { supplyLaws } from '../../../../../../src/domain/supply/supplyLaws.js';

const [out, limitArg] = process.argv.slice(2);
const cityOnly = limitArg === 'city';
const limit = cityOnly ? 1 : limitArg ? Number(limitArg) : Infinity;
await loadGenerationLawPayloads();
const arr = (v) => (Array.isArray(v) ? v : []);
writeFileSync(out, '');
let n = 0; let birthNs = 0n; let accountNs = 0n;
for (const row of (cityOnly ? [{ seed: 'look-city', city: true }] : censusPlan('r2'))) {
  if (n >= limit) break;
  const steps = []; let pi = '[]', pe = '[]';
  const onStep = (name, ctx) => {
    const i = JSON.stringify(arr(ctx.economicState?.primaryImports)), e = JSON.stringify(arr(ctx.economicState?.primaryExports));
    if (i !== pi || e !== pe) { steps.push({ step: name, imports: JSON.parse(i), exports: JSON.parse(e) }); pi = i; pe = e; }
  };
  const cfg = row.city ? birthConfig({ ...DEFAULT_CONFIG, settType: 'city' }) : configOf(row, DEFAULT_CONFIG, birthConfig);
  const t0 = process.hrtime.bigint();
  const s = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {}, onStep });
  const t1 = process.hrtime.bigint();
  const { input, unresolved } = supplyTownInputs(s);
  const a = supplyAccount(input);
  const laws = supplyLaws(s, a);
  const t2 = process.hrtime.bigint();
  birthNs += t1 - t0; accountNs += t2 - t1;
  const e = s.economicState || {};
  const final = { imports: arr(e.primaryImports), exports: arr(e.primaryExports) };
  if (JSON.stringify(final) !== JSON.stringify(steps.at(-1) ? { imports: steps.at(-1).imports, exports: steps.at(-1).exports } : { imports: [], exports: [] })) steps.push({ step: 'AFTER', ...final });
  const line = {
    seed: row.seed, tier: s.tier, route: s.config?.tradeRouteAccess, stress: [...arr(s.config?.stressTypes), ...arr(s.config?.intendedStressTypes)],
    terrain: s.config?.terrainType ?? null, nearby: arr(s.config?.nearbyResources), culture: s.config?.culture ?? null,
    steps, imports: final.imports, exports: final.exports,
    necessityImports: arr(e.necessityImports), transit: e.transit ?? null, localProduction: arr(e.localProduction),
    services: arr(e.institutionalServices),
    chains: arr(e.activeChains).map((c) => ({ id: c.chainId, status: c.status, outputs: c.outputs, exportable: c.exportable, entrepot: c.entrepot, dependency: c.dependency ?? null, upstreamMissing: c.upstreamMissing ?? null, resourceKey: c.resourceKey, resourceCondition: c.resourceCondition, processing: c.processingInstitutions, magicNote: c.magicNote ?? null, upstreamNote: c.upstreamNote ?? null })),
    food: e.foodSecurity?.foodRecord ?? null,
    deps: arr(e.tradeDependencies).map((d) => ({ institution: d.institution, resource: d.resource, severity: d.severity })),
    houses: arr(s.institutions).map((h) => ({ id: h.catalogId ?? null, name: h.name, source: h.source ?? null, status: h.status ?? null })),
    raImports: arr(s.resourceAnalysis?.imports).length,
    input, unresolved,
    account: { imports: a.imports, exports: a.exports, houses: Object.fromEntries(Object.entries(a.houses).map(([k, h]) => [k, { state: h.state, cause: h.cause, marks: h.marks, needs: h.needs.map((x) => ({ goods: x.goods, met: x.met, wins: x.wins, use: x.use, want: x.want, causes: x.causes })) }])), goods: a.goods, grounds: a.grounds, causes: a.causes },
    laws,
  };
  appendFileSync(out, JSON.stringify(line) + '\n');
  n += 1;
}
console.log(`corpus-dump: ${n} births; birth ${(Number(birthNs) / 1e9).toFixed(1)} s; account+adapter+laws ${(Number(accountNs) / 1e9).toFixed(1)} s -> ${out}`);
