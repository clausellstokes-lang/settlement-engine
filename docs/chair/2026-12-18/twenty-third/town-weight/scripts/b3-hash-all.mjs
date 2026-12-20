// TOWN WEIGHT 2, (b3): every golden corpus row forged and hashed as tests/property/generatorGoldenMaster.test.js hashes it,
// compared with the stored manifest. Run: node docs/chair/2026-12-18/twenty-third/town-weight/scripts/b3-hash-all.mjs <repo root> <out.json>
// Writes no fixture.
import { resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = process.argv[2]; const out = process.argv[3];
const imp = (p) => import(resolve(root, p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { goldenCorpus, keyOf } = await imp('tests/helpers/goldenMasterCorpus.js');
const manifest = JSON.parse(readFileSync(resolve(root, 'tests/fixtures/generator-golden-master.json'), 'utf8'));
const res = {}; const diff = [];
for (const c of goldenCorpus()) {
  const { _seed, ...cfg } = c;
  const h = createHash('sha256').update(JSON.stringify(generateSettlementPipeline(cfg, null, { seed: _seed, customContent: {} }))).digest('hex');
  res[keyOf(c)] = h; if (manifest[keyOf(c)] !== h) diff.push(keyOf(c));
}
writeFileSync(out, JSON.stringify({ diff, res }, null, 1));
console.log('rows', Object.keys(res).length, 'differ from manifest', diff.length);
