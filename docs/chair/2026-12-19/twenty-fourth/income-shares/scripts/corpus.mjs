// INCOME SHARES 1, M-INC: THE CORPUS. Towns made by the making's own function (generateSettlementPipeline), the size alone
// in the settings, every crisis as the making draws it, seeds `c24-<size>-<n>` for n from 0 (the chair's first corpus and
// POWER LAW 1's start). Then the SAME-SEED PAIRS: the first <pairs> seeds of each size made again with a siege, a plague,
// an occupation (config.stressTypes) and an isolated route (config.tradeRouteAccess) forced.
// Writes one trimmed record a line (JSON) to <out.jsonl>, OUTSIDE the tree: only what the reckoner and the measure read.
// Run from the repository root:
//   node docs/chair/2026-12-19/twenty-fourth/income-shares/scripts/corpus.mjs <out.jsonl> [perSize=300] [pairs=50]
// Changes no file of the tree; draws only what the making draws.
import { createWriteStream } from 'node:fs';
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');

export const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
export const FORCED = {
  siege: { stressTypes: ['under_siege'] },
  plague: { stressTypes: ['plague_onset'] },
  occupied: { stressTypes: ['occupied'] },
  isolated: { tradeRouteAccess: 'isolated' },
};

/** The fields the reckoner and the measure read; descriptions and people dropped. */
export function trim(s, seed, forced) {
  const eco = s.economicState || {};
  const strip = (o) => { if (!o || typeof o !== 'object') return o; const { desc, description, ...rest } = o; return rest; };
  return {
    seed, forced, tier: s.tier, name: s.name,
    config: { tradeRouteAccess: s.config?.tradeRouteAccess, stressTypes: s.config?.stressTypes, nearbyResources: s.config?.nearbyResources },
    stress: (Array.isArray(s.stress) ? s.stress : s.stress ? [s.stress] : []).map((x) => ({ type: x?.type })),
    resourceAnalysis: { availableResources: s.resourceAnalysis?.availableResources },
    institutions: (s.institutions || []).map(strip),
    powerStructure: { factions: (s.powerStructure?.factions || []).map(strip) },
    economicState: {
      prosperity: eco.prosperity, prosperityStanding: eco.prosperityStanding,
      incomeSources: eco.incomeSources, primaryExports: eco.primaryExports, primaryImports: eco.primaryImports,
      transit: eco.transit, isEntrepot: eco.isEntrepot, tradeAccess: eco.tradeAccess, localProduction: eco.localProduction,
      necessityImports: eco.necessityImports,
      activeChains: (eco.activeChains || []).map((c) => ({
        chainId: c.chainId, label: c.label, needKey: c.needKey, upstreamChains: c.upstreamChains, resourceKey: c.resourceKey,
        resourceActive: c.resourceActive, resourceCondition: c.resourceCondition, processingInstitutions: c.processingInstitutions,
        outputs: c.outputs, exportable: c.exportable, entrepot: c.entrepot, activatedByResource: c.activatedByResource,
        substituteActive: c.substituteActive, status: c.status, upstreamMissing: c.upstreamMissing, upstreamWeak: c.upstreamWeak,
        magicallySustained: c.magicallySustained,
      })),
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = createWriteStream(process.argv[2] || 'corpus.jsonl');
  const perSize = Number(process.argv[3] || 300);
  const pairs = Number(process.argv[4] || 50);
  const t0 = Date.now();
  let n = 0;
  const make = (size, i, forcedKey) => {
    const seed = `c24-${size}-${i}`;
    const cfg = { settType: size, ...(forcedKey ? FORCED[forcedKey] : {}) };
    const s = generateSettlementPipeline(cfg, null, { seed, customContent: {} });
    out.write(JSON.stringify(trim(s, seed, forcedKey || null)) + '\n');
    n += 1;
    if (n % 100 === 0) console.log(`${n} towns, ${Math.round((Date.now() - t0) / 1000)} s`);
  };
  for (const size of SIZES) for (let i = 0; i < perSize; i += 1) make(size, i, null);
  for (const forcedKey of Object.keys(FORCED)) for (const size of SIZES) for (let i = 0; i < pairs; i += 1) make(size, i, forcedKey);
  out.end(() => console.log(`DONE ${n} towns in ${Math.round((Date.now() - t0) / 1000)} s`));
}
