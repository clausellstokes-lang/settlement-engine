// ENGINE STEP 10, unit 3 (N-25 point 2 (c)): THE WRITERS OF THE ENTRIES THE LOOSE MATCH LENT CHAINS TO, A MEASURE.
// Changes nothing under src or tests. The 720 births of the corpus `r2` (as `u6-a2-i-residue.mjs`). For every export
// entry whose good (its trailing marks peeled) is one of the seven of the lent-chains table, THE RULE THAT WRITES IT, by
// execution: the town's own call of `deriveExportsFromChains` rebuilt from its record (its chains, its native nearby
// resources, tier, route, stresses, depleted resources, houses, food record), then again with one input taken away:
// the chains alone (no resources), the resources alone (no chains), and the resources with each one house taken out,
// so that a house without which the entry is not written is named as what the entry keys on. A service export
// (`deriveServiceExports`) names the houses its service is matched on. A trailing mark names the stress or the transit
// that wrote it. Beside each good: every house of the catalogue (`supplyRecipes.js`) whose own row names the good as
// made (`makes`, `toOrder`), or that wins a ground whose row gives it.
// Run from the repository root: node <this file> <tree> <out.md> [limit]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [tree, out, lim] = process.argv.slice(2);
const limit = Number(lim || Infinity);
const at = (p) => import(resolve(tree, p));
const CAC = await at('src/generators/computeActiveChains.js');
const { goodsOnlyRefusedChainsMake } = await at('src/domain/chainYield.js');
const { RESOURCE_DATA } = await at('src/data/resourceData.js');
const { SUPPLY_RECIPES, SUPPLY_GROUNDS } = await at('src/data/supplyRecipes.js');
const { supplyGoodsOfName } = await at('src/data/supplyGoods.js');
const { canonExports } = await at('src/domain/canonicalAccessors.js');
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const SEVEN = ['Ritual components', 'Alchemical reagents', 'Sacred wood', 'Planar trade access', 'Rare texts',
  'Precious metals', 'Raw gemstones'];
const MARKS = [' (transit)', ' (taxed by occupation)', ' (naval route only)'];
function peel(entry) {
  let base = String(entry); const marks = [];
  for (let again = true; again;) {
    again = false;
    for (const m of MARKS) if (base.endsWith(m)) { base = base.slice(0, -m.length); marks.unshift(m.trim()); again = true; }
  }
  return { base, marks };
}
const lower = (list) => new Set((list || []).map((e) => peel(e).base.toLowerCase()));
const houseName = (i) => String(i?.name || i?.id || '?');

const tally = new Map(); // base -> Map(writer -> { towns:Set, forms: Map(entry -> n) })
const add = (base, writer, sid, entry) => {
  if (!tally.has(base)) tally.set(base, new Map());
  const m = tally.get(base);
  if (!m.has(writer)) m.set(writer, { towns: new Set(), forms: new Map() });
  const w = m.get(writer); w.towns.add(sid); w.forms.set(entry, (w.forms.get(entry) || 0) + 1);
};
let towns = 0; let entries = 0; let unexplained = 0; const unexplainedEx = [];

