// @vitest-environment node
// M2 THE MAGIC SHOP (HEADLINES, 2026-12-05): the measure behind ../M2-MAGIC-SHOP.md. Run it as README.md says (copy into tests/,
// HL_ROOT=<repo root> PER=100 OUT=<file.json>). 100 births per size at the defaults, the 11 cultures in turn; per town it writes
// the Magical-services panel, every Services row, each house's printed description, the chain cards' printed outputs and the
// printed Exports. Judged offline by m2_magic_shop_analyse.py.
import { test } from 'vitest';
import { writeFileSync } from 'node:fs';
const R = process.env.HL_ROOT;
const { generateSettlementPipeline, carryLockedRosterThroughGenerate } = await import(`${R}/src/generators/generateSettlementPipeline.js`);
const { withPublicProse } = await import(`${R}/src/domain/display/publicProse.js`);
const { composePublicProse } = await import(`${R}/src/components/new/publicProseCompose.js`);
const { birthConfig, loadGenerationLawPayloads } = await import(`${R}/src/domain/density/densityCreateBoundary.js`);
const { DEFAULT_CONFIG } = await import(`${R}/src/store/configSlice.js`);
const { createCustomContentSlice } = await import(`${R}/src/store/customContentSlice.js`);
const { loadSettlementContentRuntimeOptions } = await import(`${R}/src/store/settlementContentRuntime.js`);
const { activateLatentPantheon } = await import(`${R}/src/domain/worldPulse/latentPantheon.js`);
const { normalizeSettlement } = await import(`${R}/src/domain/normalizeSettlement.js`);
const { printRecordOf } = await import(`${R}/src/domain/display/printRecord.js`);
const { institutionDescShown } = await import(`${R}/src/domain/display/institutionDescShown.js`);
const { tradeListsAsPrinted, chainOutputsShown } = await import(`${R}/src/domain/display/tradeListDisplay.js`);
const { label: labelOf } = await import(`${R}/src/pdf/lib/format.js`);
const CULTURES = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek'];
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const PER = Number(process.env.PER || 100);
async function born(pre, seed) {
  let st; const slice = createCustomContentSlice(() => {}, () => st);
  st = { ...slice, activeCampaignId: null, campaigns: [], config: pre, configExplicitFields: {} };
  const config = birthConfig({ _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true, ...pre });
  const contentRuntime = await loadSettlementContentRuntimeOptions(st);
  let b = generateSettlementPipeline(config, null, { seed, ...contentRuntime });
  b = carryLockedRosterThroughGenerate(null, b, null).settlement;
  try { b = activateLatentPantheon(b); } catch { /* as the reader */ }
  return withPublicProse(b, composePublicProse(b));
}
test('m2', async () => {
  await loadGenerationLawPayloads();
  const out = [];
  for (const size of SIZES) for (let i = 0; i < PER; i++) {
    const culture = CULTURES[(SIZES.indexOf(size) * PER + i) % CULTURES.length];
    const seed = `m2-${size}-${culture}-${i}`;
    try {
      const town = await born({ ...DEFAULT_CONFIG, settType: size, culture }, seed);
      const s = printRecordOf(normalizeSettlement(town), { audience: 'owner' });
      const insts = s.institutions || [];
      const trade = tradeListsAsPrinted(s);
      const chains = (s.economicState?.activeChains || []).map((c) => ({ id: c.chainId || c.id, label: c.label || c.name, status: c.status, outputs: (() => { try { return chainOutputsShown(c, s); } catch (e) { return 'ERR ' + e.message; } })(), raw: Object.keys(c) }));
      out.push({ seed, size, culture, name: s.name, magicWorks: s.config?.magicExists, prioMagic: s.config?.priorityMagic,
        panel: (s.availableServices?.magic || []).map((r) => ({ name: r.name, desc: r.desc, institution: r.institution })),
        allCats: Object.fromEntries(Object.entries(s.availableServices || {}).map(([k, v]) => [k, (v || []).map((r) => `${r.name} @ ${r.institution}`)])),
        houses: insts.map((inst) => ({ name: inst.name, category: inst.category, desc: (() => { try { return institutionDescShown(inst, s, { audience: 'owner' }); } catch (e) { return inst.desc; } })() })),
        chains, exports: trade.exports.map((x) => labelOf(x)), rawExports: (s.economicState?.primaryExports || []).slice(0, 30) });
    } catch (e) { out.push({ seed, error: String(e?.stack || e).slice(0, 400) }); }
  }
  writeFileSync(process.env.OUT, JSON.stringify(out));
}, 7_200_000);
