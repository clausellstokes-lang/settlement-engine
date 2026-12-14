#!/usr/bin/env node
/**
 * step1b-mill-measure.mjs (STAPLE BUILD 3, STEP 1b of N-5 point 5; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/step1b-mill-measure.mjs dump <tree-root> <out.json>
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/step1b-mill-measure.mjs compare <old.json> <new.json>
 *
 * dump: births the 720 (censusPlan('r2')) and the golden corpus's village|germanic|coastal|port from the tree given and
 * writes, per birth: the staple's need (where stored), the mill rows on the roster, the food record's figures (need,
 * production, imports, magic, the gap and its share, the grown, import and magic shares, the surplus), the band and
 * label, and the viability summary.
 * compare: every birth whose roster lost a mill row or whose staple reads a substitute in the new dump, old beside new.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const [mode, a, b] = process.argv.slice(2);
const GOLDEN = 'village|germanic|coastal|port|civilized|golden-master-v3';
const MILL = /\bmill\b|mills \(|external mill/i;
const SAW = /sawmill/i;

function rowOf(seed, s) {
  const fs = s.economicState?.foodSecurity || {};
  const rec = fs.foodRecord || {};
  return {
    seed, tier: s.tier, need: rec.staple?.need ?? null, substitute: rec.staple?.substitute ?? null,
    mills: (s.institutions || []).map((i) => i.name).filter((n) => MILL.test(n) && !SAW.test(n)),
    sources: rec.foodSources || [], dailyNeed: fs.dailyNeed, dailyProduction: fs.dailyProduction,
    importCoverage: fs.importCoverage, magicOffset: fs.magicOffset, deficit: fs.deficit, deficitPct: fs.deficitPct,
    grownPct: rec.grownPct, normalImportPct: rec.normalImportPct, magicPct: rec.magicPct, gapPct: rec.gapPct,
    surplusPct: rec.surplusPct, band: rec.band, label: fs.label, storageMonths: fs.storageMonths,
    effectiveAgriculture: fs.effectiveAgriculture, summary: s.economicViability?.summary ?? null,
  };
}

if (mode === 'dump') {
  const at = (p) => import(pathToFileURL(resolve(a, p)).href);
  const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
  const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
  const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
  await loadGenerationLawPayloads();
  const out = [];
  for (const row of censusPlan('r2')) {
    out.push(rowOf(row.seed, generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} })));
  }
  const g = goldenCorpus().find((each) => keyOf(each) === GOLDEN);
  const { _seed: grain, ...cfg } = g;
  out.push(rowOf(`golden:${GOLDEN}`, generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} })));
  writeFileSync(b, JSON.stringify(out));
  console.log(`step1b: ${out.length} births from ${a} -> ${b}`);
} else if (mode === 'compare') {
  const old = new Map(JSON.parse(readFileSync(a, 'utf8')).map((x) => [x.seed, x]));
  const rows = JSON.parse(readFileSync(b, 'utf8'));
  const form = (t) => String(t || '').replace(/\d+(\.\d+)?/g, 'N').slice(0, 60);
  const L = ['| birth | tier | need | mills, old -> new | production, old -> new | covered (grown+import+magic %), old -> new | gap %, old -> new | band, old -> new | summary form, old -> new |', '|---|---|---|---|---|---|---|---|---|'];
  let n = 0; let moved = 0; let formMoved = 0; let bandMoved = 0;
  for (const y of rows) {
    const x = old.get(y.seed);
    const lost = x.mills.length > y.mills.length;
    if (!(lost || y.need === 'substitute' || y.seed.startsWith('golden:'))) continue;
    n += 1;
    const cov = (r) => `${r.grownPct}+${r.normalImportPct}+${r.magicPct}`;
    const gapMoved = x.gapPct !== y.gapPct || x.dailyProduction !== y.dailyProduction;
    if (gapMoved) moved += 1;
    if (form(x.summary) !== form(y.summary)) formMoved += 1;
    if (x.band !== y.band) bandMoved += 1;
    L.push(`| ${y.seed} | ${y.tier} | ${y.need}${y.substitute ? ` (${y.substitute})` : ''} | ${x.mills.join('+') || 'none'} -> ${y.mills.join('+') || 'none'} | ${x.dailyProduction} -> ${y.dailyProduction} | ${cov(x)} -> ${cov(y)} | ${x.gapPct} -> ${y.gapPct} | ${x.band} -> ${y.band} | ${form(x.summary)} -> ${form(y.summary)} |`);
  }
  console.log(`births: ${n}; production or gap moved: ${moved}; band moved: ${bandMoved}; summary form moved: ${formMoved}\n`);
  console.log(L.join('\n'));
} else {
  console.error('usage: step1b-mill-measure.mjs dump <tree> <out.json> | compare <old.json> <new.json>');
  process.exit(2);
}
