/**
 * THE PROOF OF THE SECOND ORDER: what passes through a settlement is asked once, and holds through edits and turns of the world.
 *
 *   node docs/chair/2026-12-25/economics-true/proof/again.mjs [--each 16] [--root <another tree of the same repository>]
 *
 * Settlements of the six sizes, half of them at a crossroads. Every line of the answer names a fault and counts the settlements that have it.
 */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const HERE = fileURLToPath(new URL('../../../../../', import.meta.url));
const arg = (name, or) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : or; };
const LANES = 4;

async function look({ root, each, lane }) {
  const that = (path) => import(pathToFileURL(resolve(root, path)).href);
  const { birthConfig, loadGenerationLawPayloads } = await that('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await that('src/store/configSlice.js');
  const { generateSettlementPipeline } = await that('src/generators/generateSettlementPipeline.js');
  const { applyTownChange } = await that('src/domain/townEdit/door.js');
  const { chainsOnPage } = await that('src/domain/display/chainsOnPage.js');
  const { tradeListsAsPrinted } = await that('src/domain/display/tradeListDisplay.js');
  const { deriveLifecycleChains } = await that('src/domain/worldPulse/institutionLifecycle.js');
  const { layIncomeShares } = await that('src/generators/weightPass.js');
  const { PASSING_TRADE } = await that('src/data/passingTrade.js');
  await loadGenerationLawPayloads();
  const tally = {};
  const add = (key) => { tally[key] = (tally[key] ?? 0) + 1; };
  const passing = (town) => chainsOnPage(town).filter((c) => c.passes).map((c) => c.chainId).sort().join();
  const open = (chains) => chains.filter((c) => c.entrepot && Object.hasOwn(PASSING_TRADE, c.chainId)).map((c) => c.chainId).sort().join();
  const shares = (town) => JSON.stringify(town.economicState.incomeSources.map((r) => [r.source, r.percentage]));
  const change = (settlement, asked) => { const r = applyTownChange({ settlement }, asked); return r.ok ? r.town.settlement : null; };

  for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) for (let i = lane; i < each; i += LANES) {
    const config = birthConfig({ ...DEFAULT_CONFIG, settType: size, ...((i >> 2) % 2 ? {} : { tradeRouteAccess: 'crossroads' }) });
    const town = generateSettlementPipeline(config, null, { seed: `econ-again-${size}-${i}`, customContent: {} });
    const wares = passing(town);
    add('0. settlements forged'); if (wares) add('0. of them, wares pass');
    if (!wares && town.economicState.isEntrepot) add('2. called an entrepot, and nothing passes');
    if (!wares && town.economicState.incomeSources.some((r) => /^Entrep/.test(r.source))) add('2. the income of passing goods, and nothing passes');
    const again = structuredClone(town);
    layIncomeShares(again);
    if (shares(again) !== shares(town)) add(`3. weighed again, a share moves${(town.config.stressTypes ?? []).includes('occupied') ? ' (under an occupation)' : ''}`);
    const copy = structuredClone(town);
    delete copy._seed;
    copy.id = `copy-${i}`;
    for (const [whose, settlement] of [['with its seed', town], ['a copy without one', copy]]) {
      if (open(deriveLifecycleChains(settlement)) !== open(town.economicState.activeChains)) add(`1. a turn of the world finds other passing trades (${whose})`);
      const after = change(settlement, { kind: 'add-institution', name: 'Public bathhouse' }) ?? change(settlement, { kind: 'add-export', label: 'Pottery and ceramics' });
      if (!after) add(`0. no edit was taken (${whose})`);
      else if (passing(after) !== wares) add(`1. an unrelated edit finds other passing wares (${whose})`);
    }
    const lists = tradeListsAsPrinted(town, { audience: 'owner' });
    const both = lists.exports.find((x) => /\(transit\)/.test(x) && town.economicState.primaryImports.includes(x.replace(/\s*\(.*$/, '')));
    if (!both) continue;
    add('0. a ware is bought in and passes too');
    const off = change(town, { kind: 'remove-export', label: both }), famine = { kind: 'add-crisis', type: 'famine' };
    const [then, else_] = [off && change(off, famine), change(town, famine)].map((s) => s && JSON.stringify(s.economicState.primaryImports));
    if (then !== else_) add('5. with the passing ware taken off, the imports move at the next change');
  }
  return tally;
}

if (isMainThread) {
  const root = resolve(arg('--root', HERE)), each = Number(arg('--each', 16));
  const parts = await Promise.all(Array.from({ length: LANES }, (_, lane) => new Promise((done, fail) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { root, each, lane } });
    w.once('message', done); w.once('error', fail);
  })));
  const all = {};
  for (const part of parts) for (const [key, n] of Object.entries(part)) all[key] = (all[key] ?? 0) + n;
  for (const key of Object.keys(all).sort()) console.log(`${all[key]}  ${key}`);
} else {
  parentPort.postMessage(await look(workerData));
}
