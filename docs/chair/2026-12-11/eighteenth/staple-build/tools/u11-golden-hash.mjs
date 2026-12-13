// u11-golden-hash.mjs (STAPLE BUILD 11): the golden 525 hashed as generatorGoldenMaster hashes them (sha256 of JSON.stringify of the birth), from a tree. Usage: node <this> <tree> <out.json>.
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto';
const [tree, out] = process.argv.slice(2);
const at = (p) => import(pathToFileURL(resolve(tree, p)).href);
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
const o = {};
for (const c of goldenCorpus()) { const { _seed, ...cfg } = c; o[keyOf(c)] = createHash('sha256').update(JSON.stringify(generateSettlementPipeline(cfg, null, { seed: _seed, customContent: {} }))).digest('hex'); }
writeFileSync(out, JSON.stringify(o)); console.log('rows', Object.keys(o).length);
