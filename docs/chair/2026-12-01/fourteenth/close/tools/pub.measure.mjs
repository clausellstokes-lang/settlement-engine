import { test } from 'vitest';
import { writeFileSync } from 'node:fs';
const ROOT = process.env.MEASURE_ROOT;
test('pub', async () => {
  const { generateSettlementPipeline } = await import(`${ROOT}/src/generators/generateSettlementPipeline.js`);
  const { birthConfig, loadGenerationLawPayloads } = await import(`${ROOT}/src/domain/density/densityCreateBoundary.js`);
  const { DEFAULT_CONFIG } = await import(`${ROOT}/src/store/configSlice.js`);
  const { toPublicSafe } = await import(`${ROOT}/src/domain/display/publicSafe.js`);
  if (loadGenerationLawPayloads) await loadGenerationLawPayloads();
  const out = []; const ties = [];
  const types = ['village', 'town', 'city', 'metropolis'];
  for (let k = 0; k < 60; k++) {
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: types[k % 4] }), null, { seed: `close-${k}`, customContent: {} });
    const born = JSON.parse(JSON.stringify(s));
    out.push(JSON.stringify(toPublicSafe(born)));
    if (k < 3) ties.push(JSON.stringify((born.relationships || []).slice(0, 2)));
  }
  writeFileSync(process.env.MEASURE_OUT, out.join('\n'));
  writeFileSync(process.env.MEASURE_OUT + '.ties', ties.join('\n'));
}, 900000);
