// u8-peek.mjs (STAPLE BUILD 8; it changes nothing under src or tests): PEEK='<function body over s and seed>' node <this> <tree> <seed...>.
// Births each named seed (the 720's or 'golden:<key>') in the tree and prints what the body returns.
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const [tree, ...seeds] = process.argv.slice(2);
const at = (p) => import(pathToFileURL(resolve(tree, p)).href);
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
await loadGenerationLawPayloads();
const plan = new Map(censusPlan('r2').map((r) => [r.seed, r])); const golden = new Map(goldenCorpus().map((g) => [`golden:${keyOf(g)}`, g]));
const birth = (seed) => { if (seed.startsWith('golden:')) { const { _seed: grain, ...cfg } = golden.get(seed); return generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} }); } return generateSettlementPipeline(configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} }); };
const fn = new Function('s', 'seed', process.env.PEEK);
for (const seed of seeds) { const s = birth(seed); console.log('==', seed); console.log(fn(s, seed)); }
