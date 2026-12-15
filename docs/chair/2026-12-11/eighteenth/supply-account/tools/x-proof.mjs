#!/usr/bin/env node
/**
 * x-proof.mjs (SUPPLY 5; a measure, it changes nothing under src or tests): UNIT X'S PROOF, clause (viii) of E-105 point 4
 * (c), over the corpus (the 720 of `censusPlan('r2')`, as oldnew-run.mjs births them), on the working tree.
 *
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/x-proof.mjs <out.md>
 *
 * It writes: the goods made here left without an end (the bar: zero); the medians by tier of MUST, of MAY and of what
 * today's list names among MAY, beside the supply reader's table (E-105 point 4 (e)); law 4's `refused` by cause and the
 * bar of food's refusals by good and by tier (the chair's line of 16:11 UTC, (b) and (c)); the towns where a listed
 * salt, game or wildfowl is sold.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [out] = process.argv.slice(2);
if (!out) throw new Error('usage: x-proof.mjs <out.md>');
const ROOT = new URL('../../../../../../', import.meta.url).pathname;
const imp = (f) => import(pathToFileURL(join(ROOT, f)).href);
const { supplyTownInputs } = await imp('src/domain/supply/supplyTownInputs.js');
const { supplyAccount } = await imp('src/domain/supply/supplyAccount.js');
const { supplyLaws } = await imp('src/domain/supply/supplyLaws.js');
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
const { censusPlan, configOf } = await imp('tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const READER = { must: '0, 0, 1, 1, 3, 3 (before the living land\'s raw goods)', may: '1, 2, 7, 12, 28, 35' };
const inc = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
const median = (xs) => { const v = [...xs].sort((x, y) => x - y); return v.length ? v[Math.floor((v.length - 1) / 2)] : 0; };
const lens = { must: new Map(), may: new Map(), listedMay: new Map(), sold: new Map() };
const push = (m, t, n) => { if (!m.has(t)) m.set(t, []); m.get(t).push(n); };
const noEnd = [];
const refusedBy = new Map();
const barFood = new Map();
const sales = [];

for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const tier = s.tier;
  const { input } = supplyTownInputs(s);
  const a = supplyAccount(input);
  for (const [g, x] of Object.entries(a.goods)) if (x.makers.length > 0 && x.ends.length === 0) noEnd.push(`${row.seed} ${g}`);
  const listed = new Set(input.listed);
  push(lens.must, tier, a.must.length); push(lens.may, tier, a.may.length);
  push(lens.listedMay, tier, a.may.filter((g) => listed.has(g)).length); push(lens.sold, tier, a.exports.length);
  for (const b of supplyLaws(s, a)) {
    if (b.law !== 4 || b.label !== 'refused') continue;
    const why = a.goods[b.thing]?.heldBecause;
    inc(refusedBy, `${why}|${tier}`);
    if (why === 'barFood') inc(barFood, `${b.thing}|${tier}`);
  }
  for (const e of a.exports) if (e.because === 'listed' && ['salt', 'game_meat', 'waterfowl'].includes(e.good)) sales.push(`${row.seed} (${tier}, food ${input.food}): ${e.good}, made by ${e.makers.join(', ')}`);
}

const lines = [];
const md = (x = '') => lines.push(x);
const byTier = (m, key) => TIERS.map((t) => m.get(`${key}|${t}`) || 0).join(', ');
md('# UNIT X: ITS PROOF (clause (viii) of E-105 point 4 (c)), over the 720 on the working tree');
md();
md(`GOODS MADE HERE LEFT WITHOUT AN END: ${noEnd.length}${noEnd.length ? ` (${noEnd.slice(0, 10).join('; ')})` : ''}.`);
md();
md('## The medians by tier (thorp to metropolis)');
md();
md('| Pool | The account | The supply reader (E-105 point 4 (e)) |');
md('|---|---|---|');
md(`| MUST | ${TIERS.map((t) => median(lens.must.get(t) || [])).join(', ')} | ${READER.must} |`);
md(`| MAY | ${TIERS.map((t) => median(lens.may.get(t) || [])).join(', ')} | ${READER.may} |`);
md(`| MAY that today's list names | ${TIERS.map((t) => median(lens.listedMay.get(t) || [])).join(', ')} | (not counted) |`);
md(`| sold (MUST and listed MAY) | ${TIERS.map((t) => median(lens.sold.get(t) || [])).join(', ')} | today's lists 3, 4, 5, 10, 16, 18 |`);
md();
md('## Law 4\'s `refused`, by cause (sums by tier)');
md();
md('| Cause | By tier | All |');
md('|---|---|---|');
for (const why of ['barFood', 'barShort', 'toOrder', 'ownUse', 'unnamedLand']) md(`| ${why} | ${byTier(refusedBy, why)} | ${TIERS.reduce((n, t) => n + (refusedBy.get(`${why}|${t}`) || 0), 0)} |`);
md();
md('## The bar of food\'s refusals, by good (sums by tier)');
md();
md('| Good | By tier | All |');
md('|---|---|---|');
for (const g of [...new Set([...barFood.keys()].map((k) => k.split('|')[0]))].sort()) md(`| ${g} | ${byTier(barFood, g)} | ${TIERS.reduce((n, t) => n + (barFood.get(`${g}|${t}`) || 0), 0)} |`);
md();
md(`## A listed salt, game or wildfowl sold (${sales.length} sales)`);
md();
for (const x of sales) md(`- ${x}`);
writeFileSync(out, lines.join('\n') + '\n');
console.log(`wrote ${out}; no end ${noEnd.length}`);
