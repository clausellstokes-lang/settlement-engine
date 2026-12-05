const root = process.argv[2];
const imp = (p) => import(`${root}/${p}`);
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { powerLabelOf, keepOneDominant } = await imp('src/generators/factionDynamics.js');
await loadGenerationLawPayloads();
const w = console.warn, l = console.log; console.warn = () => {}; console.log = () => {};
let towns = 0, rows = 0, total = 0;
for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) for (let i = 0; i < 100; i++) {
  const born = birthConfig({ ...DEFAULT_CONFIG, settType: size, _randomizePriorities: true, _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {} });
  const s = generateSettlementPipeline(born, null, { seed: `pw-${size}-${i}`, customContent: {} });
  const f = s.powerStructure?.factions || []; const e = f.map((x) => ({ power: x.power, powerLabel: powerLabelOf(x.power) })); keepOneDominant(e);
  const bad = f.filter((x, k) => x.powerLabel !== e[k].powerLabel).length; total += f.length; if (bad) { towns++; rows += bad; }
}
console.warn = w; console.log = l; console.log(JSON.stringify({ root: root.split('/').pop(), towns, rows, total }));
