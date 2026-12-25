/**
 * WHAT SERVICES LACKS (E4's list for the chair): the services a chain or a service card of the record names that the settlement's
 * own Services page does not sell, with the live institutions the chain works through, and in how many settlements.
 *   node docs/chair/2026-12-25/economics-true/proof/lacks.mjs [--each 84]
 */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';

const at = process.argv.indexOf('--each'), LANES = 4;
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
if (isMainThread) {
  const each = at > 0 ? Number(process.argv[at + 1]) : 84;
  const parts = await Promise.all(Array.from({ length: LANES }, (_, lane) => new Promise((done, fail) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { each, lane } });
    w.once('message', done); w.once('error', fail);
  })));
  const all = {};
  for (const part of parts) for (const [k, v] of Object.entries(part)) { const e = (all[k] ??= { n: 0, houses: {} }); e.n += v.n; for (const [h, m] of Object.entries(v.houses)) e.houses[h] = (e.houses[h] ?? 0) + m; }
  console.log(`${each * SIZES.length} settlements, calm`);
  for (const [k, e] of Object.entries(all).sort((a, b) => b[1].n - a[1].n || (a[0] < b[0] ? -1 : 1))) console.log(`${e.n}  ${k}: ${Object.entries(e.houses).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([h, n]) => `${h} (${n})`).join(', ')}`);
} else {
  const { birthConfig, loadGenerationLawPayloads } = await import('../../../../../src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await import('../../../../../src/store/configSlice.js');
  const { generateSettlementPipeline } = await import('../../../../../src/generators/generateSettlementPipeline.js');
  const { chainsOnPage } = await import('../../../../../src/domain/display/chainsOnPage.js');
  const { chainOutputsShown, magicalGoodOfferedHere } = await import('../../../../../src/domain/display/tradeListDisplay.js');
  const { outputKindOf } = await import('../../../../../src/data/townOffers.js');
  const { institutionMatchesProcessor } = await import('../../../../../src/domain/institutions/processorMatch.js');
  await loadGenerationLawPayloads();
  const tally = {};
  for (const size of SIZES) for (let i = workerData.lane; i < workerData.each; i += LANES) {
    const town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size }), null, { seed: `econ-true-${size}-${i}`, customContent: {} });
    const seen = {};
    for (const c of chainsOnPage(town)) for (const name of chainOutputsShown(c, town, { magicRule: false })) {
      if (outputKindOf(name) !== 'service' || magicalGoodOfferedHere(name, town, { audience: 'owner' })) continue;
      const houses = (seen[name] ??= new Set());
      for (const inst of town.institutions ?? []) if (!/^access to/i.test(inst.name) && (c.processingInstitutions ?? []).some((p) => institutionMatchesProcessor(inst, p))) houses.add(inst.name);
    }
    for (const [name, houses] of Object.entries(seen)) { const e = (tally[name] ??= { n: 0, houses: {} }); e.n += 1; for (const h of houses) e.houses[h] = (e.houses[h] ?? 0) + 1; }
  }
  parentPort.postMessage(tally);
}
