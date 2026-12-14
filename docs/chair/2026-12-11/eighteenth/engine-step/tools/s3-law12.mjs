#!/usr/bin/env node
/**
 * s3-law12.mjs (ENGINE STEP 3; a measure, it changes nothing): LAW 12'S COUNTS OVER THE 720 OF `censusPlan('r2')`, read in
 * one tree, by label (plain: a name the goods' table does not resolve; `wantRefused`; any other label) and by list (a name
 * on the import list, on the export list), with the owner's city `r2r-town-0` apart.
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/s3-law12.mjs <tree> <out.json>
 *
 * Run once per tree (old beside new); each tree births with its own src.
 */
import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [treeArg, out] = process.argv.slice(2);
const TREE = resolve(treeArg);
const imp = (f) => import(pathToFileURL(join(TREE, f)).href);
const { law12 } = await imp('src/domain/supply/supplyLaws.js');
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
const { censusPlan, configOf } = await imp('tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const tally = { towns: 0, imports: {}, exports: {} };
let city = null;
for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  tally.towns += 1;
  const imps = new Set(s?.economicState?.primaryImports || []);
  const breaches = law12(s);
  const mine = { imports: {}, exports: {}, names: [] };
  for (const b of breaches) {
    const list = imps.has(b.thing) ? 'imports' : 'exports';
    const label = b.label || 'plain';
    tally[list][label] = (tally[list][label] || 0) + 1;
    mine[list][label] = (mine[list][label] || 0) + 1;
    mine.names.push(`${list}: ${b.thing} (${label})`);
  }
  if (row.seed === 'r2r-town-0') city = mine;
}
writeFileSync(out, JSON.stringify({ tree: TREE, tally, city }, null, 2));
console.log(`s3-law12: ${tally.towns} towns -> ${out}`);
