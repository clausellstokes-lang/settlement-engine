// u7-whole-record.mjs (STAPLE BUILD 7; it changes nothing under src or tests). Births the 720 (censusPlan('r2')) and the
// golden corpus (525) from a tree and writes, per birth: the whole record's sha256, the record's less its trace, the
// trace's less the staple's withheld lines (their `ts` stripped), the record's less its trace and the coherence
// receipt's count of trace entries, the food record's, the roster (name and source), the
// staple's withheld lines, and the rows the staple withheld as a logging patch reports them in globalThis.__sw (only in
// a scratch tree that carries that patch). Modes: dump <tree> <out.json>; compare <old> <new> (unit 2); trace <old>
// <new> (unit 3: nothing but the staple's lines moves; births that gain one; lines by sentence); sources <dump>.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [mode, a, b] = process.argv.slice(2);
const sha = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
const isStapleLine = (t) => t?.result === 'withheld' && String(t?.causes?.[0]?.source || '').startsWith('staple.');
if (mode === 'dump') {
  const at = (p) => import(pathToFileURL(resolve(a, p)).href);
  const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
  const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
  const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
  await loadGenerationLawPayloads();
  const births = censusPlan('r2').map((row) => [row.seed, () => { const c = configOf(row, DEFAULT_CONFIG, birthConfig); return [c, generateSettlementPipeline(c, null, { seed: row.seed, customContent: {} })]; }]);
  for (const g of goldenCorpus()) { const { _seed: grain, ...cfg } = g; births.push([`golden:${keyOf(g)}`, () => [cfg, generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} })]]); }
  const out = {};
  for (const [seed, birth] of births) {
    globalThis.__sw = [];
    const [cfg, s] = birth();
    const toggles = cfg._institutionToggles || {};
    out[seed] = {
      whole: sha(s), food: sha(s.economicState?.foodSecurity), roster: s.institutions.map((i) => `${i.name}|${i.source}`),
      withheld: globalThis.__sw.slice(), forcedToggles: Object.entries(toggles).filter(([, t]) => t?.require).map(([k]) => k),
      mix: s.economicState?.foodSecurity?.foodRecord?.staple?.mix, tier: s.tier,
      lines: (s.simulationTrace || []).filter(isStapleLine).map((t) => `${t.step}|${t.targetId}|${t.causes[0].reason}`),
      noTrace: sha({ ...s, simulationTrace: null }),
      noTraceCount: createHash('sha256').update(JSON.stringify({ ...s, simulationTrace: null }).replace(/"\d+ trace entries"/g, '"<n> trace entries"')).digest('hex'),
      restTrace: sha((s.simulationTrace || []).filter((t) => !isStapleLine(t)).map(({ ts, ...t }) => t)),
    };
  }
  writeFileSync(b, JSON.stringify(out));
  console.log('births', Object.keys(out).length);
} else if (mode === 'compare') {
  const A = JSON.parse(readFileSync(a, 'utf8')); const B = JSON.parse(readFileSync(b, 'utf8'));
  let whole = 0, food = 0, roster = 0; const moved = [];
  for (const k of Object.keys(A)) {
    if (A[k].whole !== B[k].whole) { whole++; moved.push(k); }
    if (A[k].food !== B[k].food) food++;
    if (JSON.stringify(A[k].roster) !== JSON.stringify(B[k].roster)) roster++;
  }
  console.log({ births: Object.keys(A).length, wholeMoved: whole, foodMoved: food, rosterMoved: roster, first: moved.slice(0, 5) });
} else if (mode === 'trace') {
  // unit 3: nothing but the trace's staple lines may move. Births that gain a line, lines by sentence old beside new.
  const A = JSON.parse(readFileSync(a, 'utf8')); const B = JSON.parse(readFileSync(b, 'utf8'));
  let noTrace = 0, noTraceCount = 0, rest = 0, gain = 0, lose = 0; const byOld = {}, byNew = {}, gainBy = {};
  const kind = (l) => `${l.split('|')[0]} | ${l.split('|')[1].startsWith('institution.bakers') ? 'Bakers' : 'mill row'} | ${l.split('|')[2].replace(/^This [a-z]+ /, 'This <tier> ')}`;
  for (const k of Object.keys(A)) {
    if (A[k].noTrace !== B[k].noTrace) noTrace++;
    if (A[k].noTraceCount !== B[k].noTraceCount) noTraceCount++;
    if (A[k].restTrace !== B[k].restTrace) rest++;
    for (const l of A[k].lines) byOld[kind(l)] = (byOld[kind(l)] || 0) + 1;
    for (const l of B[k].lines) byNew[kind(l)] = (byNew[kind(l)] || 0) + 1;
    const gained = B[k].lines.filter((l) => !A[k].lines.includes(l)); const lost = A[k].lines.filter((l) => !B[k].lines.includes(l));
    if (gained.length) { gain++; for (const l of gained) gainBy[kind(l)] = (gainBy[kind(l)] || 0) + 1; }
    if (lost.length) lose++;
  }
  console.log({ births: Object.keys(A).length, recordLessTraceMoved: noTrace, recordLessTraceAndItsCountMoved: noTraceCount, traceLessStapleLinesMoved: rest, birthsGainingALine: gain, birthsLosingALine: lose });
  const keys = [...new Set([...Object.keys(byOld), ...Object.keys(byNew)])].sort();
  console.table(Object.fromEntries(keys.map((k) => [k, { old: byOld[k] || 0, new: byNew[k] || 0, gained: gainBy[k] || 0 }])));
} else if (mode === 'sources') {
  const A = JSON.parse(readFileSync(a, 'utf8'));
  const tally = {}; let births = 0, rows = 0, forcedBirths = 0;
  for (const [k, v] of Object.entries(A)) {
    if (v.forcedToggles.length) forcedBirths++;
    if (!v.withheld.length) continue; births++;
    for (const w of v.withheld) { rows++; const key = `${w.name.startsWith('Bakers') ? 'Bakers' : 'mill row'} | ${w.source}${w.where ? ' | ' + w.where : ''}`; tally[key] = (tally[key] || 0) + 1; }
  }
  console.log({ birthsWithholding: births, rowsWithheld: rows, birthsForcingAnyRow: forcedBirths }); console.table(tally);
}
