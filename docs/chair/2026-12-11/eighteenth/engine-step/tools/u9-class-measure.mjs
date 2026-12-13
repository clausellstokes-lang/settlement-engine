// ENGINE STEP 12, THE CLASS MEASURE (N-34 point 2 (g) as N-38 point 2 (k) rules it), part two: the pairs of part one
// (`u9-class-pairs.mjs`, its JSON) read over the 720 births of the corpus `r2` (born once by the tree), with this
// seat's judgement (`u9-class-judgement.mjs`). For each (house, entry): the tables and words that reach it, where the
// word is read in the name, the judgement, THE TIE TO THE WRITER (that house alone, with the entry's ground at hand
// where the land gives it, makes the export writer write the entry, as the makers' table's walker asks), the births in
// which the house stands, and the births in which it ALONE opens a gate of the pair while the town writes the entry (its
// exports or its made list). Then THE PRODUCERS THAT WOULD MOVE were every pair judged a maker, winner or giver added to
// the makers' table: each producer's rate by the kernel (the tree) beside its rate under the widened table (the kernel's
// read copied here with the table as a parameter, and shown equal to the kernel's own on the signed table first). Then
// the rows N-39 point 2 (e) and N-41 point 9 (b) name. Changes nothing under src or tests.
// Run from the repository root: node <this file> <tree> <pairs.json> <out.md>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { judge, enters } from './u9-class-judgement.mjs';

const [tree, pairsPath, out] = process.argv.slice(2);
const at = (p) => import(resolve(tree, p));
const K = await at('src/domain/worldPulse/supplyKernel.js');
const CAC = await at('src/generators/computeActiveChains.js');
const { ENTRY_MAKING_HOUSES } = await at('src/data/entryMakingHouses.js');
const { catalogueGoodsOfEntry } = await at('src/domain/supply/listEntryGoods.js');
const { canonExports } = await at('src/domain/canonicalAccessors.js');
const { catalogIdForName } = await at('src/data/institutionalCatalog.js');
const { institutionMatchesKeyword } = await at('src/domain/institutions/institutionCategory.js');
const { isMaterializedCustomContent } = await at('src/domain/content/customContentSemanticAuthority.js');
const { institutionMatchesProcessor, processorPatternIdSet } = await at('src/domain/institutions/processorMatch.js');
const { RESOURCE_DATA } = await at('src/data/goods/identity.js');
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();
const { pairs } = JSON.parse(readFileSync(pairsPath, 'utf8'));

const MARKS = /( \((transit|taxed by occupation|naval route only)\))+$/;
const peel = (e) => String(e ?? '').replace(MARKS, '');
const idOf = (h) => h?.catalogId || (isMaterializedCustomContent(h) ? null : catalogIdForName(String(h?.name || '')) || null);
const matches = (reader, h, w) => (reader === 'keyword' ? institutionMatchesKeyword(h, w) : CAC.institutionMatchesGate(h, w));
const readerOf = (table) => (/^INSTITUTIONAL_SERVICE_MAP|^WATER_WORKING|^airship/.test(table) ? 'keyword' : 'gate');

// ── The births ────────────────────────────────────────────────────────────────
const births = [];
for (const row of censusPlan('r2')) {
  const R = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  births.push({ id: row.seed, settlement: { ...R, id: row.seed } });
}
const written = (s) => new Set([...(canonExports(s) || []), ...(s?.economicState?.localProduction || [])].map((e) => peel(e).toLowerCase()));

