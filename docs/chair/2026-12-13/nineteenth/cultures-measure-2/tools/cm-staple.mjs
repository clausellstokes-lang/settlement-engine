#!/usr/bin/env node
/**
 * cm-staple.mjs (CULTURES MEASURE 2; a measure, it changes nothing under src or tests). ASIAN MEASURE 1's am-staple.mjs
 * for the maize-leaning key.
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-2/tools/cm-staple.mjs <staple-plan.json> [stapleSha]
 *
 * Question (3), the Mesoamerican-inspired culture's staple, BY THE STAPLE LANE'S OWN READER, read by
 * `git show <stapleSha>:src/generators/stapleOf.js` (default aafac7e6ac67aa9fa16f80c1ffb759509a377646, the tip of
 * lane/staple-build-2026-12-12 read by name at this seat's seating) into a temporary file and imported; never merged.
 * Each plan row is born on THIS checkout through the pipeline alone (the render's config) and asked as the staple
 * lane's food writer asks it (foodLand.js :: stapleOfLand): culture { key: config.cultureProfileKey }, wet =
 * isWetGround(terrain, availableNativeResourceKeys(config)), the strict reading every key but the rice-leaning two keeps.
 * Its mix by terrain and by tier: maize's share, and the ground's other grain (rice on wet ground, bread grain on dry).
 * Then what the staple lane's U5 plan (its STATE's RESUME PLAN step 5) would key on that mix: the huller as a required
 * row where rice is above 0, and the mill and the Bakers by the bread share.
 */
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const [planPath, sha = 'aafac7e6ac67aa9fa16f80c1ffb759509a377646'] = process.argv.slice(2);
const readerSrc = execFileSync('git', ['show', `${sha}:src/generators/stapleOf.js`], { cwd: ROOT, encoding: 'utf8' });
const tmp = join(mkdtempSync(join(tmpdir(), 'cm-staple-')), 'stapleOf.mjs'); writeFileSync(tmp, readerSrc);
const { stapleMixOf, isWetGround, STAPLE_LEANINGS } = await import(pathToFileURL(tmp).href);
const { generateSettlementPipeline } = await import(resolve(ROOT, 'src/generators/generateSettlementPipeline.js'));
const { birthConfig, loadGenerationLawPayloads } = await import(resolve(ROOT, 'src/domain/density/densityCreateBoundary.js'));
const { DEFAULT_CONFIG } = await import(resolve(ROOT, 'src/store/configSlice.js'));
const { DIALS } = await import(resolve(ROOT, 'tests/components/pageCensusWalk.shared.mjs'));
const { availableNativeResourceKeys } = await import(resolve(ROOT, 'src/domain/resourceSemantics.js'));
const { resolveSettlementCulture } = await import(resolve(ROOT, 'src/domain/resolveCulture.js'));
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
await loadGenerationLawPayloads();
const rows = []; const parts = [];
for (const row of plan) {
  const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.size, ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}), ...(row.over || {}) });
  const s = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
  const culture = resolveSettlementCulture(s); if (culture !== 'mesoamerican') continue;
  const c = s.config || {}; const avail = availableNativeResourceKeys(c); const terrain = c.terrainType;
  const key = c.cultureProfileKey ?? culture; if (key !== culture) parts.push(`${row.seed}: resolved ${culture}, config key ${key}`);
  const wet = isWetGround(terrain, avail); const mix = stapleMixOf({ key }, wet);
  const institutions = (s.institutions || []).map((h) => h.name);
  rows.push({ seed: row.seed, tier: s.tier, terrain, wet, mix, fresh: !row.seed.startsWith('r2'), floodplain: avail.includes('fertile_floodplain'), marsh: avail.includes('marshlands'), mill: institutions.some((n) => /\bmills?\b/i.test(n) && !/lumber|saw|paper|fulling|ore|stamp|powder/i.test(n)), bakers: institutions.some((n) => /baker/i.test(n)) });
}
console.log(`## cm-staple: mesoamerican (STAPLE_LEANINGS.mesoamerican = ${STAPLE_LEANINGS.mesoamerican}), ${rows.length} births (${rows.filter((r) => !r.fresh).length} banked, ${rows.filter((r) => r.fresh).length} fresh), the reader at ${sha.slice(0, 10)}\n`);
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const cell = (L) => `${L.length} | ${L.filter((r) => r.mix.maize >= 0.8).length} | ${L.filter((r) => r.mix.rice > 0).length} | ${L.filter((r) => r.mix.bread_grain > 0).length} | ${L.filter((r) => r.mix.maize === 1).length} | ${L.filter((r) => r.mill).length} | ${L.filter((r) => r.bakers).length}`;
for (const [by, vals, f] of [['tier', TIERS, (r) => r.tier], ['terrain', [...new Set(rows.map((r) => r.terrain))].sort(), (r) => r.terrain]]) {
  console.log(`| ${by} | births | maize .8 or more | rice above 0 (wet ground: the huller's row under U5) | bread grain above 0 (dry ground: the mill and Bakers by the bread share under U5) | maize 1 | a grain mill in the roster today | Bakers in the roster today |`);
  console.log('|---|---|---|---|---|---|---|---|');
  for (const v of [...vals, 'all']) { const L = rows.filter((r) => v === 'all' || f(r) === v); if (L.length) console.log(`| ${v} | ${cell(L)} |`); }
  console.log('');
}
const mixes = {}; for (const r of rows) { const k = JSON.stringify(r.mix); mixes[k] = (mixes[k] || 0) + 1; }
console.log(`- the mixes: ${Object.entries(mixes).map(([k, n]) => `${k} ${n}`).join('; ')}`);
const wetRows = rows.filter((r) => r.wet);
console.log(`- on strict wet ground: ${wetRows.length} (riverside ${wetRows.filter((r) => r.terrain === 'riverside').length}; a floodplain on other terrain ${wetRows.filter((r) => r.terrain !== 'riverside' && r.floodplain).length}; coastal with marshlands ${wetRows.filter((r) => r.terrain === 'coastal' && r.marsh).length}): ${wetRows.slice(0, 12).map((r) => `${r.seed} ${r.terrain}`).join('; ')}`);
for (const fr of [false, true]) { const L = rows.filter((r) => r.fresh === fr); console.log(`- ${fr ? 'fresh' : 'banked'}: ${L.length} births; rice above 0 ${L.filter((r) => r.mix.rice > 0).length}; bread grain above 0 ${L.filter((r) => r.mix.bread_grain > 0).length}`); }
console.log(`- resolved culture and the writer's config key part in ${parts.length} births${parts.length ? `: ${parts.slice(0, 6).join('; ')}` : ''}`);
