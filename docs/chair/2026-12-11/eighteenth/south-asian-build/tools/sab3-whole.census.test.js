// sab3 census (SOUTH ASIAN BUILD 3; a measure, never run by the suite): run through a scratch vitest config outside the repository whose include names this file (env ROOT, PLAN, OUT; see STATE, RESUME PLAN).
import { test } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const R = process.env.ROOT; const BASE = process.env.BASEROOT;
test('whole', async () => {
  const { generateSettlementPipeline } = await import(`${R}/src/generators/generateSettlementPipeline.js`);
  const { goldenCorpus } = await import(`${R}/tests/helpers/goldenMasterCorpus.js`);
  const { birthConfig, loadGenerationLawPayloads } = await import(`${R}/src/domain/density/densityCreateBoundary.js`);
  const { DEFAULT_CONFIG } = await import(`${R}/src/store/configSlice.js`);
  const { DIALS } = await import(`${R}/tests/components/pageCensusWalk.shared.mjs`);
  const OLD = JSON.parse(readFileSync(`${BASE}/old.json`, 'utf8'));
  await loadGenerationLawPayloads();
  const out = {};
  const back = (t) => t.split(process.env.NEWW || 'al-Warraq').join(process.env.NEWW ? OLD.m : OLD.s);
  const ONLY = (process.env.ONLY || '').split(',');
  const keep = (key, s) => { if (ONLY[0] && !ONLY.includes(key)) return; if (ONLY[0]) { out[key] = process.env.READBACK ? back(JSON.stringify(s)) : JSON.stringify(s); return; } const j = JSON.stringify(s); out[key] = createHash('sha256').update(process.env.READBACK ? back(j) : j).digest('hex'); };
  goldenCorpus().forEach((c, i) => { const { _seed, ...cfg } = c; keep(`gm${i}`, generateSettlementPipeline(cfg, null, { seed: _seed, customContent: {} })); });
  for (const row of JSON.parse(readFileSync(process.env.PLAN, 'utf8'))) {
    const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.size, ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}), ...(row.over || {}) });
    keep(row.seed, generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} }));
  }
  writeFileSync(process.env.OUT, JSON.stringify(out));
}, 3600000);
