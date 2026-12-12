#!/usr/bin/env node
/**
 * b5-caps.mjs (FLOWS MEASURE 1, B5's caps; a reader's tool, it changes nothing under src or tests).
 *   node --import ./docs/chair/2026-12-11/eighteenth/flows-measure/tools/cap-hook-register.mjs docs/chair/2026-12-11/eighteenth/flows-measure/tools/b5-caps.mjs <out.json>
 * Births the census's 720 as birth-corpus.mjs does, with cap-hook.mjs observing the two cuts: per town, the length of the
 * chain-derived export list before its cut at twelve and of the import list before its cut at ten (each call recorded),
 * beside the final lists' lengths.
 */
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
const out = process.argv[2];
let E = [], I = [];
globalThis.__capE = (n) => E.push(n); globalThis.__capI = (n) => I.push(n);
await loadGenerationLawPayloads();
const rows = [];
for (const row of censusPlan('r2')) {
  E = []; I = [];
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  rows.push({ seed: row.seed, size: row.size, exportCalls: E, importCalls: I, finalExports: s.economicState.primaryExports.length, finalImports: s.economicState.primaryImports.length });
}
writeFileSync(out, JSON.stringify(rows));
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const by = (f) => TIERS.map((t) => rows.filter((r) => r.size === t && f(r)).length);
const sum = (f) => TIERS.map((t) => rows.filter((r) => r.size === t).reduce((a, r) => a + f(r), 0));
const fmt = (a) => `${a.reduce((x, y) => x + y, 0)} [${a.join('/')}]`;
const e0 = (r) => r.exportCalls[0] ?? 0, i0 = (r) => r.importCalls[0] ?? 0;
console.log('calls per birth (exports, imports):', JSON.stringify([...new Set(rows.map((r) => `${r.exportCalls.length},${r.importCalls.length}`))]));
console.log('export list at its cap (>=12 before the cut):', fmt(by((r) => e0(r) >= 12)), '| goods past the cap:', fmt(sum((r) => Math.max(0, e0(r) - 12))));
console.log('import list at its cap (>=10 before the cut):', fmt(by((r) => i0(r) >= 10)), '| goods past the cap:', fmt(sum((r) => Math.max(0, i0(r) - 10))));
console.log('final exports above 12:', fmt(by((r) => r.finalExports > 12)), '| final imports above 10:', fmt(by((r) => r.finalImports > 10)));
