#!/usr/bin/env node
/**
 * u1-seam-720.mjs (ENGINE STEP 1, unit 1 (d); a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/u1-seam-720.mjs <out.md>
 *
 * Births the 720 of the corpus as the account lane's a3-run.mjs does, with the pipeline's onStep hook. At the end of
 * `economyReconcilePass` it asks `supplyInputAtSeam(ctx)` (src/generators/economy/supplyAtSeam.js); after the birth it
 * asks `supplyTownInputs(record)`; it compares the two birth by birth, part by part (tier, houses, grounds, place, road,
 * food, unresolved). ONE COLUMN MORE, for the seam's line (unit 1 (c)): the input asked of the same state with no services,
 * as it would be read before the step makes them (a house the siege stops reads the services a row of its own gives).
 */
import { writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { supplyTownInputs } from '../../../../../../src/domain/supply/supplyTownInputs.js';
import { supplyInputAtSeam, seamRecordOf } from '../../../../../../src/generators/economy/supplyAtSeam.js';

const [out] = process.argv.slice(2);
await loadGenerationLawPayloads();
const PARTS = ['tier', 'houses', 'grounds', 'place', 'road', 'food', 'unresolved'];
const differ = Object.fromEntries(PARTS.map((p) => [p, 0]));
let noSvcEqual = 0; const noSvcBy = new Map();
let n = 0; let equalWhole = 0; const firstDiffs = [];
const t0 = Date.now();
for (const row of censusPlan('r2')) {
  let seam = null; let noSvc = null;
  const onStep = (name, ctx) => {
    if (name !== 'economyReconcilePass') return;
    seam = supplyInputAtSeam(ctx);
    noSvc = supplyTownInputs({ ...seamRecordOf(ctx), availableServices: undefined });
  };
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {}, onStep });
  const stored = supplyTownInputs(s);
  n += 1;
  if (JSON.stringify(seam) === JSON.stringify(stored)) equalWhole += 1;
  for (const p of PARTS) {
    const x = p === 'unresolved' ? seam?.unresolved : seam?.input?.[p];
    const y = p === 'unresolved' ? stored.unresolved : stored.input[p];
    if (JSON.stringify(x) !== JSON.stringify(y)) { differ[p] += 1; if (firstDiffs.length < 8) firstDiffs.push(`${row.seed}: ${p}`); }
  }
  if (JSON.stringify(noSvc) === JSON.stringify(stored)) noSvcEqual += 1; else noSvcBy.set(s.tier, (noSvcBy.get(s.tier) || 0) + 1);
}
const L = ['# UNIT 1 (d): THE ADAPTER ASKED AT THE SEAM, BESIDE THE STORED RECORD, OVER THE 720', '',
  `Tree: \`${execSync('git rev-parse HEAD').toString().trim()}\`. Tool: \`tools/u1-seam-720.mjs\` (${n} births, ${Math.round((Date.now() - t0) / 1000)} s).`, '',
  `THE WHOLE INPUT EQUAL, BIRTH BY BIRTH: ${equalWhole} of ${n}.`, '', '| Part | Births where the seam and the stored record differ |', '|---|---|',
  ...PARTS.map((p) => `| ${p} | ${differ[p]} |`), '',
  `ASKED BEFORE THE STEP'S SERVICES ARE MADE (the same state with no services): the whole input equal in ${noSvcEqual} of ${n}; differing by tier: ${[...noSvcBy].map(([t, c]) => `${t} ${c}`).join(', ') || 'none'}.`, '',
  ...(firstDiffs.length ? ['', 'First differences:', ...firstDiffs.map((x) => `- ${x}`)] : [])];
writeFileSync(out, L.join('\n') + '\n'); console.log(`u1-seam-720: ${equalWhole} of ${n} equal -> ${out}`);
