// ENGINE STEP 7, unit 2 (a2)'s measure: over the 720 births, each town's trade lists read as today (`normalizeGood`,
// `normalizeGoodsList`) beside the keyed door (`domain/supply/listEntryGoods.js`), for the readers (a2) switches: the supply
// kernel (producers: exports; consuming links: imports; shippable goods alone), the reagents (exports; declared imports),
// the belief axis's categories (produced, imported, needed), and the regional state's node goods (exports, imports). With
// THE SIGNING'S COUNT (N-9 point 3 (d)): the keyed import ids that no supplier-side reader answers by the same id, the
// 720 taken as one pool of suppliers, in three states (today: both sides read today; THE GAP since (a1): the buyer keyed,
// the supplier read today; after (a2): both keyed). And the two finds sent at the base: the kernel's link inputs that are a
// good's own id (`supply.<key>`), which `supplyWebWarfare` prints raw; the towns whose node goods carry a good's own id.
// Run from the repository root: node <this file> <out.md> [limit]
import { writeFileSync } from 'node:fs';
const ROOT = '../../../../../../';
const { normalizeGood, normalizeGoodsList } = await import(`${ROOT}src/domain/region/goodsCatalog.js`);
const { catalogueGoodsOfEntry, catalogueGoodsOfList, OWN_GOOD_ID_PREFIX } = await import(`${ROOT}src/domain/supply/listEntryGoods.js`);
const { generateSettlementPipeline } = await import(`${ROOT}src/generators/generateSettlementPipeline.js`);
const { birthConfig, loadGenerationLawPayloads } = await import(`${ROOT}src/domain/density/densityCreateBoundary.js`);
const { DEFAULT_CONFIG } = await import(`${ROOT}src/store/configSlice.js`);
const { censusPlan, configOf } = await import(`${ROOT}tests/components/pageCensusWalk.shared.mjs`);
await loadGenerationLawPayloads();

const out = process.argv[2]; const limit = Number(process.argv[3] || Infinity);
const NON_SHIPPED = new Set(['food', 'service', 'transport']);
const shippable = (g) => !!g && g.kind === 'good' && !NON_SHIPPED.has(String(g.category));
const oldGoods = (list) => list.map((e) => normalizeGood(e)).filter(Boolean);
const newGoods = (list) => list.flatMap((e) => catalogueGoodsOfEntry(e));
const idSet = (goods, keep = () => true) => [...new Set(goods.filter(keep).map((g) => String(g.id)))].sort();
const catSet = (goods) => [...new Set(goods.map((g) => String(g.category || 'other')))].sort();
const own = (id) => String(id).startsWith(OWN_GOOD_ID_PREFIX);

const READERS = ['kernel producers (exports, shippable)', 'kernel consuming links (imports, shippable)', 'reagents: exports', 'reagents: declared imports',
  'belief: produced categories', 'belief: imported categories', 'belief: needed categories', 'regional node: exports', 'regional node: imports'];
