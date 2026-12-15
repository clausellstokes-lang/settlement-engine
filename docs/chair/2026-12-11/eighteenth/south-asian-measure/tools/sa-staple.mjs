#!/usr/bin/env node
/**
 * sa-staple.mjs (SOUTH ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-staple.mjs <plan.json>
 *
 * Question (4): the South Asian births of the plan (the same plan sa-render.mjs walks: the banked corpus's 74 and
 * the fresh 66), born through the pipeline alone with the same config, read under the staple rule as ruled (E-143
 * point 5 (B), E-144 point 3; the staple reader's starting figures, staple-measure.mjs): wet ground (strict) is a
 * fertile floodplain available, riverside terrain, or coastal terrain with marshlands; a rice-leaning culture on wet
 * ground reads rice .8 and bread grain .2; on dry ground the land decides and bread grain (for this culture, wheat or
 * millet) is 1. Wide wet adds marshlands anywhere. Prints the mix by tier and terrain, and today's food sources.
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const { generateSettlementPipeline } = await import(resolve(ROOT, 'src/generators/generateSettlementPipeline.js'));
const { birthConfig, loadGenerationLawPayloads } = await import(resolve(ROOT, 'src/domain/density/densityCreateBoundary.js'));
const { DEFAULT_CONFIG } = await import(resolve(ROOT, 'src/store/configSlice.js'));
const { DIALS } = await import(resolve(ROOT, 'tests/components/pageCensusWalk.shared.mjs'));
const { availableNativeResourceKeys } = await import(resolve(ROOT, 'src/domain/resourceSemantics.js'));
const { resolveSettlementCulture } = await import(resolve(ROOT, 'src/domain/resolveCulture.js'));
const plan = JSON.parse(readFileSync(process.argv[2], 'utf8'));
await loadGenerationLawPayloads();
const rows = [];
for (const row of plan) {
  const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.size, ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}), ...(row.over || {}) });
  const s = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
  if (resolveSettlementCulture(s) !== 'south_asian') continue;
  const c = s.config || {}; const avail = availableNativeResourceKeys(c);
  const has = (k) => avail.includes(k);
  const strict = has('fertile_floodplain') || c.terrainType === 'riverside' || (c.terrainType === 'coastal' && has('marshlands'));
  const wide = strict || has('marshlands');
  const fr = s.economicState?.foodSecurity?.foodRecord || {};
  rows.push({ seed: row.seed, tier: s.tier, terrain: c.terrainType, strict, wide, sources: fr.foodSources || [], grainLand: has('grain_fields') || has('fertile_floodplain'), fresh: row.seed.startsWith('sa1') });
}
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
console.log(`## sa-staple over ${rows.length} South Asian births (${rows.filter((r) => !r.fresh).length} banked, ${rows.filter((r) => r.fresh).length} fresh)\n`);
console.log('| tier | births | wet, strict: rice .8, bread grain .2 | dry: bread grain (wheat or millet) 1 | wet, wide | food record names grain or mill today | grain land available |');
console.log('|---|---|---|---|---|---|---|');
for (const t of [...TIERS, 'all']) {
  const L = rows.filter((r) => t === 'all' || r.tier === t);
  console.log(`| ${t} | ${L.length} | ${L.filter((r) => r.strict).length} | ${L.filter((r) => !r.strict).length} | ${L.filter((r) => r.wide).length} | ${L.filter((r) => r.sources.some((x) => x === 'grain' || x === 'mill')).length} | ${L.filter((r) => r.grainLand).length} |`);
}
console.log('\n| terrain | births | wet, strict | dry |'); console.log('|---|---|---|---|');
for (const ter of [...new Set(rows.map((r) => r.terrain))].sort()) { const L = rows.filter((r) => r.terrain === ter); console.log(`| ${ter} | ${L.length} | ${L.filter((r) => r.strict).length} | ${L.filter((r) => !r.strict).length} |`); }
console.log('\n| banked or fresh | births | wet, strict | dry |'); console.log('|---|---|---|---|');
for (const f of [false, true]) { const L = rows.filter((r) => r.fresh === f); console.log(`| ${f ? 'fresh (sa1)' : 'banked (r2)'} | ${L.length} | ${L.filter((r) => r.strict).length} | ${L.filter((r) => !r.strict).length} |`); }
const src = {}; for (const r of rows) for (const x of r.sources) src[x] = (src[x] || 0) + 1;
console.log(`\nfood sources named today (births naming each): ${JSON.stringify(src)}; naming none: ${rows.filter((r) => !r.sources.length).length}`);
