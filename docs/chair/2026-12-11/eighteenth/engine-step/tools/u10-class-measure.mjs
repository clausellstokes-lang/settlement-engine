// ENGINE STEP 13: THE MOVES TABLE AS RULED, AND WITH THE HELD PAIRS OUT (N-43 point 5 (e); N-44 point 3 (b)). The 720
// births of the corpus `r2`, born once by the tree; the producers of each pool of six by the tree's own kernel; each
// producer's rate under three makers' tables, the kernel's read copied with its table a parameter (as ENGINE STEP 12's
// `u9-class-measure.mjs`, and shown equal to the kernel's own on the signed table first):
//   RULED: the signed table and every pair `u9-class-judgement.mjs :: enters` admits (ENGINE STEP 12's 614);
//   LESS THE MADE LIST'S WORDS: RULED without the pairs of the made list's words (N-44 point 3 (b): shown EQUAL to RULED);
//   THE BUILD'S TABLE: RULED without the made list's words and without every pair that does not tie (the tie's JSON,
//   `u10-class-tie.mjs`), the table the class build writes; its every move is listed in the line form of
//   `u8-rate-moves.mjs` (town, tier, entry, good, old, new, houses), so that the build's measure compares line for line.
// Changes nothing under src or tests. Run from the repository root:
//   node <this file> <tree> <pairs.json> <tie.json> <out.md> <out-moves.md>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { enters } from './u9-class-judgement.mjs';

const [tree, pairsPath, tiePath, out, outMoves] = process.argv.slice(2);
const at = (p) => import(resolve(tree, p));
const K = await at('src/domain/worldPulse/supplyKernel.js');
const { ENTRY_MAKING_HOUSES } = await at('src/data/entryMakingHouses.js');
const { catalogueGoodsOfEntry } = await at('src/domain/supply/listEntryGoods.js');
const { canonExports } = await at('src/domain/canonicalAccessors.js');
const { catalogIdForName } = await at('src/data/institutionalCatalog.js');
const { isMaterializedCustomContent } = await at('src/domain/content/customContentSemanticAuthority.js');
const { institutionMatchesProcessor } = await at('src/domain/institutions/processorMatch.js');
const { productionRateFor } = await at('src/domain/spatial/commodityFlow.js');
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();
const { pairs } = JSON.parse(readFileSync(pairsPath, 'utf8'));
const tie = JSON.parse(readFileSync(tiePath, 'utf8'));

const peel = (e) => String(e ?? '').replace(/( \((transit|taxed by occupation|naval route only)\))+$/, '');
const idOf = (h) => h?.catalogId || (isMaterializedCustomContent(h) ? null : catalogIdForName(String(h?.name || '')) || null);

// ── The three tables ─────────────────────────────────────────────────────────
const withPairs = (keep) => {
  const T = Object.fromEntries(Object.entries(ENTRY_MAKING_HOUSES).map(([e, ids]) => [e, [...ids]]));
  for (const p of pairs) for (const e of p.entries) if (enters(p.id, e) && keep(p.id, e)) { T[e] ||= []; if (!T[e].includes(p.id)) T[e].push(p.id); }
  return T;
};
const key = (id, e) => `${id}|${e}`;
const made = new Set(tie.madeWords.map((m) => key(m.id, m.entry)));
const untied = new Set(tie.untied.map((m) => key(m.id, m.entry)));
const untiedSigned = tie.untied.filter((m) => (ENTRY_MAKING_HOUSES[m.entry] || []).includes(m.id));
if (untiedSigned.length) throw new Error(`a signed pair does not tie: ${JSON.stringify(untiedSigned)}`);
const TABLES = {
  RULED: withPairs(() => true),
  LESS_MADE: withPairs((id, e) => !made.has(key(id, e))),
  BUILD: withPairs((id, e) => !made.has(key(id, e)) && !untied.has(key(id, e))),
};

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

// ── The births and the moves ─────────────────────────────────────────────────
const births = [];
for (const row of censusPlan('r2')) {
  const R = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  births.push({ id: row.seed, settlement: { ...R, id: row.seed } });
}
let producers = 0; let selfDiff = 0;
const moves = Object.fromEntries(Object.keys(TABLES).map((k) => [k, []]));
for (let i = 0; i < births.length; i += 6) {
  const snapshot = { settlements: births.slice(i, i + 6) };
  for (const p of K.buildProducers(snapshot, new Map())) {
    producers += 1;
    const s = births.find((b) => String(b.id) === p.settlementId).settlement;
    const chains = K.countProducingChains(s, p.good);
    if (K.countMakingHouses(s, p.good) !== makingHousesWith(ENTRY_MAKING_HOUSES, s, p.good).length) selfDiff += 1;
    const entry = (canonExports(s) || []).find((e) => catalogueGoodsOfEntry(e).some((g) => g.id === p.good));
    for (const [k, T] of Object.entries(TABLES)) {
      const wide = makingHousesWith(T, s, p.good);
      const now = productionRateFor({ producingChainCount: chains + wide.length });
      if (now === p.rate) continue;
      moves[k].push({ sid: p.settlementId, tier: s.tier, entry, base: peel(entry), good: p.good, old: p.rate, now, houses: wide.map((h) => h.name) });
    }
  }
}

