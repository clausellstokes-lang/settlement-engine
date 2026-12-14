#!/usr/bin/env node
/**
 * step1b-substitute-gaps.mjs (STAPLE BUILD 3, STEP 1b of N-5 point 5 (b); a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/step1b-substitute-gaps.mjs <tree-root>
 *
 * Births the 720 (censusPlan('r2')) and the golden corpus's village|germanic|coastal|port from the tree given and prints
 * every place whose stored staple reads a substitute while its food leaves a share of its need uncovered (the writer's
 * deficit in pounds above zero), beside the reader's own test: the land read's grown share of the need it feeds itself
 * in whole per cent, which must read 100 or more (stapleOf.js, test (iii)), with the year's own figures and the stresses.
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const [tree] = process.argv.slice(2);
const at = (p) => import(pathToFileURL(resolve(tree, p)).href);
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
const { foodLandOf } = await at('src/generators/foodLand.js');
await loadGenerationLawPayloads();
const GOLDEN = 'village|germanic|coastal|port|civilized|golden-master-v3';
const births = censusPlan('r2').map((row) => [row.seed, () => generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} })]);
const g = goldenCorpus().find((each) => keyOf(each) === GOLDEN);
const { _seed: grain, ...cfg } = g;
births.push([`golden:${GOLDEN}`, () => generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} })]);
const L = ['| birth | tier | substitute | the reader\'s test: land grows, whole % | this year: grown + import + magic % | uncovered, lb of need | gap % (record) | band | stresses | summary |', '|---|---|---|---|---|---|---|---|---|---|'];
let subs = 0; let n = 0;
for (const [seed, birth] of births) {
  const s = birth();
  const fs = s.economicState?.foodSecurity || {};
  const rec = fs.foodRecord || {};
  if (rec.staple?.need !== 'substitute') continue;
  subs += 1;
  if (!(Number(fs.deficit) > 0)) continue;
  n += 1;
  const land = foodLandOf(s.tier, s.institutions, s.config, s.config.tradeRouteAccess);
  const stresses = s.config.stressTypes || (s.config.stressType ? [s.config.stressType] : []);
  L.push(`| ${seed} | ${s.tier} | ${rec.staple.substitute} | ${Math.round(100 * land.grownShareOfNeed)} | ${rec.grownPct} + ${rec.normalImportPct} + ${rec.magicPct} | ${fs.deficit} of ${fs.dailyNeed} | ${rec.gapPct} | ${rec.band} | ${stresses.join(', ') || 'none'} | ${s.economicViability?.summary ?? ''} |`);
}
console.log(`substitute places: ${subs}; with an uncovered share above zero: ${n}\n`);
console.log(L.join('\n'));