// ── The pairs by (house, entry) ──────────────────────────────────────────────
/** @type {Map<string, any>} */
const rows = new Map();
const RANK = { inside: 3, start: 2, none: 1, whole: 0 };
for (const p of pairs) {
  for (const entry of p.entries) {
    const k = `${p.id}|${entry}`;
    if (!rows.has(k)) rows.set(k, { id: p.id, house: p.house, entry, gates: [], words: new Set(), place: 'whole', stands: 0, alone: 0 });
    const r = rows.get(k);
    r.gates.push({ table: p.table, key: p.key, word: p.word });
    r.words.add(p.word);
    if (RANK[p.place] > RANK[r.place]) r.place = p.place;
  }
}
// The gates by (table, key): every word, so that "alone" reads every house the gate lets in.
const gateWords = new Map();
for (const p of pairs) { const g = `${p.table}|${p.key}`; if (!gateWords.has(g)) gateWords.set(g, new Set()); gateWords.get(g).add(p.word); }
for (const r of rows.values()) {
  const [role, why] = judge(r.id, r.entry); r.role = role; r.why = why;
  const goods = catalogueGoodsOfEntry(r.entry).map((g) => g.id); r.goods = goods;
  const h = { name: r.house, catalogId: r.id };
  const grounds = Object.keys(RESOURCE_DATA).filter((rk) => (RESOURCE_DATA[rk]?.tradeGoods || []).includes(r.entry));
  r.tied = grounds.some((rk) => CAC.deriveExportsFromChains([], [rk], 'town', 'road', [], {}, [], [h]).includes(r.entry))
    || CAC.deriveServiceExports(CAC.deriveInstitutionalServices([h])).includes(r.entry);
}
for (const b of births) {
  const s = b.settlement; const houses = s.institutions || []; const w = written(s);
  const standing = new Set(houses.map(idOf).filter(Boolean));
  for (const r of rows.values()) {
    if (!standing.has(r.id)) continue;
    r.stands += 1;
    if (!w.has(r.entry.toLowerCase())) continue;
    const alone = r.gates.some((g) => {
      const ws = [...gateWords.get(`${g.table}|${g.key}`)]; const reader = readerOf(g.table);
      const open = houses.filter((h) => ws.some((x) => matches(reader, h, x)));
      return open.length === 1 && idOf(open[0]) === r.id;
    });
    if (alone) r.alone += 1;
  }
}

// ── The producers that would move ────────────────────────────────────────────
/** The kernel's `makingHousesOf`, its table a parameter (copied from `supplyKernel.js`; shown equal below). */
function makingHousesWith(table, settlement, goodId) {
  const houses = new Set();
  for (const entry of canonExports(settlement) || []) {
    const text = String(entry ?? '');
    if (text.includes(' (transit)')) continue;
    if (!catalogueGoodsOfEntry(entry).some((g) => g.id === goodId)) continue;
    const ids = table[text.replace(/( \((taxed by occupation|naval route only)\))+$/, '')] || [];
    for (const house of settlement?.institutions || []) { const id = idOf(house); if (id && ids.includes(id)) houses.add(house); }
  }
  if (!houses.size) return [];
  const counting = (settlement?.economicState?.activeChains || []).filter((c) => K.countProducingChains({ economicState: { activeChains: [c] } }, goodId) > 0);
  return [...houses].filter((h) => !counting.some((c) => (c?.processingInstitutions || []).some((p) => institutionMatchesProcessor(h, p))));
}
const WIDE = Object.fromEntries(Object.entries(ENTRY_MAKING_HOUSES).map(([e, ids]) => [e, [...ids]]));
for (const r of rows.values()) if (enters(r.id, r.entry)) { WIDE[r.entry] ||= []; if (!WIDE[r.entry].includes(r.id)) WIDE[r.entry].push(r.id); }
let producers = 0; let selfDiff = 0; const moves = [];
for (let i = 0; i < births.length; i += 6) {
  const snapshot = { settlements: births.slice(i, i + 6) };
  for (const p of K.buildProducers(snapshot, new Map())) {
    producers += 1;
    const s = births.find((b) => String(b.id) === p.settlementId).settlement;
    const chains = K.countProducingChains(s, p.good);
    if (K.countMakingHouses(s, p.good) !== makingHousesWith(ENTRY_MAKING_HOUSES, s, p.good).length) selfDiff += 1;
    const wide = makingHousesWith(WIDE, s, p.good);
    const now = (await at('src/domain/spatial/commodityFlow.js')).productionRateFor({ producingChainCount: chains + wide.length });
    if (now === p.rate) continue;
    const entry = (canonExports(s) || []).find((e) => catalogueGoodsOfEntry(e).some((g) => g.id === p.good));
    moves.push({ sid: p.settlementId, entry: peel(entry), good: p.good, old: p.rate, now, houses: wide.map((h) => h.name) });
  }
}

