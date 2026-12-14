// u11-k8-scan.mjs (STAPLE BUILD 11, K8; it changes nothing under src or tests): births the 720 and the golden 525 from a tree; per birth the whole
// record's sha256, the record's sha256 with the miller's two stakes lines folded to one token, the food record's and the
// roster's, the counts of each stakes line, the roster rows of the bakers' trade and the atom's answer.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [mode, a, b] = process.argv.slice(2);
const sha = (v) => createHash('sha256').update(typeof v === 'string' ? v : JSON.stringify(v)).digest('hex');
const OWN = 'The bakers would turn on the miller at once, and the people who ate the bread would not forgive it';
const TWIN = 'The households who buy the flour would turn on the miller at once, and none of them would forgive it';
const TRADE = /bak|bread|oven|pastr/i;
if (mode === 'dump') {
  const at = (p) => import(pathToFileURL(resolve(a, p)).href);
  const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
  const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
  const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
  const { hasInstitution } = await at('src/domain/facts/institutions.js');
  const { liveInstitutions } = await at('src/domain/institutions/institutionRoster.js');
  await loadGenerationLawPayloads();
  const births = censusPlan('r2').map((row) => [row.seed, () => generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} })]);
  for (const g of goldenCorpus()) { const { _seed: grain, ...cfg } = g; births.push([`golden:${keyOf(g)}`, () => generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} })]); }
  const out = {};
  for (const [seed, birth] of births) {
    const s = birth();
    const j = JSON.stringify(s);
    out[seed] = {
      tier: s.tier, whole: sha(j), folded: sha(j.split(OWN).join('<STAKES>').split(TWIN).join('<STAKES>')),
      food: sha(s.economicState?.foodSecurity), roster: sha(s.institutions.map((i) => `${i.name}|${i.source}`)),
      own: j.split(OWN).length - 1, twin: j.split(TWIN).length - 1,
      tradeRows: s.institutions.filter((i) => TRADE.test(String(i.name))).map((i) => i.name),
      tradeLive: liveInstitutions(s).filter((i) => TRADE.test(String(i.name))).map((i) => i.name),
      atom: hasInstitution(s, 'bakery'),
      bakersWithheld: (s.simulationTrace || []).some((t) => t.result === 'withheld' && String(t.causes?.[0]?.source || '').startsWith('staple.') && String(t.targetId).startsWith('institution.bakers')),
    };
  }
  writeFileSync(b, JSON.stringify(out));
  console.log('births', Object.keys(out).length);
} else if (mode === 'compare') {
  const A = JSON.parse(readFileSync(a, 'utf8')); const B = JSON.parse(readFileSync(b, 'utf8'));
  const moved = Object.keys(A).filter((k) => A[k].whole !== B[k].whole);
  const r = { births: Object.keys(A).length, moved: moved.length, foldedMoved: 0, foodMoved: 0, rosterMoved: 0, notOwnToTwin: [], byTier: {}, withheld: [], golden: 0,
    tradeNamesAll: {}, twinWhereTradeStands: 0, ownWhereNoTrade: 0, atomDisagrees: 0 };
  for (const k of Object.keys(A)) {
    if (A[k].folded !== B[k].folded) r.foldedMoved++;
    if (A[k].food !== B[k].food) r.foodMoved++;
    if (A[k].roster !== B[k].roster) r.rosterMoved++;
    for (const n of B[k].tradeRows) r.tradeNamesAll[n] = (r.tradeNamesAll[n] || 0) + 1;
    if (B[k].tradeLive.length && B[k].twin) r.twinWhereTradeStands++;
    if (!B[k].tradeLive.length && B[k].own) r.ownWhereNoTrade++;
    if (Boolean(B[k].tradeLive.length) !== B[k].atom) r.atomDisagrees++;
  }
  for (const k of moved) {
    if (!(A[k].own > 0 && B[k].own === 0 && B[k].twin === A[k].own && A[k].twin === 0)) r.notOwnToTwin.push(k);
    r.byTier[A[k].tier] = (r.byTier[A[k].tier] || 0) + 1;
    if (A[k].bakersWithheld) r.withheld.push(k);
    if (k.startsWith('golden:')) r.golden++;
  }
  r.movedSeeds = moved;
  writeFileSync(process.argv[5] || '/dev/stdout', JSON.stringify(r, null, 1));
  const { movedSeeds, ...brief } = r; console.log(JSON.stringify(brief, null, 1));
}
