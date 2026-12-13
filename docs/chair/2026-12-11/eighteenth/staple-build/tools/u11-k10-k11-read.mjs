// u11-k10-k11-read.mjs: K10 and K11 read (STAPLE BUILD 11; changes nothing under src or tests). Usage: node <this> <tree> <out.json>. Over the births of the
// 1,245 whose staple withholds a row: (K10) each staple line's earlier draw line of the same row, its step and its place
// among the step's lines against the pipeline rail's cap of 8 (`PipelineRail.jsx`, `stepTraces.slice(0, 8)`); (K11)
// every stored string outside the roster and the trace's staple lines that holds the words of a withheld house or its
// people, by path; the Resources tab's two readers as the tab calls them; every face a tie names, standing.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
const [tree, outFile] = process.argv.slice(2);
const at = (p) => import(pathToFileURL(resolve(tree, p)).href);
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
const page = await at('src/domain/display/validationOnPage.js');
const { tracesByStep } = await at('src/domain/trace.js');
await loadGenerationLawPayloads();
const births = censusPlan('r2').map((row) => [row.seed, () => generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} })]);
for (const g of goldenCorpus()) { const { _seed: grain, ...cfg } = g; births.push([`golden:${keyOf(g)}`, () => generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} })]); }
const isStapleLine = (t) => t?.result === 'withheld' && String(t?.causes?.[0]?.source || '').startsWith('staple.');
const HOUSE_WORD = /\b(mills?|millers?|bakers?|bakery|bakeries|bakehouses?)\b/gi;
const NOT_GRAIN_MILL = /(saw|fulling |paper |wind|water-?)$/i;
const namesHouse = (text) => { const hits = []; for (const m of String(text).matchAll(HOUSE_WORD)) if (!NOT_GRAIN_MILL.test(String(text).slice(Math.max(0, m.index - 9), m.index))) hits.push(m[1].toLowerCase()); return hits; };
const kindOfHit = (w) => (w.startsWith('mill') ? 'mill' : 'bakers');
const strings = (v, path, out) => { if (typeof v === 'string') out.push([path, v]); else if (v && typeof v === 'object') for (const [k, x] of Array.isArray(v) ? v.map((x) => ['#', x]) : Object.entries(v)) strings(x, path ? `${path}.${k}` : k, out); return out; };
const note = (table, key, seed, detail, cap = 3) => { const r = (table[key] ||= { births: 0, examples: [] }); r.births += 1; if (r.examples.length < cap) r.examples.push([seed, detail]); };
const k10 = { lines: 0, noDraw: 0, sameStep: 0, otherStep: 0, drawShownStapleNot: 0, bothShown: 0, neitherShown: 0, stapleShownDrawNot: 0, stapleBeforeDraw: 0, byStep: {}, drawTexts: {}, examples: [], failBirths: new Set(), failTexts: {}, failByTier: {}, okBirths: new Set() };
const printed = {}; const ties = { births: 0, dangling: 0, examples: [] };
let n = 0, withRows = 0;
for (const [seed, birth] of births) {
  const s = birth();
  const trace = s.simulationTrace || [];
  const staple = trace.filter(isStapleLine);
  if (!staple.length) continue;
  withRows += 1;
  // K10
  for (const w of staple) {
    k10.lines += 1;
    const wi = trace.indexOf(w);
    const draws = trace.filter((t, i) => i !== wi && t.targetId === w.targetId && !isStapleLine(t));
    if (!draws.length) { k10.noDraw += 1; continue; }
    const d = draws[0];
    const di = trace.indexOf(d);
    if (di > wi) k10.stapleBeforeDraw += 1;
    const dPos = tracesByStep(s, d.step).indexOf(d); const wPos = tracesByStep(s, w.step).indexOf(w);
    const key = `${d.step} -> ${w.step}`; k10.byStep[key] = (k10.byStep[key] || 0) + 1;
    const dText = (d.causes || []).map((c) => c.reason).join(' / ').replace(/^Every [a-z]+-sized/, 'Every <tier>-sized');
    k10.drawTexts[dText] = (k10.drawTexts[dText] || 0) + 1;
    if (d.step === w.step) k10.sameStep += 1; else k10.otherStep += 1;
    const ds = dPos >= 0 && dPos < 8, ws = wPos >= 0 && wPos < 8;
    if (ds && ws) k10.bothShown += 1; else if (ds) { k10.drawShownStapleNot += 1; k10.failBirths.add(seed); k10.failTexts[dText] = (k10.failTexts[dText] || 0) + 1; if (k10.examples.length < 5) k10.examples.push([seed, w.targetId, d.step, dPos, w.step, wPos]); } else if (ws) k10.stapleShownDrawNot += 1; else k10.neitherShown += 1;
  }
  // K11: printed strings
  const withheld = new Set(staple.map((t) => (String(t.targetId).includes('bakers') ? 'bakers' : 'mill')));
  const own = { ...s, institutions: null, simulationTrace: trace.filter((t) => !isStapleLine(t)) };
  const seen = new Set();
  for (const [path, text] of strings(own, '', [])) {
    const hits = namesHouse(text).map(kindOfHit).filter((k) => withheld.has(k));
    if (!hits.length) continue;
    const key = `${path.replace(/\.#/g, '[]').replace(/^simulationTrace\[\]\..*/, 'simulationTrace (a non-staple line)')} | ${hits[0]}`;
    if (!seen.has(key)) { seen.add(key); note(printed, key, seed, text.slice(0, 200), 3); }
  }
  const shown = page.exploitationGroupsShown(s);
  for (const x of shown.unexploited) {
    const needs = page.housesStillNeeded(s, x.card?.processingInstitutions);
    const hits = needs.flatMap(namesHouse).map(kindOfHit).filter((k) => withheld.has(k));
    if (hits.length) note(printed, `Resources tab: an unexploited card's Needs | ${hits[0]}`, seed, needs.join(', '), 3);
  }
  for (const g of page.resourceGapLines(s)) {
    const text = typeof g === 'string' ? g : JSON.stringify(g);
    const hits = namesHouse(text).map(kindOfHit).filter((k) => withheld.has(k));
    if (hits.length) note(printed, `Resources tab: a gap line | ${hits[0]}`, seed, text.slice(0, 200), 3);
  }
  // K11: every face a tie names stands
  const ids = new Set((s.npcs || []).map((p) => p.id));
  ties.births += 1;
  for (const r of s.relationships || []) {
    for (const id of [r.npcA, r.npcB, r.a, r.b, r.from, r.to, r.source, r.target].filter((x) => typeof x === 'string' && /^npc|^rep|_/.test(x))) {
      if (!ids.has(id)) { ties.dangling += 1; if (ties.examples.length < 5) ties.examples.push([seed, id]); }
    }
  }
  if (++n % 50 === 0) console.error('births', n);
}
const byCount = (t) => Object.fromEntries(Object.entries(t).sort((a, b) => b[1].births - a[1].births));
for (const b of k10.failBirths) { const t = b.startsWith('golden:') ? b.split(':')[1].split('|')[0] : b.split('-').slice(-2)[0]; k10.failByTier[t] = (k10.failByTier[t] || 0) + 1; }
k10.failBirthCount = k10.failBirths.size; k10.failBirths = [...k10.failBirths]; k10.okBirths = undefined;
writeFileSync(outFile, JSON.stringify({ births: withRows, k10, printed: byCount(printed), ties }, null, 1));
console.log(JSON.stringify({ births: withRows, k10: { ...k10, drawTexts: undefined }, printedKinds: Object.keys(printed).length, ties: { births: ties.births, dangling: ties.dangling } }, null, 1));
