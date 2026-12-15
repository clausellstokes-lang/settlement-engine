// ENGINE STEP 9, unit 2 (a2) (i): THE COURSE THAT MOVED, BY EXECUTION (the chair's ruling of 07:33 UTC, (3) (b); changes
// nothing under src, tests or scripts). The writer-reach corpus's own pulse world (`observed-shape-corpus.mjs`, producer
// 2: its sixteen towns, its grid, its authored star of channels from osr000, its rules), rebuilt here as the corpus
// builds it and run twelve intervals in each tree. Per interval, for the towns named: the trade flow (`tradeFlow`, in
// and out: `upswingKernel :: flowThroughput`), the boom record (`upswing.boom`, phase, throughput, prosperityAccrued)
// and the NPCs who are `proud` (`npcGrowth`).
// Run from the repository root: node <this file> <old-tree> <new-tree> <out.md> <town>...
import { writeFileSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
const [oldTree, newTree, out, ...towns] = process.argv.slice(2);
async function runWorld(tree) {
  const at = (p) => import(resolve(tree, p));
  const { CONFIGS, SEEDS, PULSE_INTERVALS, discoverSimulationFlags } = await at('scripts/lib/observed-shape-corpus.mjs');
  const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
  const { simulateCampaignWorldPulse } = await at('src/domain/worldPulse/index.js');
  const { ensureRegionalGraph } = await at('src/domain/region/index.js');
  const { buildSpatialDigest } = await at('src/domain/spatial/index.js');
  const { makeGridPack, placeSettlements } = await at('tests/fixtures/spatialPackFixtures.js');
  const domainFiles = [];
  (function walkDir(d) { for (const e of readdirSync(d)) { const p = join(d, e); if (statSync(p).isDirectory()) walkDir(p); else if (p.endsWith('.js')) domainFiles.push(p); } }(resolve(tree, 'src/domain')));
  const simulationRules = Object.fromEntries(discoverSimulationFlags(readFileSync, domainFiles).map((f) => [f, true]));
  simulationRules.advanceEpochEnabled = false;
  const generated = []; for (const cfg of CONFIGS) for (const seed of SEEDS) generated.push(generateSettlementPipeline(cfg, null, { seed, customContent: {} }));
  const ids = generated.map((_, i) => `osr${String(i).padStart(3, '0')}`);
  const saves = generated.map((settlement, i) => ({ id: ids[i], name: `Observed ${i}`, phase: 'canon', settlement, campaignState: { phase: 'canon', eventLog: [], locks: {} } }));
  const pack = makeGridPack({ cols: 10, rows: 8 }); const placed = placeSettlements(pack, ids.length);
  const spatialDigest = buildSpatialDigest({ pack, placements: placed.map((p, i) => ({ id: ids[i], cellId: p.cellId })) });
  const edges = []; const channels = [];
  for (let i = 1; i < ids.length; i += 1) {
    const relationshipType = i % 3 === 0 ? 'rival' : 'trade_partner';
    edges.push({ id: `edge.${ids[0]}.${ids[i]}`, from: ids[0], to: ids[i], relationshipType });
    if (relationshipType === 'trade_partner') channels.push({ from: ids[0], to: ids[i], type: 'trade_route', status: 'confirmed', strength: 0.6 });
  }
  let campaign = { id: 'observed-shape-corpus', name: 'Observed Shape Corpus', settlementIds: [...ids],
    worldState: { rngSeed: 'observed-shape-corpus', tick: 1, simulationRules, calendar: { elapsedWeeks: 20, year: 1 }, spatialCanonVersion: 1, spatialDigest,
      relationshipStates: { [`edge.${ids[0]}.${ids[1]}`]: { relationshipType: 'trade_partner', trust: 0.4, resentment: 0.2 } }, stressors: [] },
    regionalGraph: ensureRegionalGraph({ edges, channels }), wizardNews: { currentTick: 1, entries: [] } };
  let curSaves = saves; const rows = [];
  for (let i = 0; i < PULSE_INTERVALS; i += 1) {
    const o = simulateCampaignWorldPulse({ campaign, saves: curSaves, interval: 'one_month', commit: true, now: '2026-01-01T00:00:00.000Z' });
    if (o?.worldState) campaign = { ...campaign, worldState: o.worldState };
    if (o?.wizardNews) campaign = { ...campaign, wizardNews: o.wizardNews };
    if (Array.isArray(o?.saves) && o.saves.length) curSaves = o.saves;
    const L = campaign.worldState?.spatialLedgers || {};
    for (const t of towns) {
      const f = L.tradeFlow?.[t] || {}; const b = L.upswing?.boom?.[t];
      const proud = Object.entries(L.npcGrowth || {}).filter(([k, v]) => k.startsWith(`${t}:`) && v && typeof v === 'object' && 'proud' in v).length;
      rows.push({ i: i + 1, t, flow: `${(+f.in || 0).toFixed(2)} in, ${(+f.out || 0).toFixed(2)} out`, boom: b ? `${b.phase}, throughput ${(+b.throughput).toFixed(2)}, accrued ${b.prosperityAccrued}` : '(none)', proud });
    }
  }
  return rows;
}
const RO = await runWorld(oldTree); const RN = await runWorld(newTree);
const L = ["# ENGINE STEP 9, unit 2 (a2) (i): the course that moved, by execution (tool `tools/u6-a2-i-course.mjs`)", '',
  `The writer-reach corpus's pulse world, twelve intervals in each tree. Old \`${oldTree}\`; new \`${newTree}\`.`, '',
  '| Interval | Town | Trade flow, old | Trade flow, new | Boom, old | Boom, new | Proud NPCs, old | new |', '|---|---|---|---|---|---|---|---|',
  ...RO.map((r, k) => `| ${r.i} | ${r.t} | ${r.flow} | ${RN[k].flow} | ${r.boom} | ${RN[k].boom} | ${r.proud} | ${RN[k].proud} |`), ''];
writeFileSync(out, L.join('\n'));
console.log(L.slice(4).filter((l) => /\| (1|6|12) \|/.test(l)).join('\n'));
