// ENGINE STEP 7, unit 2 (a2): THE CHANNEL'S ID, MEASURED BEFORE (i) IS BUILT (the chair's ruling of 05:00 UTC, N-12).
// Two trees: OLD (today's reading) and NEW ((a2)'s reading). The 720 births of the corpus `r2` (born once, by the old tree)
// are cut into pools of six in the plan's order. For each pool: a graph made today (the old tree's
// `deriveGraphWithDiscoveredCandidates` over an empty graph), then derived again under (a2)'s reading INTO that stored graph
// (the new tree's same function, as the manual "discover channels" does with a campaign's stored graph,
// `store/campaignRegionalSlice.js`), and a fresh graph under (a2)'s reading. Counts: (1) channels whose ids move (today's
// ids a fresh (a2) graph does not mint, and the ids it mints that today's does not); (2) twins: channels the stored graph
// gains beside one it already holds for the same type, from and to; (3) channels of the stored graph the re-derived graph
// no longer holds (what an impact, news item or status could point at).
// Run from the repository root: node <this file> <old-tree> <new-tree> <out.md> [limit]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const [oldTree, newTree, out, lim] = process.argv.slice(2);
const limit = Number(lim || Infinity);
const at = (t, p) => import(resolve(t, p));
const O = await at(oldTree, 'src/domain/region/discoverDependencyCandidates.js');
const N = await at(newTree, 'src/domain/region/discoverDependencyCandidates.js');
const { ensureRegionalGraph } = await at(oldTree, 'src/domain/region/graph.js');
const { generateSettlementPipeline } = await at(oldTree, 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at(oldTree, 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at(oldTree, 'src/store/configSlice.js');
const { censusPlan, configOf } = await at(oldTree, 'tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const now = '2026-12-13T00:00:00.000Z';
const saves = []; let n = 0;
for (const row of censusPlan('r2')) {
  if (n >= limit) break;
  const R = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  n += 1;
  saves.push({ id: row.seed, name: R.name || row.seed, tier: R.tier, settlement: { ...R, id: row.seed } });
}
const pools = []; for (let i = 0; i < saves.length; i += 6) pools.push(saves.slice(i, i + 6));
const tf = (c) => `${c.type}|${c.from}|${c.to}`;
let today = 0; let fresh = 0; let movedOut = 0; let movedIn = 0; let twins = 0; let lost = 0; let poolsMoved = 0; let poolsTwinned = 0;
const ex = [];
for (const pool of pools) {
  const g0 = O.deriveGraphWithDiscoveredCandidates(pool, ensureRegionalGraph(undefined, { now }), { now });
  const g1 = N.deriveGraphWithDiscoveredCandidates(pool, g0, { now });
  const gf = N.deriveGraphWithDiscoveredCandidates(pool, ensureRegionalGraph(undefined, { now }), { now });
  const i0 = new Set(g0.channels.map((c) => c.id)); const i1 = new Set(g1.channels.map((c) => c.id)); const iF = new Set(gf.channels.map((c) => c.id));
  today += i0.size; fresh += iF.size;
  const out0 = [...i0].filter((id) => !iF.has(id)); const inF = [...iF].filter((id) => !i0.has(id));
  movedOut += out0.length; movedIn += inF.length; if (out0.length || inF.length) poolsMoved += 1;
  const tf0 = new Map(g0.channels.map((c) => [c.id, tf(c)]));
  const heldTf = new Set([...tf0.values()]);
  const gained = g1.channels.filter((c) => !i0.has(c.id) && heldTf.has(tf(c)));
  twins += gained.length; if (gained.length) poolsTwinned += 1;
  if (gained.length && ex.length < 6) {
    const c = gained[0]; const old = g0.channels.find((o) => tf(o) === tf(c));
    ex.push(`\`${old.id}\` kept beside \`${c.id}\``);
  }
  lost += [...i0].filter((id) => !i1.has(id)).length;
}
const L = ['# ENGINE STEP 7, unit 2 (a2): the channel\'s id, measured before (i) is built (tool `tools/u6-a2-channels.mjs`)', '',
  `Births: ${n} (the corpus \`r2\`), in ${pools.length} pools of six in the plan's order. Old tree \`${oldTree}\`; new tree \`${newTree}\` ((ii) and (i) drafted, uncommitted).`, '',
  '| Count | Read |', '|---|---|',
  `| Channels in today's graphs; in fresh (a2) graphs | ${today}; ${fresh} |`,
  `| (1) Channel ids that move: today's ids (a2) does not mint; ids (a2) mints that today's does not | ${movedOut}; ${movedIn} (in ${poolsMoved} pools) |`,
  `| (2) Twins: channels a stored graph gains beside one it holds for the same type, from and to | ${twins} (in ${poolsTwinned} pools) |`,
  `| (3) Channels of the stored graph the re-derived graph no longer holds | ${lost} |`, '',
  'Examples of (2):', '', ...ex.map((x) => `- ${x}`), ''];
writeFileSync(out, L.join('\n'));
console.log(L.join('\n'));
