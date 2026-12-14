#!/usr/bin/env node
/**
 * grove-count.mjs (SUPPLY 6; a measure, it changes nothing under src or tests): THE GROVE'S TWO GOODS, COUNTED (E-123
 * point 2 (c)), over the 720 of `censusPlan('r2')`, the tables as they stand. Ritual components and sacred wood: the towns
 * whose export list today names either, the towns whose import list names either (each printed label by its count), and
 * the towns where the account sells either, by tier, beside the grove (the one ground that gives them) and the three
 * houses that use them (the druid circle, the elder grove council, the woodcarver).
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/grove-count.mjs <out.md>
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const [out] = process.argv.slice(2);
if (!out) throw new Error('usage: grove-count.mjs <out.md>');
const ROOT = new URL('../../../../../../', import.meta.url).pathname;
const imp = (f) => import(pathToFileURL(join(ROOT, f)).href);
const { supplyTownInputs } = await imp('src/domain/supply/supplyTownInputs.js');
const { supplyAccount } = await imp('src/domain/supply/supplyAccount.js');
const { goodsOfListName } = await imp('src/domain/supply/supplyLaws.js');
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
const { censusPlan, configOf } = await imp('tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const GROVE = ['ritual_components', 'sacred_wood'];
const USERS = ['druid_circle', 'elder_grove_council', 'woodcarver'];
const inc = (m, k) => m.set(k, (m.get(k) || 0) + 1);
const C = new Map(); // row|tier
const labels = { primaryExports: new Map(), primaryImports: new Map() };
const names = (s, field) => (Array.isArray(s?.economicState?.[field]) ? s.economicState[field] : []).filter((n) => typeof n === 'string');
const grovesOf = (s, field) => {
  const hit = new Set();
  for (const n of names(s, field)) {
    const g = goodsOfListName(n) ?? [];
    const mine = g.filter((k) => GROVE.includes(k));
    if (mine.length) { for (const k of mine) hit.add(k); inc(labels[field], n); }
  }
  return hit;
};
for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const t = s.tier;
  const { input } = supplyTownInputs(s);
  const a = supplyAccount(input);
  const grove = input.grounds.some((g) => g.key === 'ancient_grove');
  const user = input.houses.some((h) => USERS.includes(h.id));
  const ex = grovesOf(s, 'primaryExports');
  const im = grovesOf(s, 'primaryImports');
  const sold = new Set(a.exports.map((e) => e.good).filter((g) => GROVE.includes(g)));
  inc(C, `towns|${t}`);
  if (grove) inc(C, `grove|${t}`);
  if (grove && user) inc(C, `groveUser|${t}`);
  if (ex.size) inc(C, `exAny|${t}`);
  for (const g of GROVE) if (ex.has(g)) inc(C, `ex:${g}|${t}`);
  if (im.size) inc(C, `imAny|${t}`);
  for (const g of GROVE) if (im.has(g)) inc(C, `im:${g}|${t}`);
  if (sold.size) inc(C, `soldAny|${t}`);
  for (const g of GROVE) if (sold.has(g)) inc(C, `sold:${g}|${t}`);
  if (sold.size && ex.size) inc(C, `soldListed|${t}`);
  if (sold.size && !ex.size) inc(C, `soldUnlisted|${t}`);
  if (sold.size && user) inc(C, `soldUser|${t}`);
  for (const e of a.exports) if (GROVE.includes(e.good)) inc(C, `cause:${e.good}:${e.because}|${t}`);
  if (user && !input.houses.some((h) => USERS.includes(h.id) && h.at === 'work')) inc(C, `userIdle|${t}`);
  if (ex.size && !sold.size) inc(C, `listedNotSold|${t}`);
  if (im.size && grove) inc(C, `imGrove|${t}`);
}
const byTier = (k) => TIERS.map((t) => C.get(`${k}|${t}`) || 0);
const sum = (xs) => xs.reduce((x, y) => x + y, 0);
const ROWS = [
  ['towns', 'towns (the 720)'],
  ['grove', 'towns with the ancient grove (the one ground that gives either)'],
  ['groveUser', 'of them, with a druid circle, an elder grove council or a woodcarver'],
  ['exAny', 'EXPORT LIST TODAY NAMES EITHER'],
  ['ex:ritual_components', 'of them, ritual components'],
  ['ex:sacred_wood', 'of them, sacred wood'],
  ['imAny', 'IMPORT LIST TODAY NAMES EITHER'],
  ['im:ritual_components', 'of them, ritual components'],
  ['im:sacred_wood', 'of them, sacred wood'],
  ['imGrove', 'of them, in a town with the grove'],
  ['soldAny', 'THE ACCOUNT SELLS EITHER (the 297)'],
  ['sold:ritual_components', 'of them, ritual components'],
  ['sold:sacred_wood', 'of them, sacred wood'],
  ['soldListed', 'of them, where today\'s export list names either'],
  ['soldUnlisted', 'of them, where it names neither'],
  ['soldUser', 'of them, with a house that uses them'],
  ['listedNotSold', 'export list names either, the account sells neither'],
  ['cause:ritual_components:noTaker', 'ritual components sold as MUST (no taker here)'],
  ['cause:ritual_components:listed', 'ritual components sold as MAY, listed (a taker here)'],
  ['cause:sacred_wood:noTaker', 'sacred wood sold as MUST (no taker here)'],
  ['cause:sacred_wood:listed', 'sacred wood sold as MAY, listed (a taker here)'],
  ['userIdle', 'towns whose house that uses them stands but none at work'],
];
const lines = ['# THE GROVE\'S TWO GOODS, COUNTED (SUPPLY 6; E-123 point 2 (c)), the 720, the tables as they stand', '', 'Tiers thorp, hamlet, village, town, city, metropolis; then all.', '', '| | Thorp to metropolis | All |', '|---|---|---|'];
for (const [k, label] of ROWS) lines.push(`| ${label} | ${byTier(k).join(', ')} | ${sum(byTier(k))} |`);
for (const [field, title] of [['primaryExports', 'export'], ['primaryImports', 'import']]) {
  lines.push('', `The printed labels of the ${title} lists that name either, by the towns that carry them:`, '');
  const rows = [...labels[field].entries()].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1));
  if (!rows.length) lines.push('- none');
  for (const [n, c] of rows) lines.push(`- "${n}" (${(goodsOfListName(n) ?? []).join(', ')}): ${c}`);
}
writeFileSync(out, lines.join('\n') + '\n');
console.log(`wrote ${out}`);