const moved = Object.fromEntries(READERS.map((r) => [r, 0]));
const towns = []; let n = 0;
for (const row of censusPlan('r2')) {
  if (n >= limit) break;
  const R = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  n += 1;
  const eco = R.economicState || {};
  const exp = (eco.primaryExports || []).map(String); const imp = (eco.primaryImports || []).map(String);
  const nec = (eco.necessityImports || []).map(String); const loc = eco.localProduction || [];
  const pairs = [
    [idSet(oldGoods(exp), shippable), idSet(newGoods(exp), shippable)],
    [idSet(oldGoods(imp), shippable), idSet(newGoods(imp), shippable)],
    [idSet(oldGoods(exp)), idSet(newGoods(exp))],
    [idSet(oldGoods(imp)), idSet(newGoods(imp))],
    [catSet([...normalizeGoodsList(loc), ...normalizeGoodsList(exp)]), catSet([...normalizeGoodsList(loc), ...catalogueGoodsOfList(exp)])],
    [catSet(normalizeGoodsList(imp)), catSet(catalogueGoodsOfList(imp))],
    [catSet(normalizeGoodsList(nec)), catSet(catalogueGoodsOfList(nec))],
    [idSet(normalizeGoodsList([...exp, ...(eco.exports || []), ...(eco.transit || [])])), idSet(catalogueGoodsOfList([...exp, ...(eco.exports || []), ...(eco.transit || [])]))],
    [idSet(normalizeGoodsList([...imp, ...(eco.imports || []), ...nec])), idSet(catalogueGoodsOfList([...imp, ...(eco.imports || []), ...nec]))],
  ];
  pairs.forEach(([a, b], i) => { if (a.join() !== b.join()) moved[READERS[i]] += 1; });
  towns.push({ seed: row.seed, expOld: idSet(oldGoods(exp)), expNew: idSet(newGoods(exp)), impOld: idSet(oldGoods(imp)), impNew: idSet(newGoods(imp)),
    linkNew: idSet(newGoods(imp), shippable), prodNew: idSet(newGoods(exp), shippable), nodeOwn: [...pairs[7][1], ...pairs[8][1]].filter(own) });
}
// THE SIGNING'S COUNT: a buyer's import id that no other town of the pool exports by the same id.
const supplied = (field) => { const m = new Map(); for (const t of towns) for (const id of t[field]) m.set(id, (m.get(id) || 0) + 1); return m; };
const sOld = supplied('expOld'); const sNew = supplied('expNew');
const count = (impField, sup, expField) => {
  let unanswered = 0; let total = 0; const ids = new Map();
  for (const t of towns) for (const id of t[impField]) {
    total += 1; const others = (sup.get(id) || 0) - (t[expField].includes(id) ? 1 : 0);
    if (others <= 0) { unanswered += 1; ids.set(id, (ids.get(id) || 0) + 1); }
  }
  return { unanswered, total, ids };
};
const today = count('impOld', sOld, 'expOld'); const gap = count('impNew', sOld, 'expOld'); const after = count('impNew', sNew, 'expNew');
// FIND 2: the kernel's link inputs that are a good's own id, with a producer elsewhere in the pool.
const prodNew = supplied('prodNew'); const printed = new Map();
for (const t of towns) for (const id of t.linkNew) if (own(id) && ((prodNew.get(id) || 0) - (t.prodNew.includes(id) ? 1 : 0)) > 0) printed.set(id, (printed.get(id) || 0) + 1);
const nodeOwnTowns = towns.filter((t) => t.nodeOwn.length).length; const nodeOwnIds = new Map();
for (const t of towns) for (const id of new Set(t.nodeOwn)) nodeOwnIds.set(id, (nodeOwnIds.get(id) || 0) + 1);

const top = (m) => [...m].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).map(([k, c]) => `\`${k}\` ${c}`).join('; ') || 'none';
const L = ['# ENGINE STEP 7, unit 2 (a2): the world pulse\'s other readers and the regional state, today beside keyed (tool `tools/u6-a2.mjs`)', '',
  `Births: ${n} (the corpus \`r2\`, each tree's own births).`, '', '## TOWNS WHOSE READ MOVES, BY READER', '', '| Reader | Towns |', '|---|---|',
  ...READERS.map((r) => `| ${r} | ${moved[r]} |`), '',
  '## THE SIGNING\'S COUNT (N-9 point 3 (d)): keyed import ids that no supplier answers by the same id (the 720 as one pool)', '',
  '| State | Import ids (town by id) | Unanswered |', '|---|---|---|',
  `| today (both sides read today) | ${today.total} | ${today.unanswered} |`,
  `| THE GAP since (a1) (buyer keyed, supplier read today) | ${gap.total} | ${gap.unanswered} |`,
  `| after (a2) (both keyed) | ${after.total} | ${after.unanswered} |`, '',
  `Unanswered after (a2), by id (towns): ${top(after.ids)}.`, '', `Unanswered in THE GAP, by id (towns): ${top(gap.ids)}.`, '',
  '## FIND 2: THE KERNEL\'S LINK INPUTS THAT ARE A GOOD\'S OWN ID (printed raw by `supplyWebWarfare`)', '',
  `Towns' shippable keyed import ids that are a good's own id and that another town of the pool exports, by id (towns): ${top(printed)}.`, '',
  '## FIND 1: NODE GOODS THAT CARRY A GOOD\'S OWN ID (they reach the channels)', '',
  `Towns: ${nodeOwnTowns}. By id (towns): ${top(nodeOwnIds)}.`, ''];
writeFileSync(out, L.join('\n'));
console.log(L.slice(0, 22).join('\n'));
