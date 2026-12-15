// u8-table-scan.mjs (STAPLE BUILD 8; it changes nothing under src or tests): node <this> <withdraws-tree> <withdraws-nothing-tree> <seeds.json> <out.json>.
// Per birth: what it lives on, the withheld rows, K5's import reasons and the 'Imports grain' dependency old and new, the summary old and new,
// K6's resources gone from the fully worked list, K8's secrets naming the bakers where the Bakers are withheld.
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { readFileSync, writeFileSync } from 'node:fs';
const [treeW, treeN, seedsFile, out] = process.argv.slice(2);
async function treeOf(root) {
  const at = (p) => import(pathToFileURL(resolve(root, p)).href);
  const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
  const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
  const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
  await loadGenerationLawPayloads();
  const plan = new Map(censusPlan('r2').map((r) => [r.seed, r])); const golden = new Map(goldenCorpus().map((g) => [`golden:${keyOf(g)}`, g]));
  return (seed) => { if (seed.startsWith('golden:')) { const { _seed: grain, ...cfg } = golden.get(seed); return generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} }); } return generateSettlementPipeline(configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} }); };
}
const W = await treeOf(treeW); const N = await treeOf(treeN);
const isStaple = (t) => t?.result === 'withheld' && String(t?.causes?.[0]?.source || '').startsWith('staple.');
const rows = [];
for (const seed of JSON.parse(readFileSync(seedsFile, 'utf8'))) {
  const w = W(seed), z = N(seed); const st = w.economicState.foodSecurity.foodRecord.staple || {};
  const mix = st.mix || {}; const first = st.need === 'substitute' ? `substitute:${st.substitute}` : (Object.entries(mix).sort((a, b) => b[1] - a[1])[0] || [])[0];
  const withheld = (w.simulationTrace || []).filter(isStaple).map((t) => t.targetId.replace('institution.', ''));
  const reasonsW = w.resourceAnalysis?.imports?.reasons || {}, reasonsZ = z.resourceAnalysis?.imports?.reasons || {};
  const k5imp = Object.keys(reasonsZ).filter((k) => /Mill|Bakers/.test(reasonsZ[k]) && reasonsW[k] !== reasonsZ[k]).map((k) => ({ res: k, old: reasonsZ[k], neu: reasonsW[k] ?? null, critOld: (z.resourceAnalysis.imports.critical || []).includes(k), critNew: (w.resourceAnalysis.imports.critical || []).includes(k) }));
  const depOld = (z.economicViability?.dependencies || []).filter((d) => d.title === 'Imports grain'); const depNew = (w.economicViability?.dependencies || []).filter((d) => d.title === 'Imports grain');
  const sumOld = z.economicViability?.summary, sumNew = w.economicViability?.summary;
  const fe = (s, k) => (s.resourceAnalysis?.exploitation?.[k] || []).map((c) => c.rawResource || c.chainKey);
  const k6 = { fullOld: fe(z, 'fullyExploited'), fullNew: fe(w, 'fullyExploited') }; const k6moved = k6.fullOld.filter((r) => !k6.fullNew.includes(r));
  const sec = (s) => (s.npcs || []).filter((p) => /bakers?|miller/i.test(JSON.stringify(p.secret || ''))).map((p) => ({ title: p.title || p.role, stakes: p.secret?.stakes }));
  const k8 = sec(w).filter((x) => /bakers/i.test(x.stakes || '') && withheld.includes('bakers_5_15'));
  rows.push({ seed, tier: w.tier, first, withheld, k5imp, depOld: depOld.map((d) => d.institution + '|' + (d.resource || '') + '|' + (d.severity || '')), depNew: depNew.map((d) => d.institution + '|' + (d.resource || '')), sumOld, sumNew, k6moved, k8 });
}
writeFileSync(out, JSON.stringify(rows)); console.log('rows', rows.length);
