#!/usr/bin/env node
/**
 * x-measure.mjs (SUPPLY 5; a measure, it changes nothing under src or tests): BEFORE UNIT X, how the record's export list
 * reads as an input, and the pools MUST and MAY as the proposal would draw them from the account AS IT STANDS, birth by
 * birth over the corpus (the 720 of `censusPlan('r2')`, as oldnew-run.mjs births them).
 *
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/x-measure.mjs <out.md>
 *
 * (1) Each name on `economicState.primaryExports`, read by the laws' own `goodsOfListName` (letter for letter, a code's
 * trailing mark struck): nothing (law 12), a class name, a condition, a service, or carried goods (a compound name counts
 * under each kind it holds). (2) The proposal's pools from today's account, the road open: MUST, a carried good made here
 * that no one here takes, or the crop of a town whose food is over; MAY, one that someone here takes, under the bars of
 * E-105 point 4 (c) (iv); HELD, a standing rule's (made to order, own use, unnamed land). Counted twice: the townsfolk's
 * blanket use of finished goods made here (H1) counted as a taker, and not. (3) Each listed carried good by where it
 * falls. The medians of each pool by tier.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [out] = process.argv.slice(2);
if (!out) throw new Error('usage: x-measure.mjs <out.md>');
const ROOT = new URL('../../../../../../', import.meta.url).pathname;
const imp = (f) => import(pathToFileURL(join(ROOT, f)).href);
const { supplyTownInputs } = await imp('src/domain/supply/supplyTownInputs.js');
const { supplyAccount, FOOD_HELD, FOOD_CROP, HOUSEHOLD_NEEDS } = await imp('src/domain/supply/supplyAccount.js');
const { goodsOfListName } = await imp('src/domain/supply/supplyLaws.js');
const { SUPPLY_GOODS, CARRIED_KINDS } = await imp('src/data/supplyGoods.js');
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
const { censusPlan, configOf } = await imp('tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const EATEN = new Set([...FOOD_HELD, ...HOUSEHOLD_NEEDS.filter((h) => h.key === 'eat' || h.key === 'alsoEat').flatMap((h) => h.goods)]);
const inc = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
const median = (xs) => { const v = [...xs].sort((x, y) => x - y); return v.length ? v[Math.floor((v.length - 1) / 2)] : 0; };
const kindOf = (g) => SUPPLY_GOODS[g]?.kind ?? null;
const carried = (g) => CARRIED_KINDS.includes(kindOf(g));

const nameKinds = new Map(); // kind -> count of names
const nameKindsTier = new Map();
const unresolvedNames = new Map();
const classNames = new Map();
const listedFall = new Map(); // `${variant}|${fall}|${tier}` -> count
const listedFallGood = new Map();
const pools = { withH1: new Map(), noH1: new Map() }; // `${pool}|${tier}` -> [counts]
const barred = new Map();
const towns = { open: new Map(), all: new Map() };
const examples = { saltGameFowl: [], foodRefused: [] };
let must0 = 0;

/** The goods someone here takes, the H1 blanket use counted or not. */
function takersOf(a, g, withH1) {
  const t = new Set();
  for (const [id, h] of Object.entries(a.houses)) {
    if (h.state === 'stopped' || h.state === 'noRecipe') continue;
    for (const n of h.needs) {
      if (n.wins) continue;
      if (!withH1 && id === 'households' && n.key === 'finished') continue;
      if (n.taken.some((x) => x.good === g)) t.add(id);
    }
  }
  return t;
}

function poolsOf(input, a, withH1) {
  const res = { must: [], may: [], held: [], barredFood: [], barredShort: [] };
  if (input.road !== 'open') return res;
  for (const [g, row] of Object.entries(a.goods)) {
    if (!carried(g) || row.makers.length === 0) continue;
    if (['unnamedLand', 'ownUse', 'toOrder'].includes(row.heldBecause)) { res.held.push(g); continue; }
    if (input.food === 'over' && FOOD_CROP.includes(g)) { res.must.push(g); continue; }
    if (takersOf(a, g, withH1).size === 0) { res.must.push(g); continue; }
    if (EATEN.has(g) && input.food !== 'over') { res.barredFood.push(g); continue; }
    if (row.ends.includes('unmet')) { res.barredShort.push(g); continue; }
    res.may.push(g);
  }
  return res;
}

