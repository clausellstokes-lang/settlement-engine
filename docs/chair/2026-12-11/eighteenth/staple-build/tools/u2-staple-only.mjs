#!/usr/bin/env node
/**
 * u2-staple-only.mjs (STAPLE BUILD 1, unit U2; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u2-staple-only.mjs <tree-root> <base.jsonl>
 *
 * Births the 720 from the tree given and strikes `economicState.foodSecurity.foodRecord.staple` from each; then digests
 * `economicState` exactly as the engine step's field-digest.mjs does and compares it with the base's digest. Equal in
 * every birth means the staple is the only thing the unit moved. Then prints the stored staple's tallies by tier.
 */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const [root, baseFile] = process.argv.slice(2);
const at = (p) => import(pathToFileURL(resolve(root, p)).href);
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();
const h = (v) => createHash('sha1').update(JSON.stringify(v) ?? 'undefined').digest('hex').slice(0, 16);
const base = new Map(readFileSync(baseFile, 'utf8').trim().split('\n').map((l) => { const x = JSON.parse(l); return [x.seed, x]; }));
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const tally = Object.fromEntries(TIERS.map((t) => [t, []]));
let equal = 0; let n = 0; let missing = 0; const differ = [];
for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const rec = s.economicState?.foodSecurity?.foodRecord;
  if (!rec?.staple) missing += 1; else tally[s.tier].push(rec.staple);
  if (rec) delete rec.staple;
  n += 1;
  if (h(s.economicState) === base.get(row.seed)?.f?.economicState) equal += 1; else differ.push(row.seed);
}
console.log(`births ${n}; economicState equal to the base with the staple struck: ${equal}; differ: ${differ.length}${differ.length ? ` (${differ.slice(0, 5).join(', ')})` : ''}; no staple stored: ${missing}`);
console.log('| tier | births | need farmed | need bought | need substitute (fish / livestock / game) | some rice | mostly rice | some maize | bread 0 | short 0 / 1 / 2 / 3 | lean |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|');
for (const t of TIERS) {
  const L = tally[t]; const c = (f) => L.filter(f).length;
  const by = (k) => c((x) => x.need === 'substitute' && x.substitute === k);
  console.log(`| ${t} | ${L.length} | ${c((x) => x.need === 'farmed')} | ${c((x) => x.need === 'bought')} | ${c((x) => x.need === 'substitute')} (${by('fish')} / ${by('livestock')} / ${by('game')}) | ${c((x) => x.mix.rice > 0)} | ${c((x) => x.mix.rice >= 0.5)} | ${c((x) => x.mix.maize > 0)} | ${c((x) => x.mix.bread_grain === 0)} | ${[0, 1, 2, 3].map((k) => c((x) => x.short === k)).join(' / ')} | ${c((x) => x.lean)} |`);
}
