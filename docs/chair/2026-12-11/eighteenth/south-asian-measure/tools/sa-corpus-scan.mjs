#!/usr/bin/env node
/**
 * sa-corpus-scan.mjs (SOUTH ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-corpus-scan.mjs <out.json> [prefix]
 *
 * Births the census plan (censusPlan(prefix), default 'r2', the banked 720) through the pipeline alone and writes,
 * per birth, its seed, size, crisis, resolved culture, terrain and tier. The South Asian rows of it are the plan the
 * render tool (sa-render.census.jsx) walks.
 */
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { resolveSettlementCulture } from '../../../../../../src/domain/resolveCulture.js';

const [out, prefix = 'r2'] = process.argv.slice(2);
await loadGenerationLawPayloads();
const rows = [];
for (const row of censusPlan(prefix)) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  rows.push({ ...row, culture: resolveSettlementCulture(s), terrain: s.config?.terrainType ?? null, tier: s.tier, route: s.config?.tradeRouteAccess ?? null });
}
writeFileSync(out, JSON.stringify(rows));
const by = {};
for (const r of rows) by[r.culture] = (by[r.culture] || 0) + 1;
console.log(`sa-corpus-scan: ${rows.length} births, by culture ${JSON.stringify(by)} -> ${out}`);
