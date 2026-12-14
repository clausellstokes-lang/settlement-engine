// ENGINE STEP 15, (b) THE READERS KEYED (ENGINE STEP 5's start file item 2 (b)), A MEASURE. Changes nothing under src or
// tests. Two trees, OLD and NEW. The 720 births of the corpus `r2`, born once by the OLD tree (today's lists). Each reader
// asked of each tree on the same record: `housesShortOf` (through it `inputAtHandCore`), `housesOnSpentGround`
// (`spentGroundReading`, `yieldImported`), `housesWantingTradeInput` (`importsBring`), and `importsBroughtAtBirth` (the
// birth's reading, asked of the saved record with its seed). Towns moved per reader, and every move by kind: a house gained
// or lost, or its noun changed; a word brought gained or lost.
// Run from the repository root: node <this file> <old-tree> <new-tree> <out.md> [limit]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [oldTree, newTree, out, lim] = process.argv.slice(2);
const limit = Number(lim || Infinity);
const at = (t, p) => import(resolve(t, p));
const HO = await at(oldTree, 'src/domain/facts/houseInputAtHand.js');
const HN = await at(newTree, 'src/domain/facts/houseInputAtHand.js');
const RO = await at(oldTree, 'src/generators/resourceGenerator.js');
const RN = await at(newTree, 'src/generators/resourceGenerator.js');
const { generateSettlementPipeline } = await at(oldTree, 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at(oldTree, 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at(oldTree, 'src/store/configSlice.js');
const { censusPlan, configOf } = await at(oldTree, 'tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const asMap = (m) => new Map([...m].map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
const READERS = [
  ['housesShortOf (inputAtHandCore)', (M, s) => asMap(M.housesShortOf(s))],
  ['housesOnSpentGround (spentGroundReading, yieldImported)', (M, s) => asMap(M.housesOnSpentGround(s))],
  ['housesWantingTradeInput (importsBring)', (M, s) => asMap(M.housesWantingTradeInput(s))],
];
const stats = [...READERS.map(([n]) => n), 'importsBroughtAtBirth'].map((name) => ({ name, towns: 0, kinds: new Map() }));
const bump = (st, k, seed) => { if (!st.kinds.has(k)) st.kinds.set(k, { n: 0, towns: [] }); const v = st.kinds.get(k); v.n += 1; if (v.towns.length < 2 && !v.towns.includes(seed)) v.towns.push(seed); };
const importsOf = new Map();

let n = 0;
for (const row of censusPlan('r2')) {
  if (n >= limit) break;
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  n += 1;
  READERS.forEach(([, fn], i) => {
    const a = fn(HO, structuredClone(s)); const b = fn(HN, structuredClone(s));
    let moved = false;
    for (const [h, v] of a) {
      if (!b.has(h)) { moved = true; bump(stats[i], `lost: ${h} (${v})`, row.seed); } else if (b.get(h) !== v) { moved = true; bump(stats[i], `noun: ${h}: ${v} to ${b.get(h)}`, row.seed); }
    }
    for (const [h, v] of b) if (!a.has(h)) { moved = true; bump(stats[i], `gained: ${h} (${v})`, row.seed); }
    if (moved) { stats[i].towns += 1; importsOf.set(row.seed, s.economicState?.primaryImports || []); }
  });
  const st = stats[READERS.length];
  const a = RO.importsBroughtAtBirth(structuredClone(s), row.seed); const b = RN.importsBroughtAtBirth(structuredClone(s), row.seed);
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    st.towns += 1; importsOf.set(row.seed, s.economicState?.primaryImports || []);
    for (const w of a) if (!b.includes(w)) bump(st, `word lost: ${w}`, row.seed);
    for (const w of b) if (!a.includes(w)) bump(st, `word gained: ${w}`, row.seed);
    if (a.every((w) => b.includes(w)) && b.every((w) => a.includes(w))) bump(st, 'order alone', row.seed);
  }
}

const L = [];
L.push('# ENGINE STEP 15, (b) the readers keyed: the old read beside the keyed read, on today\'s lists over the 720');
L.push('');
L.push(`The old tree \`${oldTree}\` beside the new \`${newTree}\`; the corpus \`r2\`, ${n} births, each born once by the old tree. Each reader asked of each tree on the same record.`);
L.push('');
L.push('| Reader | Towns whose answer moves |');
L.push('|---|---|');
for (const st of stats) L.push(`| ${st.name} | ${st.towns} |`);
for (const st of stats) {
  L.push('', `## ${st.name}: every move by kind`, '', '| Move | Count | Towns (first two) | Imports of the first town |', '|---|---|---|---|');
  for (const [k, v] of [...st.kinds].sort((x, y) => y[1].n - x[1].n || (x[0] < y[0] ? -1 : 1))) {
    L.push(`| ${k.replace(/\|/g, '\\|')} | ${v.n} | ${v.towns.join(', ')} | ${JSON.stringify(importsOf.get(v.towns[0]) || []).replace(/\|/g, '\\|')} |`);
  }
}
writeFileSync(out, L.join('\n') + '\n');
console.log(JSON.stringify(stats.map((s) => [s.name, s.towns, s.kinds.size])));