for (const row of censusPlan('r2')) {
  if (towns >= limit) break;
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  towns += 1;
  const sid = String(row.seed);
  const eco = s.economicState || {}; const cfg = s.config || {};
  const chains = eco.activeChains || []; const insts = s.institutions || [];
  const nearby = cfg.nearbyResourcesNative || cfg.nearbyResources || [];
  const depleted = cfg.nearbyResourcesNativeDepleted || cfg.nearbyResourcesDepleted || [];
  const stresses = (cfg.stressTypes || []).concat(cfg.intendedStressTypes || []);
  const food = eco.foodSecurity?.foodRecord ?? null;
  const route = cfg.tradeRouteAccess; const tier = s.tier;
  const derive = (ch, res, houses) => lower(CAC.deriveExportsFromChains(ch, res, tier, route, stresses, {}, depleted, houses, null, food));
  const svcDefs = CAC.deriveInstitutionalServices(insts);
  const svc = new Set(CAC.deriveServiceExports(svcDefs, goodsOnlyRefusedChainsMake(chains)).map((e) => e.toLowerCase()));
  let full = null; let chainOnly = null; let resOnly = null;
  for (const entry of canonExports(s) || []) {
    const { base, marks } = peel(entry);
    if (!SEVEN.includes(base)) continue;
    entries += 1;
    const k = base.toLowerCase();
    const markText = marks.length ? `; marked ${marks.join(', ')} (${marks.includes('(taxed by occupation)') ? 'the stress `occupied`' : marks.includes('(transit)') ? 'an entrepot chain' : 'the stress `under_siege`'})` : '';
    if (svc.has(k)) {
      const houses = svcDefs.filter((d) => d.exportLabel?.toLowerCase() === k).flatMap((d) => d.institutions);
      add(base, `SERVICE: a house's service, keyed on the house (${[...new Set(houses)].join(', ')})${markText}`, sid, entry);
      continue;
    }
    full ??= derive(chains, nearby, insts); chainOnly ??= derive(chains, [], insts); resOnly ??= derive([], nearby, insts);
    if (!full.has(k)) { unexplained += 1; if (unexplainedEx.length < 8) unexplainedEx.push(`${sid}: ${entry}`); add(base, 'NOT REPRODUCED by the rebuilt call', sid, entry); continue; }
    if (resOnly.has(k)) {
      const rks = nearby.filter((rk) => (RESOURCE_DATA[rk]?.tradeGoods || []).includes(base));
      const keyers = insts.filter((i) => !derive([], nearby, insts.filter((x) => x !== i)).has(k)).map(houseName);
      const bare = derive([], nearby, []).has(k);
      const keyed = bare ? 'the land alone (no house asked)'
        : keyers.length ? `keyed on the house (${[...new Set(keyers)].join(', ')})` : 'keyed on any one of several houses';
      add(base, `RESOURCE: the nearby resource ${rks.map((r) => `\`${r}\``).join(', ')}, ${keyed}${markText}`, sid, entry);
    } else if (chainOnly.has(k)) {
      const by = chains.filter((c) => (c.outputs || []).includes(base));
      add(base, `CHAIN: an exportable chain's output (${by.map((c) => `${c.chainId}: ${(c.processingInstitutions || c.institutions || []).slice(0, 2).join(', ')}`).join('; ')})${markText}`, sid, entry);
    } else {
      add(base, `BOTH TOGETHER (neither alone writes it)${markText}`, sid, entry);
    }
  }
}

// THE CATALOGUE COLUMN: per good, the keys the goods' table names it by, and the houses whose row makes it.
function makersOf(base) {
  const keys = supplyGoodsOfName(base) || [];
  const rows = [];
  for (const [id, r] of Object.entries(SUPPLY_RECIPES)) {
    const how = [];
    for (const key of keys) {
      if ((r.makes || []).includes(key)) how.push(`makes \`${key}\``);
      if ((r.toOrder || []).includes(key)) how.push(`to order \`${key}\``);
      for (const g of r.wins || []) if ((SUPPLY_GROUNDS[g]?.gives || []).includes(key)) how.push(`wins \`${g}\`, which gives \`${key}\``);
    }
    if (how.length) rows.push(`\`${id}\` (${how.join('; ')})`);
  }
  const grounds = Object.entries(SUPPLY_GROUNDS).filter(([, g]) => keys.some((key) => (g.gives || []).includes(key))).map(([id]) => `\`${id}\``);
  return { keys, rows, grounds };
}

const L = [];
L.push('# ENGINE STEP 10, unit 3: the writers of the entries the loose match lent chains to (a measure; nothing changed)');
L.push('');
L.push(`The corpus \`r2\`: ${towns} births. Export entries of the seven goods (any trailing mark): ${entries}. Not reproduced by the rebuilt call: ${unexplained}${unexplainedEx.length ? ` (${unexplainedEx.join('; ')})` : ''}.`);
L.push('');
for (const base of SEVEN) {
  const m = tally.get(base) || new Map();
  const all = new Set([...m.values()].flatMap((w) => [...w.towns]));
  const { keys, rows, grounds } = makersOf(base);
  L.push(`## "${base}": ${all.size} towns`);
  L.push('');
  L.push('| The rule that writes it, and what it keys on | Towns | Forms (entries) |');
  L.push('|---|---|---|');
  for (const [writer, w] of [...m].sort((a, b) => b[1].towns.size - a[1].towns.size)) {
    L.push(`| ${writer} | ${w.towns.size} | ${[...w.forms].map(([f, n]) => `"${f}" ${n}`).join('; ')} |`);
  }
  L.push('');
  L.push(`THE CATALOGUE: the goods' table reads "${base}" as ${keys.length ? keys.map((x) => `\`${x}\``).join(', ') : 'NO GOOD'}. Houses whose own row names it as made: ${rows.length ? rows.join('; ') : 'NONE'}. Grounds whose row gives it: ${grounds.length ? grounds.join(', ') : 'none'}.`);
  L.push('');
}
writeFileSync(out, L.join('\n'));
console.log(`towns ${towns}, entries ${entries}, unexplained ${unexplained}`);
