#!/usr/bin/env node
/**
 * m1-trace.mjs (ENGINE STEP MEASURE 1, row M1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/m1-trace.mjs <out.md> [limit]
 *
 * Births the corpus as the account lane's a3-run.mjs does (censusPlan('r2'), the same configs and seeds), with the
 * pipeline's own onStep hook, and after EVERY step takes a digest of each supply field of the context. A field that
 * differs from the previous step's digest was written by that step. The record as returned is compared with the last
 * step's context too: a difference there is a writer after the run of the steps (in generateSettlementPipeline). The
 * table counts, per step and field, the towns where it changed, and for the two lists the labels added and removed.
 */
import { writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { nativeResourceConditionRecords } from '../../../../../../src/domain/resourceSemantics.js';

const [out, limitArg] = process.argv.slice(2);
const limit = limitArg ? Number(limitArg) : Infinity;
await loadGenerationLawPayloads();
const arr = (v) => (Array.isArray(v) ? v : []);
const J = (v) => JSON.stringify(v ?? null);
const FIELDS = {
  imports: (c) => arr(c.economicState?.primaryImports),
  exports: (c) => arr(c.economicState?.primaryExports),
  necessityImports: (c) => arr(c.economicState?.necessityImports),
  localProduction: (c) => arr(c.economicState?.localProduction),
  transit: (c) => c.economicState?.transit ?? null,
  chainsSet: (c) => arr(c.economicState?.activeChains).map((l) => l?.chainId).sort(),
  chainsState: (c) => arr(c.economicState?.activeChains).map((l) => `${l?.chainId}:${l?.status}`).sort(),
  chainsNotes: (c) => arr(c.economicState?.activeChains).map((l) => J([l?.chainId, l?.upstreamNote, l?.magicNote, l?.entrepotNote, l?.externalMillNote, l?.resourceCondition, l?.resourceInputCondition, l?.substituteActive])).sort(),
  foodRecord: (c) => c.economicState?.foodSecurity?.foodRecord ?? null,
  foodSecurity: (c) => { const f = c.economicState?.foodSecurity; if (!f) return null; const { foodRecord, ...rest } = f; return rest; },
  tradeDependencies: (c) => arr(c.economicState?.tradeDependencies),
  incomeSources: (c) => arr(c.economicState?.incomeSources),
  grounds: (c) => { try { return nativeResourceConditionRecords(c.effectiveConfig || c.config || {}); } catch { return 'throws'; } },
  housesSet: (c) => arr(c.institutions).map((i) => i?.catalogId || i?.name).sort(),
  housesStatus: (c) => arr(c.institutions).map((i) => `${i?.catalogId || i?.name}:${i?.status ?? ''}`).sort(),
  viabilityDeps: (c) => arr(c.economicViability?.dependencies),
  resourceAnalysis: (c) => c.resourceAnalysis ?? null,
};
const names = Object.keys(FIELDS);
const changed = new Map(); // step|field -> towns
const added = new Map(); const removed = new Map(); // step|list -> labels
const inc = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
const order = [];
let towns = 0;
const t0 = Date.now();
for (const row of censusPlan('r2')) {
  if (towns >= limit) break;
  let prev = Object.fromEntries(names.map((f) => [f, J(FIELDS[f]({}))]));
  let prevLists = { imports: [], exports: [] };
  let lastCtx = null;
  const onStep = (name, ctx) => {
    if (!order.includes(name)) order.push(name);
    for (const f of names) {
      const d = J(FIELDS[f](ctx));
      if (d !== prev[f]) { inc(changed, `${name}|${f}`); prev[f] = d; }
    }
    for (const L of ['imports', 'exports']) {
      const now = FIELDS[L](ctx).map(String);
      const a = now.filter((x) => !prevLists[L].includes(x)).length, r = prevLists[L].filter((x) => !now.includes(x)).length;
      if (a) inc(added, `${name}|${L}`, a); if (r) inc(removed, `${name}|${L}`, r);
      prevLists[L] = now;
    }
    lastCtx = ctx;
  };
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {}, onStep });
  // after the steps: the record as returned
  const name = 'AFTER THE STEPS (generateSettlementPipeline)';
  if (!order.includes(name)) order.push(name);
  const rec = { ...s, effectiveConfig: s.config };
  for (const f of names) { const d = J(FIELDS[f](rec)); if (d !== prev[f]) inc(changed, `${name}|${f}`); }
  for (const L of ['imports', 'exports']) {
    const now = FIELDS[L](rec).map(String);
    const a = now.filter((x) => !prevLists[L].includes(x)).length, r = prevLists[L].filter((x) => !now.includes(x)).length;
    if (a) inc(added, `${name}|${L}`, a); if (r) inc(removed, `${name}|${L}`, r);
  }
  towns += 1;
}
const ms = Date.now() - t0;
const sha = execSync('git rev-parse HEAD').toString().trim();
const lines = [`# M1: THE WRITERS BY STEP, BY EXECUTION (${towns} births)`, '',
  `Tree: \`${sha}\`. Tool: \`tools/m1-trace.mjs\`. Run time ${(ms / 1000).toFixed(1)} s. A cell is the number of towns in which the step changed the field (a digest after the step against the one before it); for the two lists, labels added / removed over the corpus.`, '',
  `| Step | ${names.join(' | ')} | imports +/- | exports +/- |`, `|---|${names.map(() => '---').join('|')}|---|---|`];
for (const st of order) {
  const cells = names.map((f) => changed.get(`${st}|${f}`) || '');
  if (cells.every((c) => c === '') && !added.get(`${st}|imports`) && !added.get(`${st}|exports`) && !removed.get(`${st}|imports`) && !removed.get(`${st}|exports`)) { lines.push(`| ${st} | ${names.map(() => '').join(' | ')} | | |`); continue; }
  lines.push(`| ${st} | ${cells.join(' | ')} | ${added.get(`${st}|imports`) || 0} / ${removed.get(`${st}|imports`) || 0} | ${added.get(`${st}|exports`) || 0} / ${removed.get(`${st}|exports`) || 0} |`);
}
writeFileSync(out, lines.join('\n') + '\n');
console.log(`m1-trace: ${towns} births in ${ms} ms -> ${out}`);
