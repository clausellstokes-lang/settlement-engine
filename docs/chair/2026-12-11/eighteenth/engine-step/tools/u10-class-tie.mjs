// ENGINE STEP 13: THE TIE, WIDENED (N-43 point 5 (d); N-44 point 3; a measure, nothing built). For each pair (entry,
// house) that enters the makers' table as ruled (`u9-class-judgement.mjs :: enters`, the signed table's pairs beside
// them): IS THERE A ROSTER ON WHICH THE EXPORT WRITER WRITES THE ENTRY WITH THAT HOUSE AND DOES NOT WRITE IT WITHOUT
// IT, the land at hand, the entry's other gates opened by other houses (THE COMPANIONS)? The writer is executed whole
// (`computeActiveChains`, `deriveExportsFromChains`, the service exports) on each roster, at each tier and route of
// SETTINGS; WITH and WITHOUT are read at the same tier, route and land. A transit entry is not the entry (the kernel
// skips it), so a transit write ties nothing. WIDENED from ENGINE STEP 12's
// `u9-class-tie.mjs` as its RESUME PLAN words it:
//   (1) THE LAND: a ground that gives the entry (`RESOURCE_DATA[..].tradeGoods`), AND every ground that starts a chain
//       whose outputs name the entry (the chain's own resource, its substitutes, `RESOURCE_TO_CHAINS`), alone or two
//       together (a sawn good asks the sawmill's timber beside its own ground);
//   (2) THE COMPANIONS: the houses any gate word lets in for that entry (as before) AND the houses the processors of
//       those chains name (`processorPatternIdSet`), none, one or two of them;
//   (3) THE MADE LIST'S WORDS OUT (N-44 point 3 (b)): an entry that is no export entry (no ground gives it, no chain
//       outputs it, no service writes it) and is a word of the made list's own tables takes no row; it is tabled by
//       name with its count and is not searched.
// THE HOUSE ALONE STAYS THE TIE for every pair that holds it: the companions are tried none first. A pair that ties
// neither way is NOT ENTERED and is named for the chair, with what the writer wanted that the rosters could not give.
// Changes nothing under src or tests. Run from the repository root:
//   node <this file> <tree> <pairs.json from u9-class-pairs.mjs> <out.md> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { enters } from './u9-class-judgement.mjs';

const [tree, pairsPath, out, outJson] = process.argv.slice(2);
const at = (p) => import(resolve(tree, p));
const CAC = await at('src/generators/computeActiveChains.js');
const { RESOURCE_DATA } = await at('src/data/goods/identity.js');
const { SUPPLY_CHAIN_NEEDS, RESOURCE_TO_CHAINS } = await at('src/data/goods/chains.js');
const { resourceKeyForLabel } = await at('src/domain/resourceSemantics.js');
const { processorPatternIdSet } = await at('src/domain/institutions/processorMatch.js');
const { ALL_CATALOG_NAMES } = await at('src/domain/institutions/institutionCategory.js');
const { catalogIdForName } = await at('src/data/institutionalCatalog.js');
const { ENTRY_MAKING_HOUSES } = await at('src/data/entryMakingHouses.js');
const { pairs } = JSON.parse(readFileSync(pairsPath, 'utf8'));

// Every catalogue house by id (its first catalogue name), stamped as a birth stamps it.
const NAME = new Map();
for (const name of ALL_CATALOG_NAMES) { const id = catalogIdForName(name); if (id && !NAME.has(id)) NAME.set(id, name); }
const houseOf = (id) => ({ name: NAME.get(id) || id, catalogId: id });

// The chains whose outputs name an entry, and the grounds that start them.
const CHAINS = [];
for (const [needKey, need] of Object.entries(SUPPLY_CHAIN_NEEDS)) for (const c of need.chains) {
  const outputs = new Set([...(c.outputs || []), ...Object.values(c.outputsByResource || {}).flat()]);
  const grounds = new Set([resourceKeyForLabel(c.resource), ...(c.resourceSubstitutes || []).map(resourceKeyForLabel)].filter(Boolean));
  for (const [rk, addrs] of Object.entries(RESOURCE_TO_CHAINS)) if (addrs.includes(`${needKey}.${c.id}`)) grounds.add(rk);
  const procs = [...(c.processingInstitutions || []), ...Object.values(c.processingInstitutionsByResource || {}).flat()];
  const procIds = new Set(procs.flatMap((p) => [...processorPatternIdSet(p)]).filter((id) => NAME.has(id)));
  CHAINS.push({ address: `${needKey}.${c.id}`, outputs, grounds, procIds });
}
const landOf = (entry) => Object.keys(RESOURCE_DATA).filter((rk) => (RESOURCE_DATA[rk]?.tradeGoods || []).includes(entry));
const chainsOf = (entry) => CHAINS.filter((c) => c.outputs.has(entry));

