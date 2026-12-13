// sab3 census (SOUTH ASIAN BUILD 3; a measure, never run by the suite): run through a scratch vitest config outside the repository whose include names this file (env ROOT, PLAN, OUT; see STATE, RESUME PLAN).
import { test } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const R = process.env.ROOT;
test('people', async () => {
  const { generateSettlementPipeline } = await import(`${R}/src/generators/generateSettlementPipeline.js`);
  const { goldenCorpus } = await import(`${R}/tests/helpers/goldenMasterCorpus.js`);
  const { birthConfig, loadGenerationLawPayloads } = await import(`${R}/src/domain/density/densityCreateBoundary.js`);
  const { DEFAULT_CONFIG } = await import(`${R}/src/store/configSlice.js`);
  const { DIALS } = await import(`${R}/tests/components/pageCensusWalk.shared.mjs`);
  const { resolveSettlementCulture } = await import(`${R}/src/domain/resolveCulture.js`);
  await loadGenerationLawPayloads();
  const out = {};
  const keep = (key, s) => { out[key] = { culture: resolveSettlementCulture(s), tier: s.tier, people: (s.npcs || []).map((n) => JSON.stringify(n)), rest: Object.fromEntries(Object.entries(s).filter(([k]) => k !== 'npcs').map(([k, v]) => [k, createHash('sha256').update(JSON.stringify(v) ?? 'u').digest('hex').slice(0, 16)])) }; };
  goldenCorpus().forEach((c, i) => { const { _seed, ...cfg } = c; keep(`gm${i}`, generateSettlementPipeline(cfg, null, { seed: _seed, customContent: {} })); });
  for (const row of JSON.parse(readFileSync(process.env.PLAN, 'utf8'))) {
    const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.size, ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}), ...(row.over || {}) });
    keep(row.seed, generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} }));
  }
  writeFileSync(process.env.OUT, JSON.stringify(out));
}, 3600000);
