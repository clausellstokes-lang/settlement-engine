// Scratch (STAPLE BUILD 7, unit 2): births the 720 (censusPlan('r2')) and the golden corpus (525) from a tree and writes,
// per birth: the whole record's sha256, the roster (name and source), the food record's sha256, and the rows the staple
// withheld as a logging patch reports them in globalThis.__sw (only in a scratch tree that carries that patch).
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [mode, a, b] = process.argv.slice(2);
const sha = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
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
      mix: s.economicState?.foodSecurity?.foodRecord?.staple?.mix,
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