// ── N-39 point 2 (e): the unstamped native houses; N-41 point 9 (b): the grain's chain by a sawmill alone ────────
const unstamped = new Map(); const unstampedBySource = new Map(); let unstampedTowns = 0;
const grainBySawmill = []; const grainChains = [];
for (const b of births) {
  const s = b.settlement; let any = false;
  for (const h of s.institutions || []) {
    if (h?.catalogId || isMaterializedCustomContent(h)) continue;
    const id = catalogIdForName(String(h?.name || ''));
    const k = id ? h.name : `(no catalogue name) ${h.name}`;
    unstamped.set(k, (unstamped.get(k) || 0) + 1); any = true;
    const src = `${h?.source ?? '(no source)'}${h?.cascadeAdded ? ', cascadeAdded' : ''}`; unstampedBySource.set(src, (unstampedBySource.get(src) || 0) + 1);
  }
  if (any) unstampedTowns += 1;
  for (const c of s.economicState?.activeChains || []) {
    if (c?.chainId !== 'grain' && c?.id !== 'grain') continue;
    grainChains.push(b.id);
    const procs = (s.institutions || []).filter((h) => (c.processingInstitutions || []).some((p) => institutionMatchesProcessor(h, p)));
    if (procs.length && procs.every((h) => idOf(h) === 'sawmill' || idOf(h) === 'sawmill_commercial')) grainBySawmill.push(`${b.id} (${procs.map((h) => h.name).join(', ')})`);
  }
}
// N-39 point 2 (e) (b): a house an event has razed, read by the makers' count (by execution).
const ruinedTown = { tier: 'town', institutions: [{ name: 'Smelter', catalogId: 'smelter', status: 'ruined', _worldPulseInactive: true, _worldPulseEconomyClosed: true }],
  economicState: { primaryExports: ['Precious metals'], activeChains: [] }, config: { nearbyResources: ['precious_metals'] } };
const ruinedCount = K.countMakingHouses(ruinedTown, 'supply.precious_metals');

