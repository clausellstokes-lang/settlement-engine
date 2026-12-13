// ENGINE STEP 12, THE CLASS MEASURE (N-34 point 2 (g) as N-38 point 2 (k) rules it), part one: THE PAIRS. Every word of
// the tables the export writer and the made list read (`src/generators/computeActiveChains.js`: the land good's
// processing gates, the extraction gates, the chain output gates, the working houses, the made list's two widenings, the
// land good's houses; the service map's patterns and its `requiresAny`; the water-working houses and the air dock that
// word the port's service) against every catalogue name, matched BY THE WRITER'S OWN MATCHERS, executed
// (`institutionMatchesGate` for the export gates, `institutionMatchesKeyword` for the service map), each house stamped
// with its catalogue id as a birth stamps it. The tables are not exported, so they are lifted from the writer's source
// by the parser (espree) and evaluated alone; nothing is copied by hand. For each pair: WHERE THE WORD IS READ in the
// name (a whole word; a word's start, the name's word running on; inside a longer word). Changes nothing under src or
// tests. Run from the repository root: node <this file> <tree> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as espree from 'espree';

const [tree, out] = process.argv.slice(2);
const at = (p) => import(resolve(tree, p));
const CAC = await at('src/generators/computeActiveChains.js');
const { ALL_CATALOG_NAMES, institutionMatchesKeyword } = await at('src/domain/institutions/institutionCategory.js');
const { catalogIdForName } = await at('src/data/institutionalCatalog.js');
const { RESOURCE_DATA } = await at('src/data/goods/identity.js');

const SRC = readFileSync(resolve(tree, 'src/generators/computeActiveChains.js'), 'utf8');
const ast = espree.parse(SRC, { ecmaVersion: 'latest', sourceType: 'module', range: true });
const WANT = ['RESOURCE_GOOD_INST_GATES', 'RESOURCE_EXTRACTION_GATES', 'MADE_HERE_WORKING_HOUSES', 'MADE_HERE_KEYWORD_WIDENING',
  'FINE_ARMS_MAKERS', 'GOOD_WORKING_HOUSES', 'LAND_GOOD_HOUSES', 'CHAIN_OUTPUT_INST_GATES', 'INSTITUTIONAL_SERVICE_MAP',
  'WATER_WORKING_HOUSES'];
const T = {};
const visit = (node) => {
  if (!node || typeof node !== 'object') return;
  if (node.type === 'VariableDeclarator' && WANT.includes(node.id?.name)) {
     
    T[node.id.name] = new Function('T', `const { RESOURCE_EXTRACTION_GATES, FINE_ARMS_MAKERS } = T; return (${SRC.slice(...node.init.range)});`)(T);
  }
  for (const k of Object.keys(node)) if (k !== 'parent') { const v = node[k]; if (Array.isArray(v)) v.forEach(visit); else if (v && typeof v.type === 'string') visit(v); }
};
// Twice, so that a table that spreads another (declared earlier) finds it.
visit(ast); visit(ast);
for (const w of WANT) if (!T[w]) throw new Error(`table not found: ${w}`);

