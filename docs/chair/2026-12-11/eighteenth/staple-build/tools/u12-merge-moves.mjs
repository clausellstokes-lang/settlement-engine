// u12-merge-moves.mjs (STAPLE BUILD 12; it changes nothing under src or tests). Births the 720 (censusPlan('r2')) and
// the golden 525 from a tree and writes, per birth: the whole record's sha256 and a flat map of path -> sha256 down to
// depth 3 (arrays by index), so two trees' dumps say which paths moved in which births.
// Modes: dump <tree> <out.json>; compare <old.json> <new.json> [out.json].
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [mode, a, b, c] = process.argv.slice(2);
const sha = (v) => createHash('sha256').update(JSON.stringify(v) ?? 'undefined').digest('hex').slice(0, 16);
const flat = (v, p, d, out) => {
  if (d === 0 || v === null || typeof v !== 'object') { out[p] = sha(v); return; }
  const ks = Array.isArray(v) ? v.map((_, i) => i) : Object.keys(v);
  if (!ks.length) { out[p] = sha(v); return; }
  for (const k of ks) flat(v[k], p ? `${p}.${k}` : String(k), d - 1, out);
};
if (mode === 'dump') {
  const at = (p) => import(pathToFileURL(resolve(a, p)).href);
  const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
  const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
  const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
  await loadGenerationLawPayloads();
  const births = censusPlan('r2').map((row) => [row.seed, () => generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} })]);
  for (const g of goldenCorpus()) { const { _seed: grain, ...cfg } = g; births.push([`golden:${keyOf(g)}`, () => generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} })]); }
  const out = {};
  for (const [seed, birth] of births) {
    const s = birth();
    const { simulationTrace, ...rest } = s;
    const paths = {}; flat(rest, '', 3, paths);
    paths.simulationTrace = sha((simulationTrace || []).map(({ ts, ...t }) => t));
    out[seed] = { whole: sha(s), noTs: sha({ ...rest, simulationTrace: (simulationTrace || []).map(({ ts, ...t }) => t) }), paths };
  }
  writeFileSync(b, JSON.stringify(out));
  console.log('births', Object.keys(out).length);
} else if (mode === 'compare') {
  const A = JSON.parse(readFileSync(a, 'utf8')); const B = JSON.parse(readFileSync(b, 'utf8'));
  const moved = [], byPath = {}, golden = [];
  for (const k of Object.keys(A)) {
    if (A[k].noTs === B[k].noTs) continue;
    moved.push(k); if (k.startsWith('golden:')) golden.push(k);
    const ps = new Set([...Object.keys(A[k].paths), ...Object.keys(B[k].paths)]);
    const top = new Set();
    for (const p of ps) if (A[k].paths[p] !== B[k].paths[p]) top.add(p.split('.').slice(0, 2).join('.'));
    for (const t of top) byPath[t] = (byPath[t] || 0) + 1;
  }
  const r = { births: Object.keys(A).length, moved: moved.length, golden: golden.length, byPath, movedSeeds: moved };
  if (c) writeFileSync(c, JSON.stringify(r, null, 1));
  const { movedSeeds, ...brief } = r; console.log(JSON.stringify(brief, null, 1));
}