// THE EXPORT ENTRIES: what a ground gives, what a chain outputs, what a service writes (the service map's export labels,
// the port's two services), and the signed table's own entries.
const SERVICE_TABLE = /^INSTITUTIONAL_SERVICE_MAP|^WATER_WORKING|^airship/;
const EXPORT_ENTRIES = new Set([
  ...Object.values(RESOURCE_DATA).flatMap((rd) => rd?.tradeGoods || []),
  ...CHAINS.flatMap((c) => [...c.outputs]),
  ...pairs.filter((p) => SERVICE_TABLE.test(p.table)).flatMap((p) => p.entries).filter((e) => !/not exported\)$/.test(e)),
  ...Object.keys(ENTRY_MAKING_HOUSES),
]);
const MADE_LIST_TABLES = new Set(['GOOD_WORKING_HOUSES', 'LAND_GOOD_HOUSES', 'MADE_HERE_WORKING_HOUSES', 'MADE_HERE_KEYWORD_WIDENING']);

const TIERS = ['town', 'city', 'metropolis'];
const ROUTES = ['road', 'port', 'river', 'crossroads'];
const SETTINGS = TIERS.flatMap((t) => ROUTES.map((r) => [t, r]));
const memo = new Map();
/** Does the writer write the entry on this roster, land, tier and route? */
function writes(entry, ids, grounds, [tier, route]) {
  const key = `${[...ids].sort().join(',')}|${grounds.join(',')}|${tier}|${route}`;
  let list = memo.get(key);
  if (!list) {
    const insts = ids.map(houseOf);
    const chains = CAC.computeActiveChains(insts, grounds, tier, route);
    const ex = CAC.deriveExportsFromChains(chains, grounds, tier, route, [], {}, [], insts);
    const sv = CAC.deriveServiceExports(CAC.deriveInstitutionalServices(insts));
    list = new Set([...ex, ...sv].filter((e) => !e.includes(' (transit)'))); // the kernel reads no transit entry (supplyKernel.js :: makingHousesOf)
    memo.set(key, list);
  }
  return list.has(entry);
}

// The entering pairs, and the companions' pool by entry (the houses a gate word lets in for it).
const gatePool = new Map(); const entering = new Map(); const tablesOf = new Map();
for (const p of pairs) for (const e of p.entries) {
  if (!gatePool.has(e)) gatePool.set(e, new Set()); gatePool.get(e).add(p.id);
  if (!tablesOf.has(e)) tablesOf.set(e, new Set()); tablesOf.get(e).add(p.table);
  if (enters(p.id, e)) entering.set(`${p.id}|${e}`, { id: p.id, entry: e, signed: false });
}
for (const [e, ids] of Object.entries(ENTRY_MAKING_HOUSES)) for (const id of ids) entering.set(`${id}|${e}`, { id, entry: e, signed: true });

