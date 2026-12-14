// u13-rice-lines.mjs (STAPLE BUILD 13; it changes nothing under src or tests). Births the 720 (censusPlan('r2')) and
// the golden 525 from a tree and writes, per birth: the stored staple's mix and first grain, the stored foodways line,
// the line every surface reads (`foodwaysLineOf`), the identity record's copy, and every Bakers' service text.
// Usage: node u13-rice-lines.mjs <tree> <out.json>
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
const [tree, outFile] = process.argv.slice(2);
const at = (p) => import(pathToFileURL(resolve(tree, p)).href);
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
const { foodwaysLineOf } = await at('src/domain/foodways.js');
const { firstGrainOf } = await at('src/generators/stapleOf.js');
await loadGenerationLawPayloads();
const births = censusPlan('r2').map((row) => [row.seed, () => generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} })]);
for (const g of goldenCorpus()) { const { _seed: grain, ...cfg } = g; births.push([`golden:${keyOf(g)}`, () => generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} })]); }
const out = {};
for (const [seed, birth] of births) {
  const s = birth();
  const rec = s.economicState?.foodSecurity?.foodRecord;
  const mix = rec?.staple?.mix ?? null;
  const bakers = [];
  for (const list of Object.values(s.availableServices || {})) for (const svc of list || []) if (svc?.name === 'Fresh bread') bakers.push(String(svc.desc));
  out[seed] = { tier: s.tier, name: s.name, mix, first: mix ? firstGrainOf(mix) : null, stored: rec?.foodwaysLine ?? null, read: foodwaysLineOf(s), identity: s.culturalIdentity?.foodways ?? null, bakers };
}
writeFileSync(outFile, JSON.stringify(out));
console.log('births', Object.keys(out).length);