// ── The document ─────────────────────────────────────────────────────────────
const line = (m) => `| ${m.sid} | ${m.tier} | ${m.entry} | ${m.good} | ${m.old} | ${m.now} | ${m.houses.join(', ')} |`;
const sameMoves = (a, b) => a.length === b.length && a.every((m, i) => line(m) === line(b[i]));
const byEntry = (M) => { const by = new Map(); for (const m of M) { if (!by.has(m.base)) by.set(m.base, []); by.get(m.base).push(m); } return by; };
const L = ['# ENGINE STEP 13: THE MOVES TABLE AS RULED, LESS THE MADE LIST\'S WORDS, AND THE BUILD\'S TABLE (tool `tools/u10-class-measure.mjs`; a measure, nothing built)', '',
  `Births: ${births.length} (the corpus \`r2\`), in pools of six, by the tree \`${tree}\`. Producers: ${producers}. The kernel's read copied with its table a parameter equals the kernel's own on the signed table in ${producers - selfDiff} of ${producers} producers.`, '',
  `THE HEAD: RULED (ENGINE STEP 12's table) ${moves.RULED.length} moves; LESS THE MADE LIST'S WORDS (${made.size} pairs) ${moves.LESS_MADE.length}, ${sameMoves(moves.RULED, moves.LESS_MADE) ? 'EQUAL TO RULED LINE FOR LINE: no producer hangs on a made list\'s word' : 'NOT EQUAL TO RULED: A STOP (N-44 point 3 (b))'}; THE BUILD'S TABLE (the made list's words and the ${untied.size} pairs that do not tie out) ${moves.BUILD.length}.`, ''];
const entriesSection = (title, M) => {
  L.push(`## ${title}`, '', '| Entry | Good | Producers moved | Old to new (producers) | The houses counted |', '|---|---|---|---|---|');
  for (const [base, X] of [...byEntry(M)].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))) {
    const tr = new Map(); for (const m of X) { const k = `${m.old} to ${m.now}`; tr.set(k, (tr.get(k) || 0) + 1); }
    const hs = new Map(); for (const m of X) { const k = m.houses.join(' + ') || '(none)'; hs.set(k, (hs.get(k) || 0) + 1); }
    L.push(`| "${base}" | ${[...new Set(X.map((m) => m.good))].join(', ')} | ${X.length} | ${[...tr].map(([k, c]) => `${k} (${c})`).join('; ')} | ${[...hs].map(([k, c]) => `${k} (${c})`).join('; ')} |`);
  }
  L.push('');
};
entriesSection('THE BUILD\'S TABLE, BY ENTRY (old rate beside new)', moves.BUILD);
// What the held pairs cost: every producer whose move under RULED differs from its move under the build's table.
const pk = (m) => `${m.sid}|${m.good}`;
const bm = new Map(moves.BUILD.map((m) => [pk(m), m]));
const cost = moves.RULED.filter((m) => { const b = bm.get(pk(m)); return !b || b.now !== m.now || b.houses.join() !== m.houses.join(); });
L.push('## WHAT THE PAIRS THAT DO NOT TIE TAKE OUT OF THE RULED TABLE (every producer whose ruled move differs under the build\'s table)', '',
  '| Town | Entry | Good | Old | Ruled | Build | Houses ruled | Houses built |', '|---|---|---|---|---|---|---|---|');
for (const m of cost) { const b = bm.get(pk(m)); L.push(`| ${m.sid} | ${m.entry} | ${m.good} | ${m.old} | ${m.now} | ${b ? b.now : m.old} | ${m.houses.join(', ')} | ${b ? b.houses.join(', ') : '(none)'} |`); }
L.push('', `Producers whose ruled move the held pairs change: ${cost.length}.`, '');
writeFileSync(out, L.join('\n') + '\n');
writeFileSync(outMoves, ['# ENGINE STEP 13: EVERY MOVE UNDER THE BUILD\'S TABLE, in the line form of `u8-rate-moves.mjs` (tool `tools/u10-class-measure.mjs`)', '',
  `Moves: ${moves.BUILD.length} of ${producers} producers.`, '', '| Town | Tier | Entry | Good | Old | New | Houses |', '|---|---|---|---|---|---|---|',
  ...moves.BUILD.map(line), ''].join('\n'));
console.log(`births ${births.length}; producers ${producers}; selfDiff ${selfDiff}; RULED ${moves.RULED.length}; LESS_MADE ${moves.LESS_MADE.length} (equal ${sameMoves(moves.RULED, moves.LESS_MADE)}); BUILD ${moves.BUILD.length}; held cost ${cost.length}`);
