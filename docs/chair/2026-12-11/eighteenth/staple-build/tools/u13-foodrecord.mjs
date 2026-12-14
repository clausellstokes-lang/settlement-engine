// u13-foodrecord.mjs (STAPLE BUILD 13; changes nothing): for the four births whose foodways line moves, the whole food
// security record's sha256 with the line set aside. Usage: node u13-foodrecord.mjs <tree>
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { createHash } from 'node:crypto';
const tree = process.argv[2]; const at = (p) => import(pathToFileURL(resolve(tree, p)).href);
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
await loadGenerationLawPayloads();
const want = ['r2r-village-4', 'r2r-city-42', 'golden:city|east_asian|riverside|river|civilized|golden-master-v3', 'golden:city|south_asian|riverside|river|civilized|golden-master-v3'];
const births = censusPlan('r2').filter((r) => want.includes(r.seed)).map((row) => [row.seed, () => generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} })]);
for (const g of goldenCorpus()) { const k = `golden:${keyOf(g)}`; if (!want.includes(k)) continue; const { _seed: grain, ...cfg } = g; births.push([k, () => generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} })]); }
for (const [k, b] of births) { const s = b(); const fs = structuredClone(s.economicState.foodSecurity); delete fs.foodRecord.foodwaysLine; console.log(k, createHash('sha256').update(JSON.stringify(fs)).digest('hex').slice(0, 16)); }
