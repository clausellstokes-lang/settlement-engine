/**
 * THE CARDS OF ONE SETTLEMENT, as Economics prints them: `node docs/chair/2026-12-25/economics-true/proof/cards.mjs [--root <tree>] [--seed friday-game] [--size town]`.
 */
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const arg = (name, or) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : or; };
const root = resolve(arg('--root', fileURLToPath(new URL('../../../../../', import.meta.url))));
const that = (path) => import(pathToFileURL(resolve(root, path)).href);
const { birthConfig, loadGenerationLawPayloads } = await that('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await that('src/store/configSlice.js');
const { generateSettlementPipeline } = await that('src/generators/generateSettlementPipeline.js');
const { tradeListsAsPrinted } = await that('src/domain/display/tradeListDisplay.js');
const { chainOutputsOnCard } = await that('src/domain/display/economicsCrisisMarks.js');
const { chainLineShown, yieldLabelOf } = await that('src/domain/display/supplyShown.js');
const { chainHousesOf } = await that('src/domain/display/chainHouses.js');
const { chainPrintName } = await that('src/domain/display/chainPrintName.js');
const { neededNamesOf } = await that('src/domain/display/criticalImportsShown.js');
const page = await that('src/domain/display/chainsOnPage.js').catch(() => null);
await loadGenerationLawPayloads();
const town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: arg('--size', 'town') }), null, { seed: arg('--seed', 'friday-game'), customContent: {} });
const names = (town.institutions ?? []).map((i) => i.name);
for (const chain of page ? page.chainsOnPage(town) : town.economicState.activeChains) {
  const line = chainLineShown(town, chain);
  const outs = chainOutputsOnCard(chain, town, { audience: 'player' }).slice(0, 3).sort();
  console.log(`${chainPrintName(chain, town).label} [${line.word || line.mark}]`);
  console.log(`    Via: ${chainHousesOf(chain.processingInstitutions, names, { chain, town }).map((h) => h.name).join(', ')}`);
  if (outs.length) console.log(`    ${yieldLabelOf(line)}: ${outs.join(', ')}`);
}
const lists = tradeListsAsPrinted(town, { audience: 'player' });
console.log(`Exports: ${lists.exports.join(', ')}`);
console.log(`Imports: ${lists.arriving.join(', ')}`);
console.log(`Needed: ${JSON.stringify(neededNamesOf(lists.needed))} (in the raw list: ${lists.needed.length})`);
