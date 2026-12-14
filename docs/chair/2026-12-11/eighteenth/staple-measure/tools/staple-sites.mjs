#!/usr/bin/env node
/**
 * staple-sites.mjs (STAPLE MEASURE 1; a reader's measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-measure/tools/staple-sites.mjs <dump.jsonl>
 *
 * Question (3): every place where grain or a mill is treated as required, counted where it fires over the 720 (the
 * dump of staple-dump.mjs), by tier, and how many of the small places the one test frees (staple-measure.mjs's rule,
 * imported from there by copy of its three terms, stated below) it touches today.
 */
import { readFileSync } from 'node:fs';
import { grownShareOf, hinterlandShareOf } from '../../../../../../src/generators/economy/foodBaseNumbers.js';

const rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const has = (r, ...keys) => r.available.some((k) => keys.includes(k));
const src = (r) => (r.food.record?.foodSources ?? []);
const house = (r, re) => r.houses.some((h) => re.test(h.name));
// The one test, as staple-measure.mjs states it (kept equal by hand; both are a reader's tools).
const richFish = (r) => has(r, 'fishing_grounds', 'river_fish');
const ceil = (s, r) => ({ game: 0, livestock: 1, fish: richFish(r) ? 2 : 1 })[s] ?? -1;
const grownNoGrain = (r) => { const s = src(r); let e = r.food.effectiveAgriculture; if (s.includes('grain')) e -= 0.25 + (house(r, /^Farmland/) && has(r, 'fertile_floodplain') ? 0.10 : 0); if (s.includes('mill')) e -= 0.08; return 100 * (1 - hinterlandShareOf(r.tier)) * grownShareOf(e); };
const freed = (r) => TIERS.indexOf(r.tier) <= 2 && !src(r).some((x) => x === 'grain' || x === 'mill') && src(r).length > 0 && ceil(src(r)[0], r) >= TIERS.indexOf(r.tier) && grownNoGrain(r) >= 100;

const SITES = [
  ['S1 catalogue: field row required (Subsistence farming; Farmland at village)', (r) => house(r, /^(Subsistence farming|Farmland)$/)],
  ['S2 catalogue: mill row required (stand-in at thorp and hamlet; Mill; Mills (2-5))', (r) => house(r, /^(Access to external mill|Mill|Mills \(2-5\))$/)],
  ['S3 catalogue: Common grazing land required (hamlet, village)', (r) => house(r, /^Common grazing land$/)],
  ['S4 catalogue: granary required (town and above)', (r) => house(r, /granar/i)],
  ['S5 trade dependency naming grain (TRADE_DEPENDENCY_NEEDS)', (r) => r.deps.some((d) => /grain/i.test(d.resource))],
  ['S5a ...of it, the mill row\'s own', (r) => r.deps.some((d) => /mill/i.test(d.institution) && /grain/i.test(d.resource))],
  ['S6 resource gap: a grain house without grain ("lacks access to grain", "runs on imported grain")', (r) => r.raGaps.some((g) => g.chain === 'grain')],
  ['S7 viability: terrain mustImport grain through the mill ("Imports grain", "Imports Bulk grain ...")', (r) => r.viability.dependencies.some((w) => /^Imports (grain|Bulk grain)/.test(w.title))],
  ['S8 viability: "Imports staple food at urban scale" (city and above)', (r) => r.viability.dependencies.some((w) => /urban scale/.test(w.title))],
  ['S9 viability: "Food Import Requirement" / uncovered food deficit (grain in its words)', (r) => r.viability.dependencies.some((w) => /Food Import Requirement/.test(w.title)) || r.viability.issues.some((w) => /Uncovered Local Food Deficit/.test(w.title))],
  ['S10 necessity import "Grain" (siege or famine, primaryTradeLists.js; port or city without farm or granary, tradeGoods.js)', (r) => r.necessityImports.includes('Grain')],
  ['S11 primary import naming grain (any label)', (r) => r.imports.some((x) => /grain/i.test(x))],
  ['S11a ...of it, the top-up rewrite "Grain (a little, beside its own harvest)" (coherence rule F8)', (r) => r.imports.includes('Grain (a little, beside its own harvest)')],
  ['S11b ...of it, a shortage import of spent grain land ("Bulk grain (local grain fields depleted)", floodplain)', (r) => r.imports.some((x) => /grain fields depleted|floodplain unproductive/.test(x))],
  ['S12 food writer: grain source named (grain land, or the mill on river_mills)', (r) => src(r).some((x) => x === 'grain' || x === 'mill')],
  ['S13 food writer: the mill extends the stores x1.25 (a real mill: village Mill, Mills (2-5))', (r) => house(r, /^(Mill|Mills \(2-5\))$/)],
];
const L = (...c) => console.log(`| ${c.join(' | ')} |`);
L('site', ...TIERS, 'all', 'freed small places it touches');
L(...Array(TIERS.length + 3).fill('---'));
const F = rows.filter(freed);
for (const [name, fn] of SITES) {
  const by = TIERS.map((t) => rows.filter((r) => r.tier === t && fn(r)).length);
  L(name, ...by, by.reduce((a, b) => a + b, 0), `${F.filter(fn).length} of ${F.length}`);
}
console.log('');
console.log(`births under famine or siege by tier: ${TIERS.map((t) => `${t} ${rows.filter((r) => r.tier === t && r.stresses.some((s) => s === 'famine' || s === 'under_siege')).length}`).join(', ')}`);
console.log(`freed small places on a port route with the field row (tradeGoods.js would add necessity "Grain" if the field row went): ${F.filter((r) => r.route === 'port').length}`);
