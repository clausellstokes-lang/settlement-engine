#!/usr/bin/env node
/**
 * am-staple.mjs (ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/asian-measure/tools/am-staple.mjs <staple-plan.json> [stapleSha]
 *
 * Question (3): the staple's mix for the four Asian-inspired keys BY THE STAPLE LANE'S OWN READER, read by
 * `git show <stapleSha>:src/generators/stapleOf.js` (default 51338672964e4756e3199e828818090548390a2e, the tip of
 * lane/staple-build-2026-12-12 read by name at seating) into a temporary file and imported; never merged. That reader
 * is pure and imports nothing. Each plan row is born on THIS checkout through the pipeline alone (the render's config),
 * and asked as the staple lane's food writer asks it (foodLand.js :: stapleOfLand): culture { key:
 * config.cultureProfileKey }, wet = isWetGround(terrain, availableNativeResourceKeys(config)).
 *   TODAY  the reader as it stands: strict wet ground (a fertile floodplain, riverside, or coastal with marshlands).
 *   (a)    E-150 point 3 (a), computed here and built nowhere: for a rice-leaning key (east_asian, south_asian) wet is
 *          riverside, coastal or plains terrain; hills, forest, mountain and desert stay dry. Every other key keeps
 *          the strict reading.
 *   IF RICE  (steppe and arabic only, the start file's (3)): the mix a rice-leaning key would read on the same ground,
 *          strict and under (a), to show where a rice leaning would land; no such leaning is proposed by this tool.
 * "rice-major" is a birth whose mix gives rice more than bread grain.
 */
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const [planPath, sha = '51338672964e4756e3199e828818090548390a2e'] = process.argv.slice(2);
const readerSrc = execFileSync('git', ['show', `${sha}:src/generators/stapleOf.js`], { cwd: ROOT, encoding: 'utf8' });
const tmp = join(mkdtempSync(join(tmpdir(), 'am-staple-')), 'stapleOf.mjs'); writeFileSync(tmp, readerSrc);
const { stapleMixOf, isWetGround, STAPLE_LEANINGS } = await import(pathToFileURL(tmp).href);
const { generateSettlementPipeline } = await import(resolve(ROOT, 'src/generators/generateSettlementPipeline.js'));
const { birthConfig, loadGenerationLawPayloads } = await import(resolve(ROOT, 'src/domain/density/densityCreateBoundary.js'));
const { DEFAULT_CONFIG } = await import(resolve(ROOT, 'src/store/configSlice.js'));
const { DIALS } = await import(resolve(ROOT, 'tests/components/pageCensusWalk.shared.mjs'));
const { availableNativeResourceKeys } = await import(resolve(ROOT, 'src/domain/resourceSemantics.js'));
const { resolveSettlementCulture } = await import(resolve(ROOT, 'src/domain/resolveCulture.js'));
const KEYS = ['east_asian', 'south_asian', 'steppe', 'arabic'];
const RICE_LEANING = new Set(Object.entries(STAPLE_LEANINGS).filter(([, g]) => g === 'rice').map(([k]) => k));
const WET_A = new Set(['riverside', 'coastal', 'plains']);
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
await loadGenerationLawPayloads();
const rows = []; const keyParts = [];
for (const row of plan) {
  const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.size, ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}), ...(row.over || {}) });
  const s = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
  const culture = resolveSettlementCulture(s); if (!KEYS.includes(culture)) continue;
  const c = s.config || {}; const avail = availableNativeResourceKeys(c); const terrain = c.terrainType;
  const key = c.cultureProfileKey ?? culture; if (key !== culture) keyParts.push(`${row.seed}: resolved ${culture}, config key ${key}`);
  const strict = isWetGround(terrain, avail); const wetA = RICE_LEANING.has(key) ? WET_A.has(terrain) : strict;
  const today = stapleMixOf({ key }, strict); const a = stapleMixOf({ key }, wetA);
  const ifRiceStrict = stapleMixOf({ key: 'south_asian' }, strict); const ifRiceA = stapleMixOf({ key: 'south_asian' }, WET_A.has(terrain));
  rows.push({ seed: row.seed, culture, key, tier: s.tier, terrain, strict, wetA, today, a, ifRiceStrict, ifRiceA, floodplain: avail.includes('fertile_floodplain'), marsh: avail.includes('marshlands'), fresh: !row.seed.startsWith('r2') });
}
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const major = (m) => m.rice > m.bread_grain; const mean = (L, f) => (L.length ? (L.reduce((n, r) => n + f(r).rice, 0) / L.length).toFixed(2) : '-');
const cells = (L, rice) => rice
  ? `${L.length} | ${L.filter((r) => major(r.today)).length} | ${mean(L, (r) => r.today)} | ${L.filter((r) => major(r.a)).length} | ${mean(L, (r) => r.a)}`
  : `${L.length} | ${L.filter((r) => r.strict).length} | ${mean(L, (r) => r.today)} | ${L.filter((r) => major(r.ifRiceStrict)).length} | ${L.filter((r) => major(r.ifRiceA)).length}`;
for (const k of KEYS) {
  const R = rows.filter((r) => r.culture === k); const rice = RICE_LEANING.has(k);
  console.log(`\n## am-staple: ${k} (${rice ? 'leans rice' : 'leans bread grain'}), ${R.length} births (${R.filter((r) => !r.fresh).length} banked, ${R.filter((r) => r.fresh).length} fresh)\n`);
  const head = rice ? '| births | rice-major today | mean rice share today | rice-major under (a) | mean rice share under (a) |' : '| births | on strict wet ground (rice .2 today) | mean rice share today | IF RICE: rice-major, strict | IF RICE: rice-major, under (a) |';
  for (const [by, vals, f] of [['tier', TIERS, (r) => r.tier], ['terrain', [...new Set(R.map((r) => r.terrain))].sort(), (r) => r.terrain]]) {
    console.log(`| ${by} ${head}`); console.log('|---|---|---|---|---|---|');
    for (const v of [...vals, 'all']) { const L = R.filter((r) => v === 'all' || f(r) === v); if (L.length) console.log(`| ${v} | ${cells(L, rice)} |`); }
    console.log('');
  }
  const parts = R.filter((r) => rice && r.strict && !r.wetA);
  if (rice) console.log(`strict wet but dry under (a) (a floodplain or marsh on a terrain (a) calls dry): ${parts.length}${parts.length ? ` (${parts.map((r) => `${r.seed} ${r.terrain}`).join('; ')})` : ''}`);
  for (const f of [false, true]) { const L = R.filter((r) => r.fresh === f); console.log(`${f ? 'fresh' : 'banked'}: ${L.length} births; rice-major today ${L.filter((r) => major(r.today)).length}; under (a) ${L.filter((r) => major(r.a)).length}; on strict wet ground ${L.filter((r) => r.strict).length}`); }
}
console.log(`\nresolved culture and the writer's config key part in ${keyParts.length} births${keyParts.length ? `: ${keyParts.slice(0, 6).join('; ')}` : ''}`);
