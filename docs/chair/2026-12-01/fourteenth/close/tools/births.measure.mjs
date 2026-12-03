// scratch measure (THE CLOSE): births' economies on a tree; ROOT from env
import { test } from 'vitest';
import { writeFileSync } from 'node:fs';
const ROOT = process.env.MEASURE_ROOT;
test('births', async () => {
  const { generateSettlementPipeline } = await import(`${ROOT}/src/generators/generateSettlementPipeline.js`);
  const { birthConfig, loadGenerationLawPayloads } = await import(`${ROOT}/src/domain/density/densityCreateBoundary.js`);
  const { DEFAULT_CONFIG } = await import(`${ROOT}/src/store/configSlice.js`);
  if (loadGenerationLawPayloads) await loadGenerationLawPayloads();
  const out = [];
  const types = ['village', 'town', 'city', 'metropolis'];
  for (let k = 0; k < 120; k++) {
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: types[k % 4] }), null, { seed: `close-${k}`, customContent: {} });
    out.push(JSON.stringify(s.economicState?.incomeSources ?? null));
  }
  writeFileSync(process.env.MEASURE_OUT, out.join('\n'));
}, 600000);
