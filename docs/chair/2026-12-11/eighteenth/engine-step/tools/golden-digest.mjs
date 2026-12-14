#!/usr/bin/env node
/**
 * golden-digest.mjs (ENGINE STEP 2, unit 2B; the child of golden-rows.mjs; it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/golden-digest.mjs <tree-root> <out.jsonl>
 *
 * Births THE GENERATOR GOLDEN MASTER'S OWN CORPUS (its 525 configs, `goldenCorpus()` and `keyOf` of the tree's own
 * `tests/helpers/goldenMasterCorpus.js`) FROM THE TREE GIVEN, exactly as `tests/property/generatorGoldenMaster.test.js ::
 * hashFor` births them (the config less `_seed`, no context, the seed, no custom content), and writes per row one JSON
 * line: the row's key, its tier, the golden's own hash (sha256 of the JSON of the whole record, as the test takes it),
 * a digest (sha1 of the JSON) of every field of the record at its top two levels (`key`, and `key.sub` for each field of a
 * top-level plain object; an array is a leaf), and the roster, each row as `<catalogue id or name>|<source>`.
 */
import { writeFileSync, appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const [root, out] = process.argv.slice(2);
const at = (p) => import(pathToFileURL(resolve(root, p)).href);
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
const h = (v) => createHash('sha1').update(JSON.stringify(v) ?? 'undefined').digest('hex').slice(0, 16);
const plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
writeFileSync(out, '');
const t0 = Date.now(); let n = 0;
for (const config of goldenCorpus()) {
  const { _seed, ...cfg } = config;
  const s = generateSettlementPipeline(cfg, null, { seed: _seed, customContent: {} });
  const golden = createHash('sha256').update(JSON.stringify(s)).digest('hex');
  const f = {};
  for (const k of Object.keys(s)) {
    f[k] = h(s[k]);
    if (plain(s[k])) for (const sub of Object.keys(s[k])) f[`${k}.${sub}`] = h(s[k][sub]);
  }
  const roster = (Array.isArray(s.institutions) ? s.institutions : []).map((r) => `${r?.catalogId || r?.name}|${r?.source ?? ''}`);
  appendFileSync(out, JSON.stringify({ key: keyOf(config), tier: config.settType, golden, f, roster }) + '\n');
  n += 1;
}
console.log(`golden-digest: ${n} rows from ${root} in ${Math.round((Date.now() - t0) / 1000)} s -> ${out}`);
