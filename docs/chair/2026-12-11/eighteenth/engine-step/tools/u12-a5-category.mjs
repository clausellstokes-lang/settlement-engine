// ENGINE STEP 15, (a5) THE CATEGORY BRIDGE, MEASURED FIRST (N-7 point 4 (3)). Changes nothing under src or tests. One
// tree. For every entry that names a good (the door's own reading, `listEntryGoods.js :: goodsOfEntryName`): the
// category its label reads (`finishedGoodsCategoryOf`, the bridge's function in `domain/region/tradeLinks.js`), beside
// the category each good's printed name reads through the same function, beside the good's bucket. Two populations:
// (A) every name the goods' table reads (each good's printed name and names, and the compound names), as written;
// (B) every entry on the two lists of the 720 births of the corpus `r2`, with its count.
// An entry AGREES where every good it names reads, by its printed name, the category its label reads.
// Run from the repository root: node <this file> <tree> <out.md> [limit]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [tree, out, lim] = process.argv.slice(2);
const limit = Number(lim || Infinity);
const at = (p) => import(resolve(tree, p));
const { finishedGoodsCategoryOf } = await at('src/data/finishedGoodsCategory.js');
const { SUPPLY_GOODS, SUPPLY_COMPOUND_NAMES } = await at('src/data/supplyGoods.js');
const { GOOD_BUCKETS } = await at('src/data/goodBuckets.js');
const { goodsOfEntryName } = await at('src/domain/supply/listEntryGoods.js');
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const cat = (s) => finishedGoodsCategoryOf(s) ?? '(none)';
const bucketOf = (k) => (Object.prototype.hasOwnProperty.call(GOOD_BUCKETS, k) ? GOOD_BUCKETS[k].bucket : '(no row)');
const read = (entry) => {
  const keys = goodsOfEntryName(entry);
  if (!keys) return null;
  const goods = keys.map((k) => ({ k, name: SUPPLY_GOODS[k].name, cat: cat(SUPPLY_GOODS[k].name), bucket: bucketOf(k) }));
  const label = cat(entry);
  const agree = goods.every((g) => g.cat === label);
  return { entry, label, goods, agree };
};
const rowOf = (r, extra = '') => `| "${r.entry}" | ${r.label} | ${r.goods.map((g) => `${g.name} (\`${g.k}\`): ${g.cat}`).join('; ')} | ${r.goods.map((g) => g.bucket).join('; ')} | ${r.agree ? 'agree' : 'DIFFER'} |${extra}`;

// (A) the table's whole vocabulary
const vocab = new Set();
for (const g of Object.values(SUPPLY_GOODS)) for (const n of [g.name, ...g.names]) vocab.add(n);
for (const n of Object.keys(SUPPLY_COMPOUND_NAMES)) vocab.add(n);
const A = [...vocab].map(read).filter(Boolean);

// (B) the 720's entries
const seen = new Map();
let towns = 0; let entries = 0; let named = 0; let townsLinked = 0; let townsBridged = 0; let bridged = 0;
for (const row of censusPlan('r2')) {
  if (towns >= limit) break;
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  towns += 1;
  const eco = s.economicState || {};
  const tl = Array.isArray(eco.tradeLinks) ? eco.tradeLinks : [];
  if (tl.length) townsLinked += 1;
  const bl = tl.filter((l) => l && l.viaCategory);
  if (bl.length) { townsBridged += 1; bridged += bl.length; }
  for (const [side, list] of [['export', eco.primaryExports], ['import', eco.primaryImports]]) {
    for (const e of list || []) {
      if (typeof e !== 'string') continue;
      entries += 1;
      const r = read(e);
      if (!r) continue;
      named += 1;
      const key = `${side}\u0000${e}`;
      if (!seen.has(key)) seen.set(key, { side, r, n: 0, towns: new Set() });
      const v = seen.get(key); v.n += 1; v.towns.add(row.seed);
    }
  }
}
const B = [...seen.values()];

const L = [];
L.push('# ENGINE STEP 15, (a5) the category bridge, measured first: label beside printed name beside bucket');
L.push('');
L.push(`The tree \`${tree}\`. The bridge's function: \`finishedGoodsCategoryOf\` (\`src/data/finishedGoodsCategory.js\`), read by \`deriveTradeLinks\` (\`src/domain/region/tradeLinks.js\`) on our side and the neighbour's. An entry names goods by \`goodsOfEntryName\`. AGREE: every good the entry names reads, by its printed name, the category the entry's label reads.`);
L.push('');
L.push('| Item | Read |');
L.push('|---|---|');
L.push(`| (A) names the goods' table reads | ${A.length}; DIFFER ${A.filter((r) => !r.agree).length} |`);
L.push(`| (A) of them, the label reads a category | ${A.filter((r) => r.label !== '(none)').length}; DIFFER among them ${A.filter((r) => r.label !== '(none)' && !r.agree).length} |`);
L.push(`| (B) births; entries on the two lists; entries that name a good | ${towns}; ${entries}; ${named} |`);
L.push(`| (B) towns with any trade link at birth; towns with a bridged link (\`viaCategory\`); bridged links | ${townsLinked}; ${townsBridged}; ${bridged} |`);
L.push(`| (B) distinct (side, entry) that name a good | ${B.length}; DIFFER ${B.filter((v) => !v.r.agree).length} (entries ${B.filter((v) => !v.r.agree).reduce((a, v) => a + v.n, 0)}) |`);
L.push(`| (B) of them, the label reads a category | ${B.filter((v) => v.r.label !== '(none)').length}; DIFFER among them ${B.filter((v) => v.r.label !== '(none)' && !v.r.agree).length} |`);
L.push('');
L.push('## (B) EVERY (SIDE, ENTRY) OF THE 720 WHERE LABEL AND PRINTED NAME DIFFER');
L.push('');
L.push('| Side | Entry | Label reads | Each good: printed name reads | Bucket(s) | | Entries | Towns |');
L.push('|---|---|---|---|---|---|---|---|');
for (const v of B.filter((x) => !x.r.agree).sort((x, y) => y.n - x.n || (x.r.entry < y.r.entry ? -1 : 1))) {
  L.push(`| ${v.side} ${rowOf(v.r, ` ${v.n} | ${v.towns.size} |`)}`);
}
L.push('');
L.push('## (B) EVERY (SIDE, ENTRY) OF THE 720 WHERE THEY AGREE AND THE LABEL READS A CATEGORY');
L.push('');
L.push('| Side | Entry | Label reads | Each good: printed name reads | Bucket(s) | | Entries | Towns |');
L.push('|---|---|---|---|---|---|---|---|');
for (const v of B.filter((x) => x.r.agree && x.r.label !== '(none)').sort((x, y) => y.n - x.n)) {
  L.push(`| ${v.side} ${rowOf(v.r, ` ${v.n} | ${v.towns.size} |`)}`);
}
L.push('');
L.push('## (A) EVERY NAME OF THE GOODS\' TABLE WHERE LABEL AND PRINTED NAME DIFFER');
L.push('');
L.push('| Name | Label reads | Each good: printed name reads | Bucket(s) | |');
L.push('|---|---|---|---|---|');
for (const r of A.filter((x) => !x.agree).sort((x, y) => (x.entry < y.entry ? -1 : 1))) L.push(rowOf(r));
writeFileSync(out, L.join('\n') + '\n');
console.log(JSON.stringify({ A: A.length, Adiffer: A.filter((r) => !r.agree).length, towns, entries, named, townsLinked, townsBridged, bridged, B: B.length, Bdiffer: B.filter((v) => !v.r.agree).length }));
