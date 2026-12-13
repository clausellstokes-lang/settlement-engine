// ENGINE STEP 6, unit 2 (a1)'s proof: over the 720 births, each town's trade lists read by the catalogue's canonicaliser
// as today (`normalizeGood`, `goodsIntersect`) beside the keyed door (`domain/supply/listEntryGoods.js`), for the four
// readers (a1) switches: the links (the town as its own neighbour), and the id sets the world pulse's `tradeSalience`,
// `tradeWar` (imports, exports) and `routeNetworkFlowsMaterial :: goodIdsOf` read. With the table of the goods that have
// no catalogue id (N-7 point 2). Run from the repository root: node <this file> <out.md> [limit]
import { writeFileSync } from 'node:fs';
const ROOT = '../../../../../../';
const { SUPPLY_GOODS } = await import(`${ROOT}src/data/supplyGoods.js`);
const { GOOD_BUCKETS } = await import(`${ROOT}src/data/goodBuckets.js`);
const { goodsOfListName } = await import(`${ROOT}src/domain/supply/supplyLaws.js`);
const { normalizeGood, goodsIntersect, GOOD_CATALOG } = await import(`${ROOT}src/domain/region/goodsCatalog.js`);
const { catalogueGoodsOfEntry, catalogueGoodsIntersect } = await import(`${ROOT}src/domain/supply/listEntryGoods.js`);
const { generateSettlementPipeline } = await import(`${ROOT}src/generators/generateSettlementPipeline.js`);
const { birthConfig, loadGenerationLawPayloads } = await import(`${ROOT}src/domain/density/densityCreateBoundary.js`);
const { DEFAULT_CONFIG } = await import(`${ROOT}src/store/configSlice.js`);
const { censusPlan, configOf } = await import(`${ROOT}tests/components/pageCensusWalk.shared.mjs`);
await loadGenerationLawPayloads();

const out = process.argv[2]; const limit = Number(process.argv[3] || Infinity);
const isCat = (i) => !!i && Object.prototype.hasOwnProperty.call(GOOD_CATALOG, i);
const oldIds = (list) => [...new Set(list.map((e) => normalizeGood(e)?.id).filter(Boolean))].sort();
const newIds = (list) => [...new Set(list.flatMap((e) => catalogueGoodsOfEntry(e).map((g) => g.id)))].sort();
const linkOf = (m) => `${m.sourceLabel}>${m.id}`;
const noId = Object.keys(SUPPLY_GOODS).filter((k) => !GOOD_BUCKETS[k]?.catalogueId);
const noIdTowns = Object.fromEntries(noId.map((k) => [k, new Set()]));
const moves = { imports: 0, exports: 0, links: 0 }; const pairs = { imports: new Map(), exports: new Map() };
const linkEx = []; let n = 0; let town0 = null;
for (const row of censusPlan('r2')) {
  if (n >= limit) break;
  const R = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  n += 1;
  const imp = (R.economicState?.primaryImports || []).map(String); const exp = (R.economicState?.primaryExports || []).map(String);
  for (const [field, list] of [['imports', imp], ['exports', exp]]) {
    const a = oldIds(list); const b = newIds(list);
    if (a.join() !== b.join()) moves[field] += 1;
    for (const e of list) {
      const o = normalizeGood(e)?.id ?? 'none'; const k = catalogueGoodsOfEntry(e).map((g) => g.id).join('+') || 'none';
      if (o !== k) { const key = `${JSON.stringify(e)}: ${o} to ${k}`; pairs[field].set(key, (pairs[field].get(key) || 0) + 1); }
      for (const g of goodsOfListName(e) || []) if (noIdTowns[g]) noIdTowns[g].add(row.seed);
    }
  }
  const la = [...goodsIntersect(imp, exp), ...goodsIntersect(exp, imp)].map(linkOf).sort();
  const lb = [...catalogueGoodsIntersect(imp, exp), ...catalogueGoodsIntersect(exp, imp)].map(linkOf).sort();
  if (la.join('|') !== lb.join('|')) { moves.links += 1; if (linkEx.length < 6) linkEx.push(`${row.seed}: today ${la.join(', ') || 'none'}; keyed ${lb.join(', ') || 'none'}`); }
  if (row.seed === 'r2r-town-0') town0 = { imp, exp, a: oldIds(imp), b: newIds(imp) };
}
const L = [`# ENGINE STEP 6, unit 2 (a1): the canonicaliser's four named readers, today beside keyed (tool \`tools/u6-a1.mjs\`)`, '',
  `Births: ${n}. Towns whose id set moves: imports ${moves.imports}; exports ${moves.exports}. Towns whose links move (the town as its own neighbour, the id matcher; the category bridge unchanged): ${moves.links}.`, '',
  '## THE LINKS, EXAMPLES', '', ...linkEx.map((x) => `- ${x}`), ''];
for (const field of ['imports', 'exports']) {
  L.push(`## EVERY ENTRY WHOSE ID MOVES, ${field.toUpperCase()} (entry: today to keyed; towns)`, '', '| Entry | Towns |', '|---|---|');
  for (const [k, c] of [...pairs[field]].sort((x, y) => y[1] - x[1])) L.push(`| ${k.replace(/\|/g, '/')} | ${c} |`);
  L.push('');
}
L.push('## THE GOODS WITH NO CATALOGUE ID (N-7 point 2): read by their own key', '',
  '| Good | Its names (today\'s labels) and the id each reads today | Loose match on the printed name | Towns whose lists name it |', '|---|---|---|---|');
for (const k of noId) {
  const g = SUPPLY_GOODS[k]; const names = [...new Set([g.name, ...(g.names || [])])];
  const today = names.map((x) => `${x}: ${isCat(normalizeGood(x)?.id) ? normalizeGood(x).id : 'none'}`).join('; ');
  const loose = normalizeGood(g.name)?.id; L.push(`| \`${k}\` | ${today.replace(/\|/g, '/')} | ${isCat(loose) ? loose : 'none'} | ${noIdTowns[k].size} |`);
}
L.push('', `## r2r-town-0`, '', `Imports ${JSON.stringify(town0?.imp)}: today ${town0?.a.join(', ')}; keyed ${town0?.b.join(', ')}.`, '');
writeFileSync(out, L.join('\n'));
console.log(L.slice(0, 3).join('\n'));
