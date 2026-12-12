#!/usr/bin/env node
/**
 * c1-run.mjs (SUPPLY CHECK 1; a reader's measure: it changes nothing under src, tests or scripts).
 *
 *   node docs/chair/2026-12-11/eighteenth/supply-check/tools/c1-run.mjs <out.jsonl>
 *
 * THE ONE RUN. Births the census's 720 towns exactly as the account lane's `a3-run.mjs corpus` does (censusPlan('r2'),
 * configOf, birthConfig, the same seed), reads each record through the adapter, runs the account and the twelve laws,
 * and writes ONE JSON line per town: the input, the whole account, the breaches, and the slice of the stored record the
 * rows measure against (the trade lists as stored, the trade needs, the lines, the houses by name and id, the place's
 * terrain, route and native grounds, the food record's band). The first line is a head: the two tables' sha256. Every
 * count of this seat is taken from that file by the tools beside this one; the file stands OUTSIDE the repository.
 */
import { writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { supplyTownInputs } from '../../../../../../src/domain/supply/supplyTownInputs.js';
import { supplyAccount } from '../../../../../../src/domain/supply/supplyAccount.js';
import { supplyLaws } from '../../../../../../src/domain/supply/supplyLaws.js';

const [out] = process.argv.slice(2);
if (!out) throw new Error('usage: c1-run.mjs <out.jsonl>');
await loadGenerationLawPayloads();
const sha = (p) => createHash('sha256').update(readFileSync(new URL(`../../../../../../${p}`, import.meta.url))).digest('hex');
const arr = (v) => (Array.isArray(v) ? v : []);
const lines = [JSON.stringify({ head: true, tables: { 'src/data/supplyGoods.js': sha('src/data/supplyGoods.js'), 'src/data/supplyRecipes.js': sha('src/data/supplyRecipes.js') }, at: new Date().toISOString() })];
for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const { input, unresolved } = supplyTownInputs(s);
  const account = supplyAccount(input);
  const laws = supplyLaws(s, account);
  const e = s.economicState || {};
  const c = s.config || {};
  const fr = e.foodSecurity?.foodRecord || {};
  lines.push(JSON.stringify({
    seed: row.seed, size: row.size, crisis: row.crisis, tier: s.tier, population: s.population,
    input, unresolved, account, laws,
    record: {
      primaryImports: arr(e.primaryImports), primaryExports: arr(e.primaryExports), necessityImports: arr(e.necessityImports),
      isEntrepot: e.isEntrepot ?? null,
      tradeDependencies: arr(e.tradeDependencies).map((d) => ({ institution: d?.institution, resource: d?.resource, severity: d?.severity })),
      activeChains: arr(e.activeChains).map((l) => ({
        chainId: l?.chainId, label: l?.label, resourceKey: l?.resourceKey ?? null, resourceCondition: l?.resourceCondition ?? null,
        resourceActive: l?.resourceActive ?? null, resourceInputKey: l?.resourceInputKey ?? null, processingInstitutions: arr(l?.processingInstitutions),
        outputs: arr(l?.outputs), exportable: l?.exportable ?? null, status: l?.status ?? null, substituteActive: !!l?.substituteActive,
        resourceDepleted: !!l?.resourceDepleted, magicNote: !!l?.magicNote, externalMillNote: !!l?.externalMillNote, entrepotNote: !!l?.entrepotNote,
      })),
      institutions: arr(s.institutions).map((i) => ({ name: i?.name, catalogId: i?.catalogId ?? null, category: i?.category ?? null, source: i?.source ?? null })),
      config: {
        terrainType: c.terrainType ?? null, tradeRouteAccess: c.tradeRouteAccess ?? null, culture: c.culture ?? null,
        nearbyResourcesNative: arr(c.nearbyResourcesNative), nearbyResourcesNativeDepleted: arr(c.nearbyResourcesNativeDepleted),
        stressTypes: arr(c.stressTypes), intendedStressTypes: arr(c.intendedStressTypes), magicExists: c.magicExists ?? null,
      },
      food: { band: fr.band ?? null, growsMoreThanEats: fr.growsMoreThanEats ?? null, foodSources: arr(fr.foodSources), grownPct: fr.grownPct ?? null, normalImportPct: fr.normalImportPct ?? null },
    },
  }));
}
writeFileSync(out, lines.join('\n') + '\n');
console.log(`c1-run: ${lines.length - 1} towns -> ${out}`);