// ── The document ─────────────────────────────────────────────────────────────
const R = [...rows.values()].sort((a, b) => (a.role > b.role ? 1 : a.role < b.role ? -1 : a.house.localeCompare(b.house) || a.entry.localeCompare(b.entry)));
const count = (f) => R.filter(f).length;
const roles = {}; for (const r of R) roles[r.role] = (roles[r.role] || 0) + 1;
const L = [];
L.push('# ENGINE STEP 12: THE CLASS MEASURE (N-34 point 2 (g) as N-38 point 2 (k) rules it; tools `u9-class-pairs.mjs`, `u9-class-measure.mjs`, `u9-class-judgement.mjs`)', '');
L.push(`Births: ${births.length} (the corpus \`r2\`). Pairs of a gate's word and a catalogue house, by the writer's own matchers: ${pairs.length} over ${new Set(pairs.map((p) => `${p.table}|${p.key}`)).size} gates; by (house, entry): ${R.length}. Read inside a longer word: ${count((r) => r.place === 'inside')}; at a word's start, the word running on: ${count((r) => r.place === 'start')}; a whole word: ${count((r) => r.place === 'whole')}; the writer's own predicate with no letters shared (the mill's): ${count((r) => r.place === 'none')}. THE JUDGEMENT: ${Object.entries(roles).map(([k, v]) => `${k} ${v}`).join(', ')}.`, '');
L.push(`THE PRODUCERS THAT WOULD MOVE with the makers' table AS RULED (the chair, 14:28 UTC, N-43: every pair judged MAKER, WINNER or GIVER, but the pairs ruled out): ${moves.length} of ${producers} (the kernel's read copied with its table a parameter equals the kernel's own on the signed table in ${producers - selfDiff} of ${producers} producers).`, '');
L.push('## THE PAIRS, BY HOUSE AND ENTRY', '');
L.push('Columns: the house; the entry (its keyed goods); the words that reach it, with the tables; where the word is read (whole, start, INSIDE, none); THE JUDGEMENT and its reason; TIED (that house alone, with the entry\'s ground at hand, makes the writer write the entry); births where the house stands; births where it alone opens a gate of the pair while the town writes the entry.', '');
L.push('| House | Entry (goods) | Words (tables) | Read | Judgement | Reason | Enters (N-43) | Tied | Stands | Alone |', '|---|---|---|---|---|---|---|---|---|---|');
const short = (t) => t.replace('INSTITUTIONAL_SERVICE_MAP', 'service map').replace('RESOURCE_GOOD_INST_GATES', 'land good').replace('RESOURCE_EXTRACTION_GATES', 'extraction').replace('CHAIN_OUTPUT_INST_GATES', 'chain output').replace('GOOD_WORKING_HOUSES', 'working houses').replace('MADE_HERE_WORKING_HOUSES', 'made list').replace('MADE_HERE_KEYWORD_WIDENING', 'made widening').replace('LAND_GOOD_HOUSES', 'land good houses').replace('WATER_WORKING_HOUSES', 'water houses').replace(' (deriveInstitutionalServices)', '');
for (const r of R) {
  const tw = [...new Set(r.gates.map((g) => `\`${g.word}\` (${short(g.table)})`))].join(', ');
  L.push(`| ${r.house} | "${r.entry}" (${r.goods.join(', ') || 'none'}) | ${tw} | ${r.place === 'inside' ? 'INSIDE' : r.place} | ${r.role} | ${r.why} | ${enters(r.id, r.entry) ? 'ENTERS' : 'no'} | ${r.tied ? 'yes' : 'no'} | ${r.stands} | ${r.alone} |`);
}
L.push('', '## THE PRODUCERS THAT WOULD MOVE, BY ENTRY (the makers\' table as ruled by the chair at 14:28 UTC; old rate beside new)', '');
L.push('| Entry | Good | Producers moved | Old to new (producers) | The houses counted |', '|---|---|---|---|---|');
const byEntry = new Map(); for (const m of moves) { if (!byEntry.has(m.entry)) byEntry.set(m.entry, []); byEntry.get(m.entry).push(m); }
for (const [e, M] of [...byEntry].sort((a, b) => b[1].length - a[1].length)) {
  const tr = new Map(); for (const m of M) { const k = `${m.old} to ${m.now}`; tr.set(k, (tr.get(k) || 0) + 1); }
  const hs = new Map(); for (const m of M) { const k = m.houses.join(' + ') || '(none)'; hs.set(k, (hs.get(k) || 0) + 1); }
  L.push(`| "${e}" | ${[...new Set(M.map((m) => m.good))].join(', ')} | ${M.length} | ${[...tr].map(([k, c]) => `${k} (${c})`).join('; ')} | ${[...hs].map(([k, c]) => `${k} (${c})`).join('; ')} |`);
}
L.push('', '## N-41 POINT 9 (b): THE GRAIN\'S CHAIN CARRIED BY A SAWMILL ALONE', '');
L.push(`The grain chain stands in ${new Set(grainChains).size} births; in ${grainBySawmill.length} the only house of the town its processors' patterns reach is a sawmill: ${grainBySawmill.join('; ') || 'none'}. The pattern \`Mill\` resolves to the ids ${[...processorPatternIdSet('Mill')].sort().join(', ')}.`, '');
L.push('## N-39 POINT 2 (e): NAMED, NOT BUILT', '');
L.push(`(a) THE UNSTAMPED NATIVE HOUSES over the 720: ${[...unstamped.values()].reduce((a, b) => a + b, 0)} houses in ${unstampedTowns} births, by the path that added them (the house's own \`source\`): ${[...unstampedBySource].sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v}`).join('; ')}; by name: ${[...unstamped].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join('; ')}.`, '');
L.push(`(b) A RAZED HOUSE: a town exporting "Precious metals" whose one Smelter stands \`ruined\` (\`_worldPulseEconomyClosed\`) counts ${ruinedCount} making house(s) by the kernel.`, '');
writeFileSync(out, L.join('\n') + '\n');
console.log(`births ${births.length}; rows ${R.length}; roles ${JSON.stringify(roles)}; producers ${producers}; selfDiff ${selfDiff}; moves ${moves.length}; grain ${new Set(grainChains).size} bySawmill ${grainBySawmill.length}; unstamped ${[...unstamped.values()].reduce((a, b) => a + b, 0)}; ruined ${ruinedCount}`);