const rows = []; const madeWords = [];
for (const { id, entry, signed } of entering.values()) {
  const tables = [...(tablesOf.get(entry) || [])];
  if (!EXPORT_ENTRIES.has(entry) && tables.length && tables.every((t) => MADE_LIST_TABLES.has(t))) {
    madeWords.push({ entry, id, house: NAME.get(id) || id, tables }); continue;
  }
  const cs = chainsOf(entry);
  const cands = [...new Set([...landOf(entry), ...cs.flatMap((c) => [...c.grounds])])];
  const groundSets = [[], ...cands.map((g) => [g]), ...cands.flatMap((g, i) => cands.slice(i + 1).map((h) => [g, h]))];
  const pool = [...new Set([...(gatePool.get(entry) || []), ...cs.flatMap((c) => [...c.procIds])])].filter((x) => x !== id);
  const tries = [[], ...pool.map((x) => [x]), ...pool.flatMap((x, i) => pool.slice(i + 1).map((y) => [x, y]))];
  let tie = null;
  outer: for (const C of tries) for (const g of groundSets) for (const s of SETTINGS) {
    if (writes(entry, [id, ...C], g, s) && !writes(entry, C, g, s)) { tie = { C, g, s }; break outer; }
  }
  // What the writer wanted, where no roster tied: is the entry written on any roster tried, with the house or without it?
  let want = '';
  if (!tie) {
    const everWith = tries.some((C) => groundSets.some((g) => SETTINGS.some((s) => writes(entry, [id, ...C], g, s))));
    const pos = cs.map((c) => `${c.address} (output ${[...c.outputs].indexOf(entry) + 1})`).join(', ');
    want = !EXPORT_ENTRIES.has(entry) ? 'no ground gives it, no chain outputs it, no service writes it: the writer never writes the entry'
      : !everWith ? `the writer writes the entry on no roster tried with this house (chains: ${pos || 'none'}; grounds: ${cands.join(', ') || 'none'}; companions: ${pool.length})`
      : 'every roster that writes it with this house writes it without the house too: the house opens no gate of the entry the others leave shut';
  }
  rows.push({ entry, id, house: NAME.get(id) || id, signed, tie, want, pool: pool.length });
}
rows.sort((a, b) => a.entry.localeCompare(b.entry) || a.house.localeCompare(b.house));
madeWords.sort((a, b) => a.entry.localeCompare(b.entry) || a.house.localeCompare(b.house));
const alone = rows.filter((r) => r.tie && !r.tie.C.length);
const withC = rows.filter((r) => r.tie && r.tie.C.length);
const none = rows.filter((r) => !r.tie);
const fmtS = (s) => `${s[0]}, ${s[1]}`;
const L = ['# ENGINE STEP 13: THE TIE, WIDENED (tool `tools/u10-class-tie.mjs`; a measure, nothing built; N-43 point 5 (d), N-44 point 3)', '',
  `THE HEAD: pairs entering the makers' table as ruled, the signed five's included: ${rows.length + madeWords.length}. THE MADE LIST'S WORDS, no export entry, OUT (N-44 point 3 (b)): ${madeWords.length} pairs over ${new Set(madeWords.map((m) => m.entry)).size} words. SEARCHED: ${rows.length}. TIED ALONE: ${alone.length}. TIED WITH COMPANIONS: ${withC.length}. NOT TIED (not entered; named for the chair): ${none.length}, ${(100 * none.length / Math.max(1, rows.length)).toFixed(1)}% of those searched (the STOP is above 20%).`, '',
  `THE SEARCH: the writer executed whole on each roster at the tiers ${TIERS.join(', ')} and the routes ${ROUTES.join(', ')}; WITH and WITHOUT read at the same tier, route and land. The land: none, then each ground that gives the entry or starts a chain that outputs it, then two such together. The companions: none, then one, then two, of the houses a gate word lets in for the entry and the houses the chains' processors name.`, '',
  '## THE MADE LIST\'S WORDS (N-44 point 3 (b)): NO ROW IN THE MAKERS\' TABLE', '',
  '| Word | House | The made list\'s tables that name it |', '|---|---|---|'];
for (const m of madeWords) L.push(`| "${m.entry}" | ${m.house} | ${m.tables.join(', ')} |`);
L.push('', '## NOT TIED: NOT ENTERED, NAMED FOR THE CHAIR (what the writer wanted that the rosters could not give)', '',
  '| Entry | House | What the writer wanted |', '|---|---|---|');
for (const r of none) L.push(`| "${r.entry}" | ${r.house}${r.signed ? ' (signed)' : ''} | ${r.want} |`);
L.push('', '## EVERY PAIR SEARCHED', '', '| Entry | House | Tie | Companions | Land | Tier, route |', '|---|---|---|---|---|---|');
for (const r of rows) L.push(`| "${r.entry}" | ${r.house}${r.signed ? ' (signed)' : ''} | ${!r.tie ? 'NOT TIED' : r.tie.C.length ? 'with companions' : 'alone'} | ${r.tie ? r.tie.C.map((x) => NAME.get(x) || x).join(', ') || '(none)' : ''} | ${r.tie ? r.tie.g.join(', ') || '(none)' : ''} | ${r.tie ? fmtS(r.tie.s) : ''} |`);
writeFileSync(out, L.join('\n') + '\n');
writeFileSync(outJson, JSON.stringify({
  madeWords: madeWords.map(({ entry, id }) => ({ entry, id })),
  tied: rows.filter((r) => r.tie).map((r) => ({ entry: r.entry, id: r.id, companions: r.tie.C, grounds: r.tie.g, tier: r.tie.s[0], route: r.tie.s[1] })),
  untied: none.map((r) => ({ entry: r.entry, id: r.id, want: r.want })),
}, null, 1) + '\n');
console.log(`pairs ${rows.length + madeWords.length}; made-list words out ${madeWords.length}; searched ${rows.length}; alone ${alone.length}; with companions ${withC.length}; not tied ${none.length}`);
