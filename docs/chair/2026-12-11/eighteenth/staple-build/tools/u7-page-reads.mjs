#!/usr/bin/env node
/**
 * u7-page-reads.mjs (STAPLE BUILD 7, unit 4: WHAT THE PAGE READS OF A WITHHELD HOUSE, a measure; it changes nothing under
 * src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u7-page-reads.mjs <withdraws-tree> <withdraws-nothing-tree> <seeds.json> <out.json>
 *
 * For each birth named (the births whose staple withholds a row), born in both trees in one process:
 * (a) EVERY STORED FIELD OUTSIDE THE ROSTER THAT MOVES: each leaf of the record but `institutions` and `simulationTrace`,
 *     its path with every array index read as `#`, compared as the multiset of its values (so a list that only shifts
 *     does not move); by path, the births that move and three with the values gone and come. The trace apart: its lines
 *     less the staple's withheld lines, by step and result, as a multiset of (step, target, result, reasons).
 * (b) EVERY PRINTED LINE THAT NAMES A WITHHELD HOUSE OR ASKS FOR ONE, in the withdrawing tree: every stored string (the
 *     trace's other lines among them) holding the words of a mill or a baker (not a sawmill, a fulling mill, a paper
 *     mill or a windmill's own house), where the birth withholds that house; and the Resources tab's two readers called
 *     as the tab calls them (`validationOnPage.js :: exploitationGroupsShown` with `housesStillNeeded` for the
 *     "Needs:" line of an unexploited card, and `resourceGapLines`). By kind (the path, or the reader) and count, one
 *     birth each.
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';

const [treeW, treeN, seedsFile, outFile] = process.argv.slice(2);
const seeds = JSON.parse(readFileSync(seedsFile, 'utf8'));

async function treeOf(root) {
  const at = (p) => import(pathToFileURL(resolve(root, p)).href);
  const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
  const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
  const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
  const page = await at('src/domain/display/validationOnPage.js');
  await loadGenerationLawPayloads();
  const plan = new Map(censusPlan('r2').map((r) => [r.seed, r]));
  const golden = new Map(goldenCorpus().map((g) => [`golden:${keyOf(g)}`, g]));
  const birth = (seed) => {
    if (seed.startsWith('golden:')) { const { _seed: grain, ...cfg } = golden.get(seed); return generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} }); }
    return generateSettlementPipeline(configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} });
  };
  return { birth, page };
}

const isStapleLine = (t) => t?.result === 'withheld' && String(t?.causes?.[0]?.source || '').startsWith('staple.');
function leaves(v, path, out) {
  if (v && typeof v === 'object') {
    const e = Array.isArray(v) ? v.map((x) => ['#', x]) : Object.entries(v);
    if (!e.length) (out[path] ||= []).push(Array.isArray(v) ? '[]' : '{}');
    for (const [k, x] of e) leaves(x, path ? `${path}.${k}` : k, out);
  } else if (typeof v !== 'function') (out[path] ||= []).push(JSON.stringify(v));
  return out;
}
const fieldsOf = (s) => { const out = {}; for (const [k, v] of Object.entries(s)) if (k !== 'institutions' && k !== 'simulationTrace') leaves(v, k, out); for (const k of Object.keys(out)) out[k].sort(); return out; };
const traceOf = (s) => (s.simulationTrace || []).filter((t) => !isStapleLine(t)).map((t) => `${t.step}|${t.targetId}|${t.result}|${(t.causes || []).map((c) => c.reason).join(' / ')}`).sort();
function multisetDiff(a, b) {
  const m = new Map(); for (const x of a) m.set(x, (m.get(x) || 0) + 1); for (const x of b) m.set(x, (m.get(x) || 0) - 1);
  const gone = [], come = []; for (const [x, n] of m) { for (let i = 0; i < n; i++) gone.push(x); for (let i = 0; i < -n; i++) come.push(x); }
  return { gone, come };
}
// The words of the withheld houses; a sawmill's, a fulling mill's, a paper mill's and a windmill's own words are not a grain mill's.
const HOUSE_WORD = /\b(mills?|millers?|bakers?|bakery|bakeries|bakehouses?)\b/gi;
const NOT_GRAIN_MILL = /(saw|fulling |paper |wind|water-?)$/i;
function namesHouse(text) {
  const hits = [];
  for (const m of String(text).matchAll(HOUSE_WORD)) if (!NOT_GRAIN_MILL.test(String(text).slice(Math.max(0, m.index - 9), m.index))) hits.push(m[1].toLowerCase());
  return hits;
}
const kindOfHit = (w) => (w.startsWith('mill') ? 'mill' : 'bakers');
function strings(v, path, out) {
  if (typeof v === 'string') out.push([path, v]);
  else if (v && typeof v === 'object') for (const [k, x] of Array.isArray(v) ? v.map((x) => ['#', x]) : Object.entries(v)) strings(x, path ? `${path}.${k}` : k, out);
  return out;
}

const W = await treeOf(treeW);
const N = await treeOf(treeN);
const fields = {}; const traceMoves = {}; const printed = {};
const note = (table, key, seed, detail, cap = 3) => { const r = (table[key] ||= { births: 0, examples: [] }); r.births += 1; if (r.examples.length < cap) r.examples.push([seed, detail]); };
let n = 0;
for (const seed of seeds) {
  const w = W.birth(seed); const z = N.birth(seed);
  const withheld = new Set((w.simulationTrace || []).filter(isStapleLine).map((t) => (String(t.targetId).includes('bakers') ? 'bakers' : 'mill')));
  // (a) the stored fields
  const fw = fieldsOf(w); const fz = fieldsOf(z);
  for (const p of new Set([...Object.keys(fw), ...Object.keys(fz)])) {
    const d = multisetDiff(fz[p] || [], fw[p] || []);
    if (d.gone.length || d.come.length) note(fields, p, seed, { gone: d.gone.slice(0, 3), come: d.come.slice(0, 3) });
  }
  const td = multisetDiff(traceOf(z), traceOf(w));
  for (const line of [...td.gone.map((l) => ['gone', l]), ...td.come.map((l) => ['come', l])]) {
    const [, step, , result] = line[1].match(/^([^|]*)\|([^|]*)\|([^|]*)/) || [];
    note(traceMoves, `${line[0]} | ${step} | ${result}`, seed, line[1].slice(0, 220));
  }
  // (b) the printed lines in the withdrawing tree that name a withheld house
  const own = (s) => ({ ...s, simulationTrace: (s.simulationTrace || []).filter((t) => !isStapleLine(t)) });
  const seenKinds = new Set();
  for (const [path, text] of strings(own(w), '', [])) {
    if (path.startsWith('institutions.')) continue;
    const hits = namesHouse(text).map(kindOfHit).filter((k) => withheld.has(k));
    if (!hits.length) continue;
    const key = `stored | ${path.replace(/\.#/g, '[]')} | ${hits[0]}`;
    if (!seenKinds.has(key)) { seenKinds.add(key); note(printed, key, seed, text.slice(0, 220), 1); }
  }
  const shown = W.page.exploitationGroupsShown(w);
  for (const x of shown.unexploited) {
    const needs = W.page.housesStillNeeded(w, x.card?.processingInstitutions);
    const hits = needs.flatMap(namesHouse).map(kindOfHit).filter((k) => withheld.has(k));
    if (hits.length) note(printed, `Resources tab | unexploited card "Needs:" | ${hits[0]}`, seed, `${x.card?.rawResource}: Needs: ${needs.join(', ')}`, 1);
  }
  for (const g of W.page.resourceGapLines(w)) {
    const text = typeof g === 'string' ? g : JSON.stringify(g);
    const hits = namesHouse(text).map(kindOfHit).filter((k) => withheld.has(k));
    if (hits.length) note(printed, `Resources tab | gap line | ${hits[0]}`, seed, text.slice(0, 220), 1);
  }
  if (++n % 50 === 0) console.error('births', n);
}
const byCount = (t) => Object.fromEntries(Object.entries(t).sort((a, b) => b[1].births - a[1].births));
writeFileSync(outFile, JSON.stringify({ births: seeds.length, fields: byCount(fields), trace: byCount(traceMoves), printed: byCount(printed) }, null, 1));
console.log({ births: seeds.length, fieldPathsMoved: Object.keys(fields).length, traceKinds: Object.keys(traceMoves).length, printedKinds: Object.keys(printed).length });