for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const tier = s.tier;
  const { input } = supplyTownInputs(s);
  const a = supplyAccount(input);
  inc(towns.all, tier); if (input.road === 'open') inc(towns.open, tier);
  const names = (s.economicState?.primaryExports || []).filter((n) => typeof n === 'string');
  const listed = new Set();
  for (const n of names) {
    const g = goodsOfListName(n);
    if (!g) { inc(nameKinds, 'nothing'); inc(nameKindsTier, `nothing|${tier}`); inc(unresolvedNames, n); continue; }
    const kinds = new Set(g.map((k) => (SUPPLY_GOODS[k]?.class ? 'class' : carried(k) ? 'carried' : kindOf(k))));
    for (const k of kinds) { inc(nameKinds, k); inc(nameKindsTier, `${k}|${tier}`); }
    for (const k of g) if (SUPPLY_GOODS[k]?.class) inc(classNames, `${n} -> ${k}`);
    for (const k of g) if (carried(k) && !SUPPLY_GOODS[k]?.class) listed.add(k);
  }
  for (const variant of ['withH1', 'noH1']) {
    const p = poolsOf(input, a, variant === 'withH1');
    for (const [pool, list] of Object.entries(p)) {
      if (!pools[variant].has(`${pool}|${tier}`)) pools[variant].set(`${pool}|${tier}`, []);
      pools[variant].get(`${pool}|${tier}`).push(list.length);
    }
    const listedMay = p.may.filter((g) => listed.has(g)).length;
    if (!pools[variant].has(`listedMay|${tier}`)) pools[variant].set(`listedMay|${tier}`, []);
    pools[variant].get(`listedMay|${tier}`).push(listedMay);
    if (variant === 'withH1') {
      for (const g of [...p.barredFood]) inc(barred, `food|${g}`);
      for (const g of [...p.barredShort]) inc(barred, `short|${g}`);
      if (p.must.length === 0 && input.road === 'open') must0 += 1;
    }
    for (const g of listed) {
      let fall = 'notMadeHere';
      if (input.road !== 'open') fall = a.goods[g]?.makers.length ? 'roadClosed' : 'notMadeHere';
      else if (p.must.includes(g)) fall = 'MUST';
      else if (p.may.includes(g)) fall = 'MAY';
      else if (p.held.includes(g)) fall = 'held';
      else if (p.barredFood.includes(g)) fall = 'barredFood';
      else if (p.barredShort.includes(g)) fall = 'barredShort';
      inc(listedFall, `${variant}|${fall}|${tier}`);
      if (variant === 'withH1' && fall !== 'MUST' && fall !== 'MAY' && fall !== 'notMadeHere') inc(listedFallGood, `${fall}|${g}`);
      if (variant === 'withH1' && fall === 'MAY' && ['salt', 'game_meat', 'waterfowl'].includes(g) && examples.saltGameFowl.length < 12) examples.saltGameFowl.push(`${row.id ?? row.seed} ${tier} ${g} food=${input.food}`);
      if (variant === 'withH1' && fall === 'barredFood' && examples.foodRefused.length < 6) examples.foodRefused.push(`${row.id ?? row.seed} ${tier} ${g} food=${input.food}`);
    }
  }
}

const lines = [];
const md = (s = '') => lines.push(s);
const byTier = (m, key) => TIERS.map((t) => m.get(`${key}|${t}`) || 0).join(', ');
md('# X MEASURE (SUPPLY 5): the export list as an input; the pools MUST and MAY from the account as it stands');
md();
md(`Towns by tier (thorp to metropolis): ${TIERS.map((t) => towns.all.get(t) || 0).join(', ')}; road open ${TIERS.map((t) => towns.open.get(t) || 0).join(', ')}.`);
md();
md('## (1) The names on the export lists, by what they resolve to (a compound name under each kind it holds)');
md();
md('| Resolves to | All | By tier |');
md('|---|---|---|');
for (const k of ['carried', 'service', 'condition', 'class', 'nothing']) md(`| ${k} | ${nameKinds.get(k) || 0} | ${byTier(nameKindsTier, k)} |`);
md();
md('Class names on the lists: ' + [...classNames.entries()].sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${n}`).join('; '));
md();
md('Unresolved names, the 25 commonest: ' + [...unresolvedNames.entries()].sort((x, y) => y[1] - x[1]).slice(0, 25).map(([k, n]) => `"${k}" ${n}`).join('; '));
md();
md('## (2) The pools, medians by tier (thorp to metropolis), over all towns');
md();
md('| Pool | H1 counted a taker | H1 not counted |');
md('|---|---|---|');
for (const pool of ['must', 'may', 'listedMay', 'held', 'barredFood', 'barredShort']) md(`| ${pool} | ${TIERS.map((t) => median(pools.withH1.get(`${pool}|${t}`) || [])).join(', ')} | ${TIERS.map((t) => median(pools.noH1.get(`${pool}|${t}`) || [])).join(', ')} |`);
md();
md(`Towns with an open road and no MUST good (H1 counted): ${must0}.`);
md();
md('## (3) Each listed carried good by where it falls (sums by tier)');
md();
md('| Falls | H1 counted | H1 not counted |');
md('|---|---|---|');
for (const f of ['MUST', 'MAY', 'held', 'barredFood', 'barredShort', 'notMadeHere', 'roadClosed']) md(`| ${f} | ${byTier(listedFall, `withH1|${f}`)} | ${byTier(listedFall, `noH1|${f}`)} |`);
md();
md('Listed goods held or barred (H1 counted), by good: ' + [...listedFallGood.entries()].sort((x, y) => y[1] - x[1]).slice(0, 30).map(([k, n]) => `${k} ${n}`).join('; '));
md();
md('Barred MAY goods over all towns (H1 counted): ' + [...barred.entries()].sort((x, y) => y[1] - x[1]).slice(0, 30).map(([k, n]) => `${k} ${n}`).join('; '));
md();
md('Listed salt, game or wildfowl in MAY: ' + examples.saltGameFowl.join('; '));
md();
md('Listed food refused by the bar: ' + examples.foodRefused.join('; '));
writeFileSync(out, lines.join('\n') + '\n');
console.log(`wrote ${out}`);
