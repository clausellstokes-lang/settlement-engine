// u12-huller-read.mjs (STAPLE BUILD 12; changes nothing under src or tests). Usage: node <this> <tree> <out.json>.
// Over the 1,245 (the 720 of censusPlan('r2') and the golden 525): each birth's staple (mix, need, first grain), its
// roster's grain houses (a mill, the Bakers), the staple's withheld rows, and every stored string outside the roster
// names and the trace that speaks of flour, bread, baking, milling, a mill, grinding, husking or rice, by path (array
// indices read as #). What a page prints is read from these strings afterwards, birth by birth.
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
await loadGenerationLawPayloads();
const WORDS = /\b(flour|breads?|bak(e|es|ed|er|ers|ery|ing)|mill(s|er|ers|ed|ing)?|grind(s|ing)?|ground grain|husk(s|ed|ing)?|hull(s|ed|er|ing)?|rice)\b/i;
const MILL = /\bmill\b|\bmills\b|grist|watermill|windmill/i;
const births = censusPlan('r2').map((row) => [row.seed, () => generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} })]);
for (const g of goldenCorpus()) { const { _seed: grain, ...cfg } = g; births.push([`golden:${keyOf(g)}`, () => generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} })]); }
const out = {};
for (const [seed, birth] of births) {
  const s = birth();
  const staple = s.economicState?.foodSecurity?.foodRecord?.staple || null;
  const strings = [];
  const walk = (v, p) => {
    if (typeof v === 'string') { if (WORDS.test(v)) strings.push([p, v]); return; }
    if (!v || typeof v !== 'object') return;
    if (Array.isArray(v)) { v.forEach((x) => walk(x, `${p}.#`)); return; }
    for (const [k, x] of Object.entries(v)) {
      if (p === '' && (k === 'simulationTrace' || k === 'institutions')) continue;
      walk(x, p ? `${p}.${k}` : k);
    }
  };
  walk(s, '');
  out[seed] = {
    tier: s.tier, terrain: s.config?.terrainType ?? s.terrain ?? null,
    staple: staple && { mix: staple.mix, need: staple.need, kinds: staple.kinds, lives: staple.livesOn ?? null },
    mills: s.institutions.filter((i) => MILL.test(String(i.name)) && !/saw/i.test(String(i.name))).map((i) => i.name),
    bakers: s.institutions.filter((i) => /bak/i.test(String(i.name))).map((i) => i.name),
    withheld: (s.simulationTrace || []).filter((t) => t.result === 'withheld' && String(t.causes?.[0]?.source || '').startsWith('staple.')).map((t) => `${t.targetId}|${t.causes[0].reason}`),
    imports: (s.economicState?.primaryImports || []).slice(), exports: (s.economicState?.primaryExports || []).slice(),
    strings,
  };
}
writeFileSync(outFile, JSON.stringify(out));
console.log('births', Object.keys(out).length);
