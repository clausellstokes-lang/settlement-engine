#!/usr/bin/env node
/**
 * field-digest.mjs (ENGINE STEP 1, unit 1 (e); the child of field-proof.mjs; it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/field-digest.mjs <tree-root> <out.jsonl>
 *
 * Births the 720 of the corpus FROM THE TREE GIVEN (its own src and its own corpus plan, censusPlan('r2'), as the account
 * lane's a3-run.mjs births them) and writes per birth one JSON line: the seed and a digest (sha1 of the JSON) of every
 * field of the stored record at its top two levels: `key` for each top-level field, and `key.sub` for each field of a
 * top-level field that is a plain object. An array is a leaf. Beside the digests (unit 2): the roster, each row as
 * `<catalogue id or name>|<source>`, and the account's grounds as the tree's own adapter reads them, for
 * `u2-rosters.mjs`.
 */
import { writeFileSync, appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const [root, out] = process.argv.slice(2);
const at = (p) => import(pathToFileURL(resolve(root, p)).href);
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
const { supplyTownInputs } = await at('src/domain/supply/supplyTownInputs.js');
await loadGenerationLawPayloads();
const h = (v) => createHash('sha1').update(JSON.stringify(v) ?? 'undefined').digest('hex').slice(0, 16);
const plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
writeFileSync(out, '');
const t0 = Date.now(); let n = 0;
for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const f = {};
  for (const k of Object.keys(s)) {
    f[k] = h(s[k]);
    if (plain(s[k])) for (const sub of Object.keys(s[k])) f[`${k}.${sub}`] = h(s[k][sub]);
  }
  const roster = (Array.isArray(s.institutions) ? s.institutions : []).map((r) => `${r?.catalogId || r?.name}|${r?.source ?? ''}`);
  const grounds = supplyTownInputs(s).input.grounds.map((g) => g.key);
  appendFileSync(out, JSON.stringify({ seed: row.seed, tier: s.tier, f, roster, grounds }) + '\n');
  n += 1;
}
console.log(`field-digest: ${n} births from ${root} in ${Math.round((Date.now() - t0) / 1000)} s -> ${out}`);
