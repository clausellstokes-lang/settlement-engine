// ENGINE STEP 14, (a4) THE PRINTED PRICE LIST, A MEASURE (N-7 point 4 (1) (a4); N-51 point 2 (e)). Changes nothing under
// src or tests. Two trees: OLD and NEW. The 720 births of the corpus `r2`, born once by the old tree. For each town, the
// lists the page prints (`tradeListsAsPrinted`, the old tree's) priced by each tree's `deriveMarketPrices` with no world
// (every band adequate, as at a birth). Every printed row that moves, old beside new, by entry; and THE BOUND: every
// row the new tree prints names a good the town trades (the good is one the entry names, read by the goods' table, or
// the entry names no good and the row is the old tree's own).
// Run from the repository root: node <this file> <old-tree> <new-tree> <out.md> [limit]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [oldTree, newTree, out, lim] = process.argv.slice(2);
const limit = Number(lim || Infinity);
const at = (t, p) => import(resolve(t, p));
const MO = await at(oldTree, 'src/domain/display/marketPrices.js');
const MN = await at(newTree, 'src/domain/display/marketPrices.js');
const PO = await at(oldTree, 'src/domain/display/priceListNames.js');
const PN = await at(newTree, 'src/domain/display/priceListNames.js');
const { tradeListsAsPrinted } = await at(oldTree, 'src/domain/display/tradeListDisplay.js');
const { tradeListsAsPrinted: tradeListsAsPrintedNew } = await at(newTree, 'src/domain/display/tradeListDisplay.js');
const { catalogueGoodsOfEntry } = await at(newTree, 'src/domain/supply/listEntryGoods.js');
const { SUPPLY_GOODS } = await at(newTree, 'src/data/supplyGoods.js');
const { generateSettlementPipeline } = await at(oldTree, 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at(oldTree, 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at(oldTree, 'src/store/configSlice.js');
const { censusPlan, configOf } = await at(oldTree, 'tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const rowsOfEntry = (P, e) => {
  if (typeof P.priceListGoods === 'function') return P.priceListGoods(e);
  const g = P.priceListGood(e); return g ? [g] : [];
};
const show = (rs) => rs.length ? rs.map((r) => `${r.label} \`${r.id}\``).join(' + ') : '(no row)';
const bump = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
const tally = { towns: 0, townsMoved: 0, rowsOld: 0, rowsNew: 0, entries: 0, entriesMoved: 0, untraded: 0, quoteFieldsMoved: 0, highlightMoved: 0, printedListsMoved: 0 };
const moves = new Map(); const townsOf = new Map(); const untraded = new Map();

for (const row of censusPlan('r2')) {
  if (tally.towns >= limit) break;
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  tally.towns += 1;
  const eco = s.economicState || {};
  const lists = tradeListsAsPrinted({ ...s, economicState: eco }, {});
  // N-57 point 4: THE ENTRY AS PRINTED DOES NOT MOVE (the page's lists read by each tree)
  if (JSON.stringify(lists) !== JSON.stringify(tradeListsAsPrintedNew({ ...s, economicState: eco }, {}))) tally.printedListsMoved += 1;
  const args = { economicState: eco, worldState: null, settlementId: row.seed, flowDrift: null, exportsShown: lists.exports, importsShown: lists.imports };
  const a = MO.deriveMarketPrices(args); const b = MN.deriveMarketPrices(args);
  tally.rowsOld += a.exports.length + a.imports.length; tally.rowsNew += b.exports.length + b.imports.length;
  if (JSON.stringify(a) !== JSON.stringify(b)) tally.townsMoved += 1;
  if (JSON.stringify(a.highlight) !== JSON.stringify(b.highlight)) tally.highlightMoved += 1;
  for (const [side, list] of [['export', lists.exports], ['import', lists.imports]]) {
    for (const e of list || []) {
      tally.entries += 1;
      const o = rowsOfEntry(PO, e); const n = rowsOfEntry(PN, e);
      // THE BOUND: each new row's good is one the entry names (keyed), or the entry names none and the row is the old one.
      const named = catalogueGoodsOfEntry(e).map((g) => g.id);
      for (const r of n) {
        const ok = named.includes(r.id) || o.some((x) => x.id === r.id && x.label === r.label);
        if (!ok) { tally.untraded += 1; bump(untraded, `${side} | "${e}" | ${r.label} \`${r.id}\` | named: ${named.join(' + ') || '(none)'}`); }
      }
      if (show(o) === show(n)) continue;
      tally.entriesMoved += 1;
      const key = `${side} | "${e}" | ${show(o)} | ${show(n)}`;
      bump(moves, key);
      if (!townsOf.has(key)) townsOf.set(key, []);
      if (townsOf.get(key).length < 2) townsOf.get(key).push(row.seed);
    }
  }
}

const sorted = [...moves].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1));
const L = [];
L.push('# ENGINE STEP 14, (a4) the printed price list read through the door: every printed row that moves, old beside new');
L.push('');
L.push(`The old tree \`${oldTree}\` beside the new \`${newTree}\`; the corpus \`r2\`, ${tally.towns} births. Each town's printed lists (\`tradeListsAsPrinted\`) priced by each tree's \`deriveMarketPrices\` with no world (every band adequate, as at a birth). An entry's rows are \`priceListGoods\` where the tree has it, else \`priceListGood\`.`);
L.push('');
L.push('| Item | Read |');
L.push('|---|---|');
L.push(`| Towns whose price list moves at all | ${tally.townsMoved} |`);
L.push(`| Towns whose highlight moves | ${tally.highlightMoved} |`);
L.push(`| Towns whose printed trade lists move (\`tradeListsAsPrinted\`, each tree's; N-57 point 4: must be 0) | ${tally.printedListsMoved} |`);
L.push(`| Printed rows, old; new (after the page's dedupe by id) | ${tally.rowsOld}; ${tally.rowsNew} |`);
L.push(`| Entries read; entries whose rows move | ${tally.entries}; ${tally.entriesMoved} |`);
L.push(`| Distinct moves (side, entry, old, new) | ${moves.size} |`);
L.push(`| THE BOUND: rows the new tree prints that name a good the entry does not name (and are not the old row) | ${tally.untraded} |`);
L.push('');
if (untraded.size) {
  L.push('## ROWS THAT WOULD PRINT A GOOD THE TOWN DOES NOT TRADE (A STOP)');
  L.push('');
  L.push('| Side, entry, new row, the goods the entry names | Count |');
  L.push('|---|---|');
  for (const [k, n] of [...untraded].sort((x, y) => y[1] - x[1])) L.push(`| ${k} | ${n} |`);
  L.push('');
}
L.push('## EVERY MOVED ROW, OLD BESIDE NEW (for the owner)');
L.push('');
L.push('| Side | Entry as printed | Old row(s) | New row(s) | Entries | Towns (first two) |');
L.push('|---|---|---|---|---|---|');
for (const [k, n] of sorted) {
  const [side, entry, o, nn] = k.split(' | ');
  L.push(`| ${side} | ${entry} | ${o} | ${nn} | ${n} | ${townsOf.get(k).join(', ')} |`);
}
writeFileSync(out, L.join('\n') + '\n');
console.log(JSON.stringify(tally));
