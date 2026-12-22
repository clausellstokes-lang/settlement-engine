// THE CENSUS OF THE CRIMINAL LINE'S NAME (CRIME 7 (a)), over measure.mjs's corpus. Changes no file. From the repository root:
//   node docs/chair/2026-12-21/twenty-fifth/crime/census-line.mjs <shard 0..n-1> <n> > rows.jsonl
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { STRESS_TYPE_MAP } = await imp('src/data/stressTypes.js');
const { liveInstitutions } = await imp('src/domain/institutions/institutionRoster.js');
const { isCriminalInstitution } = await imp('src/domain/corruption.js');
const { conditionsOf } = await imp('src/domain/townEdit/weightWorking.js');
const { houseStateFactor } = await imp('src/domain/institutions/houseState.js');
const { incomeMarkShown, incomeShareOfChain, econOrdinaryTimesLine, incomeDescShown } = await imp('src/domain/display/economicsCrisisMarks.js');
const { incomeDisplayName } = await imp('src/domain/display/incomeDisplayName.js');
const [shard, of] = process.argv.slice(2).map(Number);
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const jobs = [];
for (const tier of TIERS) for (let n = 0; n < 100; n += 1) jobs.push({ tier, seed: `c24-${tier}-${n}`, extra: {} });
for (const crisis of Object.keys(STRESS_TYPE_MAP)) {
  const min = STRESS_TYPE_MAP[crisis].requiresTier;
  for (const tier of TIERS) {
    if (min && TIERS.indexOf(tier) < TIERS.indexOf(min)) continue;
    for (let n = 0; n < 14; n += 1) jobs.push({ tier, seed: `pl-${crisis}-${tier}-${n}`, extra: { selectedStressesRandom: false, selectedStresses: [crisis] } });
  }
}
for (let k = shard; k < jobs.length; k += of) {
  const j = jobs[k];
  const s = generateSettlementPipeline({ settType: j.tier, ...j.extra }, null, { seed: j.seed, customContent: {} });
  const eco = s.economicState; const rows = eco.incomeSources || []; const r = rows.find((x) => x.isCriminal);
  if (!r) { console.log(JSON.stringify({ seed: j.seed })); continue; }
  const at = conditionsOf(s);
  const works = (i) => !(/smuggl/i.test(i.name) && (at.siege || at.roadPoor)) && !(eco.activeChains || []).some((c) => (c.processingInstitutions || []).includes(i.name) && ['impaired', 'broken'].includes(c.status)) && houseStateFactor(i, s) > 0;
  const crim = liveInstitutions(s).filter((i) => isCriminalInstitution(i)).map((i) => ({ name: i.name, works: works(i) }));
  const res = { 'Smuggling Network Revenue': [/smuggl/i], "Thieves' Guild Revenue": [/guild|thieves/i], 'Criminal Syndicate Revenue': [/guild|thieves/i, /black market|underground/i] }[r.source] || [];
  const namedStopped = res.some((re) => { const h = crim.filter((i) => re.test(i.name)); return h.length > 0 && h.every((i) => !i.works); });
  const namedAbsent = res.some((re) => !crim.some((i) => re.test(i.name)));
  console.log(JSON.stringify({ seed: j.seed, src: r.source, print: incomeDisplayName(r), pct: r.percentage, first: rows[0] === r, mark: incomeMarkShown(s, r), desc: incomeDescShown(s, r), crim, namedStopped, namedAbsent, siege: at.siege, road: at.roadPoor, head: econOrdinaryTimesLine(s, eco),
    otherMarks: rows.filter((x) => x !== r && incomeMarkShown(s, x)).length, feeds: (eco.activeChains || []).filter((c) => incomeShareOfChain(c, rows) === r).map((c) => `${c.chainId}:${c.label}:${c.status}`) }));
}