const tradeGoodsOf = (rk) => RESOURCE_DATA[rk]?.tradeGoods || [];
/** gates: { table, key, entries, words, reader } */
const gates = [];
for (const [rk, m] of Object.entries(T.RESOURCE_GOOD_INST_GATES)) for (const [good, w] of Object.entries(m)) gates.push({ table: 'RESOURCE_GOOD_INST_GATES', key: `${rk} / ${good}`, entries: [good], words: [w], reader: 'gate' });
for (const [rk, ws] of Object.entries(T.RESOURCE_EXTRACTION_GATES)) gates.push({ table: 'RESOURCE_EXTRACTION_GATES', key: rk, entries: tradeGoodsOf(rk), words: ws, reader: 'gate' });
for (const [rk, ws] of Object.entries(T.MADE_HERE_WORKING_HOUSES)) gates.push({ table: 'MADE_HERE_WORKING_HOUSES', key: rk, entries: tradeGoodsOf(rk), words: ws, reader: 'gate' });
for (const [kw, ws] of Object.entries(T.MADE_HERE_KEYWORD_WIDENING)) gates.push({ table: 'MADE_HERE_KEYWORD_WIDENING', key: kw, entries: Object.entries(T.CHAIN_OUTPUT_INST_GATES).filter(([, v]) => [v].flat().includes(kw)).map(([g]) => g), words: ws, reader: 'gate' });
for (const [good, ws] of Object.entries(T.GOOD_WORKING_HOUSES)) gates.push({ table: 'GOOD_WORKING_HOUSES', key: good, entries: [good], words: [...ws], reader: 'gate' });
for (const [rk, m] of Object.entries(T.LAND_GOOD_HOUSES)) for (const [good, ws] of Object.entries(m)) gates.push({ table: 'LAND_GOOD_HOUSES', key: `${rk} / ${good}`, entries: [good], words: [...ws], reader: 'gate' });
for (const [good, w] of Object.entries(T.CHAIN_OUTPUT_INST_GATES)) gates.push({ table: 'CHAIN_OUTPUT_INST_GATES', key: good, entries: [good], words: [w].flat(), reader: 'gate' });
for (const def of T.INSTITUTIONAL_SERVICE_MAP) {
  const labels = [def.exportLabel || `(${def.output}, not exported)`];
  if (def.waterborne) labels.push('Maritime services (cargo, pilotage)', 'Airship freight services (cargo, mooring)');
  gates.push({ table: 'INSTITUTIONAL_SERVICE_MAP', key: def.incomeLabel, entries: labels, words: def.patterns, reader: 'keyword' });
  if (def.requiresAny) gates.push({ table: 'INSTITUTIONAL_SERVICE_MAP (requiresAny)', key: def.incomeLabel, entries: labels, words: def.requiresAny, reader: 'keyword' });
}
gates.push({ table: 'WATER_WORKING_HOUSES', key: 'the port service, water or air', entries: ['Waterborne freight services (cargo, pilotage)', 'Airship freight services (cargo, mooring)'], words: T.WATER_WORKING_HOUSES, reader: 'keyword' });
gates.push({ table: 'airship docking (deriveInstitutionalServices)', key: 'the port service, water or air', entries: ['Airship freight services (cargo, mooring)'], words: ['airship docking'], reader: 'keyword' });

const HOUSES = [...ALL_CATALOG_NAMES].map((name) => ({ name, catalogId: catalogIdForName(name) })).filter((h) => h.catalogId);
const isLetter = (c) => /[a-z]/.test(c || '');
/** Where the word is read in the name: whole, start (the name's word runs on), inside (a letter before it). */
function placeOf(word, name) {
  const w = word === 'grain mill' ? 'mill' : word.toLowerCase();
  const n = name.toLowerCase();
  const places = [];
  for (let i = n.indexOf(w); i >= 0; i = n.indexOf(w, i + 1)) {
    const before = isLetter(n[i - 1]); const after = isLetter(w.at(-1)) && isLetter(n[i + w.length]);
    places.push(before ? 'inside' : after ? 'start' : 'whole');
  }
  return places.includes('whole') ? 'whole' : places.includes('start') ? 'start' : places.includes('inside') ? 'inside' : 'none';
}
const pairs = [];
for (const g of gates) {
  for (const word of g.words) {
    for (const h of HOUSES) {
      const hit = g.reader === 'gate' ? CAC.institutionMatchesGate(h, word) : institutionMatchesKeyword(h, word);
      if (hit) pairs.push({ table: g.table, key: g.key, entries: g.entries, word, house: h.name, id: h.catalogId, place: placeOf(word, h.name) });
    }
  }
}
writeFileSync(out, JSON.stringify({ gates: gates.length, houses: HOUSES.length, pairs }, null, 1));
const byPlace = {}; for (const p of pairs) byPlace[p.place] = (byPlace[p.place] || 0) + 1;
const distinct = new Set(pairs.map((p) => `${p.word}|${p.id}`)).size;
console.log(`gates ${gates.length}; catalogue houses ${HOUSES.length}; pairs ${pairs.length} (distinct word and house ${distinct}); by place ${JSON.stringify(byPlace)}`);
