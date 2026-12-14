#!/usr/bin/env node
/**
 * e155-export-rows.mjs (STAPLE BUILD 2, the cure of E-155 point 4 (b); a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/e155-export-rows.mjs dump <tree-root> <out.json>
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/e155-export-rows.mjs compare <old.json> <new.json>
 *
 * dump: births the 720 of the corpus from the tree given (censusPlan('r2'), as field-digest.mjs births them) and writes,
 * per birth, the export rows of `resourceAnalysis.exports` and the food record's `failedSource`.
 * compare: every export row present in the old dump and absent in the new, by town, old beside new, with the famine's
 * failed source; and every row the new dump adds.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const [mode, a, b] = process.argv.slice(2);
if (mode === 'dump') {
  const at = (p) => import(pathToFileURL(resolve(a, p)).href);
  const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
  const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
  await loadGenerationLawPayloads();
  const out = [];
  for (const row of censusPlan('r2')) {
    const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
    out.push({
      seed: row.seed, tier: s.tier, failed: s.economicState?.foodSecurity?.foodRecord?.failedSource ?? null,
      rows: (s.resourceAnalysis?.exports || []).map((x) => `${x.chain} | ${x.product} | ${x.reason}`),
    });
  }
  writeFileSync(b, JSON.stringify(out));
  console.log(`e155-export-rows: ${out.length} births from ${a} -> ${b}`);
} else if (mode === 'compare') {
  const oldRows = new Map(JSON.parse(readFileSync(a, 'utf8')).map((x) => [x.seed, x]));
  const lines = ['| town | tier | the famine failed | old row (chain, goods, reason) | new |', '|---|---|---|---|---|'];
  let gone = 0; let added = 0;
  for (const y of JSON.parse(readFileSync(b, 'utf8'))) {
    const x = oldRows.get(y.seed);
    for (const r of x.rows.filter((r) => !y.rows.includes(r))) { gone += 1; lines.push(`| ${y.seed} | ${y.tier} | ${y.failed ?? 'none'} | ${r} | not listed |`); }
    for (const r of y.rows.filter((r) => !x.rows.includes(r))) { added += 1; lines.push(`| ${y.seed} | ${y.tier} | ${y.failed ?? 'none'} | not listed | ${r} |`); }
  }
  console.log([`Rows removed: ${gone}. Rows added: ${added}.`, '', ...lines].join('\n'));
} else {
  console.error('usage: e155-export-rows.mjs dump <tree> <out.json> | compare <old.json> <new.json>');
  process.exit(2);
}
