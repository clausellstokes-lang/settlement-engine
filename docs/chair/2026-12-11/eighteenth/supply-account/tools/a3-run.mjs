#!/usr/bin/env node
/**
 * a3-run.mjs (SUPPLY ACCOUNT 1, A3; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/a3-run.mjs city <out.md>     the sample city's table
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/a3-run.mjs corpus <out.md>   the 722 births' counts
 *
 * Births as the flows measure's birth-corpus.mjs does (the look's city as organicSampleTowns births it), reads each
 * record through the adapter, runs the account and the twelve laws, and writes one Markdown table file.
 */
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { supplyTownInputs } from '../../../../../../src/domain/supply/supplyTownInputs.js';
import { supplyAccount } from '../../../../../../src/domain/supply/supplyAccount.js';
import { supplyLaws, goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../../../../../src/data/supplyRecipes.js';

const [mode, out] = process.argv.slice(2);
await loadGenerationLawPayloads();
const lines = [];
const md = (s = '') => lines.push(s);

if (mode === 'city') {
  const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city' }), null, { seed: 'look-city', customContent: {} });
  const { input, unresolved } = supplyTownInputs(s);
  const a = supplyAccount(input);
  const laws = supplyLaws(s, a);
  md(`# THE SAMPLE CITY (look-city) BY THE ACCOUNT`); md();
  md(`Input: tier ${input.tier}; road ${input.road}; food ${input.food}; place ${input.place.join(', ')}; grounds ${input.grounds.map((g) => `${g.key} ${g.state}`).join(', ')}; houses ${input.houses.length} (stopped ${input.houses.filter((h) => h.at === 'stopped').length}; unresolved ${unresolved.length}).`); md();
  md('## Houses'); md(); md('| House | State | Cause | Marks | Needs met | Makes |'); md('|---|---|---|---|---|---|');
  for (const [id, h] of Object.entries(a.houses)) md(`| ${id} | ${h.state} | ${h.cause ?? ''} | ${h.marks.join(' ')} | ${h.needs.map((n) => `[${n.goods.join('/')}] ${n.met}`).join('; ')} | ${h.makes.join(', ')} |`);
  md(); md('## Goods'); md(); md('| Good | Kind | Makers | Takers | Ends | Sold because | Held because |'); md('|---|---|---|---|---|---|---|');
  for (const [g, x] of Object.entries(a.goods)) md(`| ${g} | ${x.kind} | ${x.makers.map((m) => m.key).join(', ')} | ${x.takers.join(', ')} | ${x.ends.join(' ')} | ${x.soldBecause ?? ''} | ${x.heldBecause ?? ''} |`);
  const old = (field) => (s.economicState?.[field] || []).map((n) => `${n} = ${(goodsOfListName(n) || ['UNRESOLVED']).join('+')}`);
  md(); md('## Imports, old beside new'); md(); md('| Old (today\'s record) | New (the account): good, takers |'); md('|---|---|');
  const oi = old('primaryImports'), ni = a.imports.map((i) => `${i.good}: ${i.takers.join(', ')}`);
  for (let k = 0; k < Math.max(oi.length, ni.length); k += 1) md(`| ${oi[k] ?? ''} | ${ni[k] ?? ''} |`);
  md(); md('## Exports, old beside new'); md(); md('| Old (today\'s record) | New (the account): good, makers, because |'); md('|---|---|');
  const oe = old('primaryExports'), ne = a.exports.map((e) => `${e.good}: ${e.makers.join(', ')} (${e.because})`);
  for (let k = 0; k < Math.max(oe.length, ne.length); k += 1) md(`| ${oe[k] ?? ''} | ${ne[k] ?? ''} |`);
  const keysOf = (field) => [...new Set((s.economicState?.[field] || []).flatMap((n) => goodsOfListName(n) || []))];
  const why = (k, side) => {
    const x = a.goods[k];
    const kind = (x && x.kind) || '';
    if (!x && side === 'import') return 'no house here takes it';
    if (!x) return 'never made here';
    if (kind === 'service' || kind === 'condition') return `cannot be carried (${kind})`;
    if (side === 'import') return x.makers.length > 0 ? `made here (home first): ${x.makers.map((m) => m.key).join(', ')}` : 'no house here takes it';
    if (x.makers.length === 0) return 'never made here';
    if (x.heldBecause === 'worked') return `worked here by ${x.workers.join(', ')}`;
    if (x.heldBecause === 'food') return 'held by the food record (the town is not over)';
    return `ends ${x.ends.join(' ')}`;
  };
  const newImp = new Set(a.imports.map((i) => i.good)), newExp = new Set(a.exports.map((e) => e.good));
  md(); md('## Old imports gone, with why'); md(); md('| Good | Why |'); md('|---|---|');
  for (const k of keysOf('primaryImports').filter((k) => !newImp.has(k)).sort()) md(`| ${k} | ${why(k, 'import')} |`);
  md(); md('## New imports not on the old list'); md(); md('| Good | Takers |'); md('|---|---|');
  const oldImp = new Set(keysOf('primaryImports'));
  for (const i of a.imports.filter((i) => !oldImp.has(i.good))) md(`| ${i.good} | ${i.takers.join(', ')} |`);
  md(); md('## Old exports gone, with why'); md(); md('| Good | Why |'); md('|---|---|');
  for (const k of keysOf('primaryExports').filter((k) => !newExp.has(k)).sort()) md(`| ${k} | ${why(k, 'export')} |`);
  md(); md('## New exports not on the old list'); md(); md('| Good | Makers | Reason |'); md('|---|---|---|');
  const oldExp = new Set(keysOf('primaryExports'));
  for (const e of a.exports.filter((e) => !oldExp.has(e.good))) md(`| ${e.good} | ${e.makers.join(', ')} | ${e.because} |`);
  md(); md('## Houses not sound, with cause and chain'); md(); md('| House | State | Cause | Causes (kind: good, from, chain) |'); md('|---|---|---|---|');
  for (const [id, h] of Object.entries(a.houses)) if (h.state !== 'sound') md(`| ${id} | ${h.state} | ${h.cause ?? ''} | ${a.causes.filter((c) => c.house === id).map((c) => `${c.kind}: ${c.good}${c.from ? ` from ${c.from}` : ''} [${c.chain.join(' < ')}]`).join('; ')} |`);
  md(); md('## Grounds\' use'); md(); md('| Ground | State | Use |'); md('|---|---|---|');
  for (const [k, g] of Object.entries(a.grounds)) md(`| ${k} | ${g.state} | ${g.use} |`);
  md(); md('## Goods kept, and goods held by the food record'); md(); md('| Good | Ends | Held because | Takers |'); md('|---|---|---|---|');
  for (const [g, x] of Object.entries(a.goods)) if (x.ends.includes('kept') || x.heldBecause === 'food') md(`| ${g} | ${x.ends.join(' ')} | ${x.heldBecause ?? ''} | ${x.takers.join(', ')} |`);
  const line = (g) => { const x = a.goods[g]; const imp = a.imports.find((i) => i.good === g); return x ? `${g}: makers ${x.makers.map((m) => m.key).join(', ') || 'none'}; takers ${x.takers.join(', ') || 'none'}; ends ${x.ends.join(' ')}${imp ? `; brought in for ${imp.takers.join(', ')}` : ''}` : `${g}: not in the account`; };
  md(); md('## The owner\'s two'); md(); for (const g of ['timber', 'sawn_timber', 'stone', 'cut_stone']) md(`- ${line(g)}`);
  md(); md('## Breaches, by law and class'); md(); md('| Law | Thing | Class |'); md('|---|---|---|');
  for (const b of laws) md(`| ${b.law} | ${b.thing} | ${b.cls ?? 'BREACH'} |`);
  md(); md(`No recipe yet: ${a.noRecipe.join(', ') || 'none'}. Refused classes: ${a.refused.map((r) => `${r.house} ${r.field} ${r.good}`).join('; ') || 'none'}.`);
} else {
  const rows = censusPlan('r2');
  const by = new Map(); const unclassed = new Map(); let towns = 0; let noRecipe = 0;
  const heldHh = new Map(), heldNone = new Map(), noFood = []; const roads = new Map(), foods = new Map(), states = new Map();
  const notAtWork = new Map(), strainedBy = new Map(), unnamedTowns = new Map(); let unnamedTownCount = 0; const heldBy = new Map();
  const lens = new Map(); const inc = (m, k) => m.set(k, (m.get(k) || 0) + 1); const unnamedGive = new Map(); const unnamedHomeGives = new Map();
  const median = (xs) => { const v = [...xs].sort((x, y) => x - y); return v.length ? v[Math.floor((v.length - 1) / 2)] : 0; };
  for (const row of rows) {
    const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
    const { input } = supplyTownInputs(s);
    const a = supplyAccount(input);
    noRecipe += a.noRecipe.length; towns += 1;
    if (!s.economicState?.foodSecurity?.foodRecord) noFood.push(row.seed);
    roads.set(input.road, (roads.get(input.road) || 0) + 1); foods.set(input.food, (foods.get(input.food) || 0) + 1);
    for (const h of Object.values(a.houses)) states.set(h.state, (states.get(h.state) || 0) + 1);
    let unnamedHere = false;
    for (const [id, h] of Object.entries(a.houses)) {
      if (h.state === 'short' || h.state === 'stopped') inc(notAtWork, `${h.state}|${id}`);
      if (h.state === 'strained') inc(strainedBy, id);
      if ((h.marks || []).includes('unnamedGround')) {
        inc(unnamedTowns, id); unnamedHere = true;
        const r = SUPPLY_RECIPES[id]; const home = r?.wins?.[0]; const gives = SUPPLY_GROUNDS[home]?.gives || [];
        unnamedHomeGives.set(id, { home, gives });
        for (const g of h.makes) if (gives.includes(g) && !(r.makes || []).includes(g)) inc(unnamedGive, `${id}|${home}|${g}`);
      }
    }
    if (unnamedHere) unnamedTownCount += 1;
    for (const x of Object.values(a.goods)) if (x.heldBecause) inc(heldBy, x.heldBecause);
    const L = lens.get(s.tier) || { ai: [], ae: [], ri: [], re: [] };
    L.ai.push(a.imports.length); L.ae.push(a.exports.length);
    L.ri.push((s.economicState?.primaryImports || []).length); L.re.push((s.economicState?.primaryExports || []).length);
    lens.set(s.tier, L);
    for (const [g, x] of Object.entries(a.goods)) {
      if (x.heldBecause !== 'food') continue;
      if (x.takers.length === 0) heldNone.set(g, (heldNone.get(g) || 0) + 1);
      else if (x.takers.length === 1 && x.takers[0] === 'households') heldHh.set(g, (heldHh.get(g) || 0) + 1);
    }
    for (const b of supplyLaws(s, a)) {
      const k = `${b.law}|${b.cls ?? (b.label ? `BREACH:${b.label}` : 'BREACH')}`; by.set(k, (by.get(k) || 0) + 1);
      if (!b.cls) { const u = `${b.law}|${b.thing}`; unclassed.set(u, (unclassed.get(u) || 0) + 1); }
    }
  }
  md(`# THE CORPUS (${towns} births) BY THE ACCOUNT`); md(); md(`Houses with no recipe yet: ${noRecipe}. Roads: ${JSON.stringify([...roads])}. Food: ${JSON.stringify([...foods])}. House states: ${JSON.stringify([...states].sort())}.`); md();
  md(`RECORDS WITH NO FOOD RECORD (read as fed): ${noFood.length}${noFood.length ? `: ${noFood.join(', ')}` : ''}.`); md();
  md('## Goods held by the food record whose only taker is the households (towns)'); md(); md(`${[...heldHh].sort((x, y) => y[1] - x[1]).map(([g, n]) => `${g} ${n}`).join('; ') || 'none'}`); md();
  md('## Goods held by the food record with no taker at all, by name (towns)'); md(); md(`${[...heldNone].sort((x, y) => y[1] - x[1]).map(([g, n]) => `${g} ${n}`).join('; ') || 'none'}`); md();
  md(`Towns with a house on land the record does not name: ${unnamedTownCount}. By house: ${[...unnamedTowns].sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${n}`).join('; ') || 'none'}.`); md();
  md(`Goods held, by reason (goods in towns): ${[...heldBy].sort().map(([k, n]) => `${k} ${n}`).join('; ') || 'none'}.`); md();
  md('## (f) Goods given by a house on unnamed land, by house and good (towns), and the home ground\'s goods never taken'); md();
  md('| House | Home ground | Good given (towns) | Never taken in any town |'); md('|---|---|---|---|');
  for (const [id, { home, gives }] of [...unnamedHomeGives].sort()) {
    const given = [...unnamedGive].filter(([k]) => k.startsWith(`${id}|`)).map(([k, n]) => [k.split('|')[2], n]).sort((x, y) => y[1] - x[1]);
    const never = gives.filter((g) => !given.some(([x]) => x === g));
    md(`| ${id} | ${home} | ${given.map(([g, n]) => `${g} ${n}`).join('; ')} | ${never.join(', ') || 'none'} |`);
  }
  md();
  md('## Houses not at work, by house (towns)'); md(); md(`${[...notAtWork].sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${n}`).join('; ') || 'none'}`); md();
  md('## Strained houses, by house (towns)'); md(); md(`${[...strainedBy].sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${n}`).join('; ') || 'none'}`); md();
  md('## Median list lengths by tier'); md(); md('| Tier | Account imports | Account exports | Record imports | Record exports |'); md('|---|---|---|---|---|');
  for (const tier of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) { const L = lens.get(tier); if (L) md(`| ${tier} | ${median(L.ai)} | ${median(L.ae)} | ${median(L.ri)} | ${median(L.re)} |`); }
  md();
  md('| Law | Class | Breaches |'); md('|---|---|---|');
  for (const [k, n] of [...by].sort()) { const [l, c] = k.split('|'); md(`| ${l} | ${c} | ${n} |`); }
  md(); md('## The breaches no class holds, most frequent first (top 60)'); md(); md('| Law | Thing | Towns |'); md('|---|---|---|');
  for (const [k, n] of [...unclassed].sort((x, y) => y[1] - x[1]).slice(0, 60)) { const [l, t] = k.split('|'); md(`| ${l} | ${t} | ${n} |`); }
}
writeFileSync(out, lines.join('\n') + '\n');
console.log(`a3-run ${mode}: ${lines.length} lines -> ${out}`);
