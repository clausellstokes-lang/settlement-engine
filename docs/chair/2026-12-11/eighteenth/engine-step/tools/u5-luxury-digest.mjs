#!/usr/bin/env node
/**
 * u5-luxury-digest.mjs (ENGINE STEP 5, unit 3; it changes nothing under src or tests). Called by `u5-buckets.mjs`.
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/u5-luxury-digest.mjs <tree> <out.jsonl>
 *
 * Births the 720 of the corpus (censusPlan('r2')) in the given tree, from that tree's own src, and writes one line a
 * town: its seed and tier, its two stored trade lists, the entries of each that carry the luxury band by THAT tree's
 * own display reader, and the two lists as that reader prints them. Whether an entry carries the band is asked of the
 * reader itself, so the digest is the same for any tree: an entry is a luxury where a thorp prints none of it and a city
 * prints it (a category error, which neither prints, is none).
 */
import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [treeArg, out] = process.argv.slice(2);
const tree = resolve(treeArg);
const at = (p) => pathToFileURL(join(tree, p)).href;
const { generateSettlementPipeline } = await import(at('src/generators/generateSettlementPipeline.js'));
const { birthConfig, loadGenerationLawPayloads } = await import(at('src/domain/density/densityCreateBoundary.js'));
const { DEFAULT_CONFIG } = await import(at('src/store/configSlice.js'));
const { censusPlan, configOf } = await import(at('tests/components/pageCensusWalk.shared.mjs'));
const { displayTradeList } = await import(at('src/domain/display/tradeListDisplay.js'));
await loadGenerationLawPayloads();

const memo = new Map();
const luxury = (entry) => {
  if (!memo.has(entry)) {
    const thorp = displayTradeList([entry], { tier: 'thorp', institutions: [] });
    const city = displayTradeList([entry], { tier: 'city', institutions: [] });
    memo.set(entry, thorp.length === 0 && city.length === 1);
  }
  return memo.get(entry);
};
const lines = [];
for (const row of censusPlan('r2')) {
  const R = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const ex = (R.economicState?.primaryExports || []).filter((x) => typeof x === 'string');
  const im = (R.economicState?.primaryImports || []).filter((x) => typeof x === 'string');
  lines.push(JSON.stringify({
    seed: row.seed, tier: R.tier, ex, im,
    luxEx: ex.filter(luxury), luxIm: im.filter(luxury),
    printedEx: displayTradeList(ex, R, { side: 'exports' }),
    printedIm: displayTradeList(im, R, { side: 'imports', exports: ex }),
  }));
}
writeFileSync(out, `${lines.join('\n')}\n`);
console.error(`u5-luxury-digest: ${lines.length} towns from ${tree}`);
