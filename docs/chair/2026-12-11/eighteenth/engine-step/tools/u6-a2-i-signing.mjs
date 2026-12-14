// ENGINE STEP 8, unit 2 (a2) (i): THE SIGNING'S CHANNEL ITEMS (the chair's ruling of 05:27 UTC, N-12 point 3; changes
// nothing under src or tests). Two trees: OLD (today's reading, before (a2)) and NEW ((a2) whole). The 720 births of the
// corpus `r2` (born once, by the old tree) are cut into pools of six in the plan's order. For each pool: a fresh graph by
// each tree's `deriveGraphWithDiscoveredCandidates`, the new tree's derived again INTO the old one (a stored graph), and
// the new tree's derived again into its own fresh graph (discovery twice). Counts:
//   (a) every good that leaves or joins a channel (same type, from and to), by good and by cause; the channels (type,
//       from, to) no longer minted; A TRUE DEPENDENCY LOST: a pair whose two towns' own records share a good of the
//       goods' table (the exporter sells it, the importer buys it, each entry by `goodsOfListName`) and whose new channel
//       does not carry that good's keyed id. Any is a STOP;
//   (b) discovery twice at the new tree: ids minted, ids lost;
//   (c) channels of the stored graph the re-derived graph no longer holds;
//   (ii)'s count: node goods (the regional state's exports and imports) and channel goods carrying a good's own id that the old tree's reader (`normalizeGood`) reads as
//       another id, beside the new tree's one reading (`keyedGoodId`).
// Run from the repository root: node <this file> <old-tree> <new-tree> <out.md> [limit]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const [oldTree, newTree, out, lim] = process.argv.slice(2);
const limit = Number(lim || Infinity);
const at = (t, p) => import(resolve(t, p));
const O = await at(oldTree, 'src/domain/region/discoverDependencyCandidates.js');
const N = await at(newTree, 'src/domain/region/discoverDependencyCandidates.js');
const { ensureRegionalGraph } = await at(oldTree, 'src/domain/region/graph.js');
const NS = await at(newTree, 'src/domain/region/deriveRegionalState.js');
const { normalizeGood } = await at(oldTree, 'src/domain/region/goodsCatalog.js');
const { keyedGoodId, catalogueGoodsOfEntry } = await at(newTree, 'src/domain/supply/listEntryGoods.js');
const { goodsOfListName } = await at(newTree, 'src/domain/supply/supplyLaws.js');
const { GOOD_BUCKETS } = await at(newTree, 'src/data/goodBuckets.js');
const { generateSettlementPipeline } = await at(oldTree, 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at(oldTree, 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at(oldTree, 'src/store/configSlice.js');
const { censusPlan, configOf } = await at(oldTree, 'tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const now = '2026-12-13T00:00:00.000Z';
const saves = []; let n = 0;
for (const row of censusPlan('r2')) {
  if (n >= limit) break;
  const R = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  n += 1;
  saves.push({ id: row.seed, name: R.name || row.seed, tier: R.tier, settlement: { ...R, id: row.seed } });
}
const pools = []; for (let i = 0; i < saves.length; i += 6) pools.push(saves.slice(i, i + 6));
const tf = (c) => `${c.type}|${c.from}|${c.to}`;
const econ = (s) => s?.settlement?.economicState || {};
const exportsOf = (s) => [...(econ(s).primaryExports || []), ...(econ(s).exports || []), ...(econ(s).transit || [])];
const importsOf = (s) => [...(econ(s).primaryImports || []), ...(econ(s).imports || []), ...(econ(s).necessityImports || [])];
const keyedOfKey = (k) => (Object.prototype.hasOwnProperty.call(GOOD_BUCKETS, k) && GOOD_BUCKETS[k].catalogueId) || `supply.${k}`;
const keysOf = (list) => { const s = new Set(); for (const e of list) for (const k of (typeof e === 'string' ? goodsOfListName(e) : null) || []) s.add(k); return s; };
const sides = (c) => (c.type === 'trade_dependency' ? [c.from, c.to] : c.type === 'export_market' ? [c.to, c.from] : null);
const tally = (m, k, d = 1) => m.set(k, (m.get(k) || 0) + d);

const leave = new Map(); const join = new Map(); const tfLost = new Map(); const trueLost = [];
let tf0n = 0; let tfFn = 0; let lostStored = 0; let twiceMint = 0; let twiceLost = 0;
let ownOld = 0; let ownNew = 0; let ownSeen = 0;
const lines = new Map(); let rawPrinted = 0;
for (const pool of pools) {
  const byId = new Map(pool.map((s) => [String(s.id), s]));
  const g0 = O.deriveGraphWithDiscoveredCandidates(pool, ensureRegionalGraph(undefined, { now }), { now });
  const gF = N.deriveGraphWithDiscoveredCandidates(pool, ensureRegionalGraph(undefined, { now }), { now });
  const g1 = N.deriveGraphWithDiscoveredCandidates(pool, g0, { now });
  const g2 = N.deriveGraphWithDiscoveredCandidates(pool, gF, { now });
  const iF = new Set(gF.channels.map((c) => c.id)); const i2 = new Set(g2.channels.map((c) => c.id)); const i1 = new Set(g1.channels.map((c) => c.id));
  twiceMint += [...i2].filter((id) => !iF.has(id)).length; twiceLost += [...iF].filter((id) => !i2.has(id)).length;
  lostStored += g0.channels.filter((c) => !i1.has(c.id)).length;
  const m0 = new Map(g0.channels.map((c) => [tf(c), c])); const mF = new Map(gF.channels.map((c) => [tf(c), c]));
  tf0n += m0.size; tfFn += mF.size;
  for (const [k, c] of m0) if (!mF.has(k)) tally(tfLost, c.type);
  for (const k of new Set([...m0.keys(), ...mF.keys()])) {
    const c0 = m0.get(k); const cF = mF.get(k); const c = c0 || cF; const sd = sides(c);
    if (!sd) continue;
    const [ex, im] = sd.map((id) => byId.get(String(id)));
    const ids0 = new Set((c0?.goods || []).map((g) => String(g.id))); const idsF = new Set((cF?.goods || []).map((g) => String(g.id)));
    const exList = exportsOf(ex); const imList = importsOf(im);
    for (const g of ids0) if (!idsF.has(g)) {
      const entries = [...exList.filter((e) => normalizeGood(e)?.id === g), ...imList.filter((e) => normalizeGood(e)?.id === g)];
      const keys = [...keysOf(entries)];
      const cause = !entries.length ? 'other' : !keys.length ? 'names no good (other)'
        : keys.some((kk) => !GOOD_BUCKETS[kk]?.catalogueId) ? "the table's none (today's loose match of a good with no id)"
          : "today's reading matched a label loosely (the entries' keyed goods differ)";
      tally(leave, `${g} | ${cause}`);
    }
    for (const g of idsF) if (!ids0.has(g)) tally(join, `${g} | ${g.startsWith('supply.') ? "the table's none (a good read by its own key)" : 'keyed by its row (today read it as another id)'}`);
    const shared = [...keysOf(exList)].filter((kk) => keysOf(imList).has(kk));
    for (const kk of shared) if (!idsF.has(keyedOfKey(kk))) trueLost.push(`${k}: ${kk}`);
  }
  for (const c of gF.channels) {
    const printed = [c.explanation || '', ...(c.goods || []).map((g) => String(g.label || ''))].join(' ');
    if (printed.includes('supply.')) rawPrinted += 1;
    if (c.type !== 'trade_dependency') continue;
    for (const g of c.goods || []) {
      if (!String(g.id).startsWith('supply.')) continue;
      const row = lines.get(g.id) || { pools: new Set(), label: String(g.label), ex: null };
      row.pools.add(pools.indexOf(pool));
      if (!row.ex) row.ex = { old: m0.get(tf(c))?.explanation || '(no such channel before (a2))', now: c.explanation };
      lines.set(g.id, row);
    }
  }
  for (const g of [...pool.flatMap((sv) => { const st = NS.deriveRegionalState(sv); return [...st.exports, ...st.imports]; }), ...gF.channels.flatMap((c) => c.goods || [])]) {
    if (!g || typeof g.id !== 'string' || !g.id.startsWith('supply.')) continue;
    ownSeen += 1;
    if (normalizeGood(g)?.id !== g.id) ownOld += 1;
    if (keyedGoodId(g) !== g.id) ownNew += 1;
  }
}
void catalogueGoodsOfEntry;
const rows = (m) => [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([k, v]) => `| ${k.split(' | ').join(' | ')} | ${v} |`);
const L = ["# ENGINE STEP 8, unit 2 (a2) (i): the signing's channel items (tool `tools/u6-a2-i-signing.mjs`)", '',
  `Births: ${n} (the corpus \`r2\`), in ${pools.length} pools of six in the plan's order. Old tree \`${oldTree}\` (before (a2)); new tree \`${newTree}\` ((a2) whole).`, '',
  '| Count | Read |', '|---|---|',
  `| Channels by (type, from, to): old fresh graphs; new fresh graphs | ${tf0n}; ${tfFn} |`,
  `| (a) Channels (type, from, to) no longer minted, by type | ${[...tfLost].map(([t, v]) => `${t} ${v}`).join('; ') || 'none'} |`,
  `| (a) A TRUE DEPENDENCY LOST (the two towns' own records share a good the new channel does not carry) | ${trueLost.length} |`,
  `| (b) Discovery twice at the new tree: ids minted; ids lost | ${twiceMint}; ${twiceLost} |`,
  `| (c) Channels of a stored graph the re-derived graph no longer holds | ${lostStored} |`,
  `| (ii) Node and channel goods carrying an own id (fresh new graphs): read as another id by the old reader; by the one reading | ${ownOld} of ${ownSeen}; ${ownNew} of ${ownSeen} |`, '',
  '## (a) Goods that leave a channel (same type, from and to), by good and cause', '', '| Good | Cause | Channels |', '|---|---|---|', ...rows(leave), '',
  '## (a) Goods that join a channel, by good and cause', '', '| Good | Cause | Channels |', '|---|---|---|', ...rows(join), '',
  '## The printed lines old beside new: a channel\'s goods label (propagation :875, :1009) and its explanation, one example per good carrying its own id', '',
  `Printed labels or explanations in the new graphs holding a good's raw own id (\`supply.\`): ${rawPrinted}.`, '',
  '| Good | Its printed label | Pools | Example, old | Example, (a2) |', '|---|---|---|---|---|',
  ...[...lines].sort((x, y) => y[1].pools.size - x[1].pools.size).map(([id, r]) => `| \`${id}\` | ${r.label} | ${r.pools.size} | ${r.ex.old} | ${r.ex.now} |`), '',
  ...(trueLost.length ? ['## TRUE DEPENDENCIES LOST (a STOP)', '', ...trueLost.slice(0, 50).map((x) => `- ${x}`), ''] : [])];
writeFileSync(out, L.join('\n'));
console.log(L.slice(0, 14).join('\n'));
