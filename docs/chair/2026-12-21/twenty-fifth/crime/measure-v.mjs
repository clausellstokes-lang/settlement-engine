// CRIME 4, STEP (v): THE CRISIS TABLES MEASURED FOR DOUBLE COUNTING, at the lane's tip after (iv) c, before a line of
// step (v) is built. Changes no file. Run from the repository root:
//   node docs/chair/2026-12-21/twenty-fifth/crime/measure-v.mjs [pairs=14]
// THE CORPUS is measure.mjs's crisis half: `pl-<crisis>-<size>-<n>`, made with that crisis chosen, for each crisis and
// each size that can hold it. Three roads by which a crisis reaches crime today, each counted:
//   (A) THE MULTIPLIER inside the crime reading `criminalEffective` (priorityHelpers.js, crimeStressMult), which the
//       safety ratio, prosperity, the services and the people read;
//   (B) THE OPENING'S LIFTS (safetyProfile.js, stressShadowBonus): they raise the opening, the take is a share of the
//       opening, so the lift reaches the reading of the brakes and defence's crime part;
//   (C) DEFENCE'S ROWS (defenceWeights.js, the `crime` column of the one crisis table), laid on the reading in defence.
// A DOUBLE COUNT is a figure reached by two roads: defence's crime part by (B) and (C); the reading by (A) is apart.
// CRIME 5, step (v): (C) counts the table's rows; (C applied) counts the towns where defence's crime part is not the cut
// by the bare reading (order before crime recomputed from the parts), i.e. where defence lays a row. DOUBLE APPLIED is
// (B) and (C applied). Run on the tip before (v) and after it, the same tool.
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { getInstFlags } = await imp('src/generators/priorityHelpers.js');
const { criminalTakeOf } = await imp('src/generators/economy/incomeShares.js');
const { criminalBrakesOf } = await imp('src/generators/economy/criminalPower.js');
const { DEFENCE_TUNING: W } = await imp('src/data/defenceWeights.js');
const { crimeReadingAt } = await imp('src/generators/economy/crimeReading.js');
const { defenceWillHoldOf } = await imp('src/generators/defenseGenerator.js');
const { CRIMINAL_POWER_TUNING: CT } = await imp('src/data/criminalPowerTuning.js');
const { STRESS_TYPE_MAP } = await imp('src/data/stressTypes.js');

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const pairs = Number(process.argv[2] || 14);
const jobs = [];
for (const crisis of Object.keys(STRESS_TYPE_MAP)) {
  const min = STRESS_TYPE_MAP[crisis].requiresTier;
  for (const tier of TIERS) {
    if (min && TIERS.indexOf(tier) < TIERS.indexOf(min)) continue;
    for (let n = 0; n < pairs; n += 1) jobs.push({ tier, seed: `pl-${crisis}-${tier}-${n}`, crisis });
  }
}
const typesOf = (s) => (s.stress ? [s.stress].flat() : []).map((x) => x?.type).filter(Boolean);
const rows = []; let failed = 0; const t0 = Date.now();
for (const j of jobs) {
  try {
    const s = generateSettlementPipeline({ settType: j.tier, selectedStressesRandom: false, selectedStresses: [j.crisis] }, null, { seed: j.seed, customContent: {} });
    const types = typesOf(s);
    if (!types.length) continue;
    const cfg = s.config || {};
    const withC = getInstFlags({ ...cfg, stressTypes: types }, s.institutions || []);
    const without = getInstFlags({ ...cfg, stressTypes: [], stressType: undefined }, s.institutions || []);
    const sp = s.economicState?.safetyProfile || {};
    const opening = Number(sp.blackMarketCapture) || 0;
    const base = Math.round(Math.max(0, (Math.min(100, Math.max(0, withC.criminalPreStress)) - 25) / 3));
    const lift = Math.max(0, opening - Math.min(80, base));
    const unlifted = JSON.parse(JSON.stringify(s));
    unlifted.economicState.safetyProfile.blackMarketCapture = Math.min(80, base);
    const take = criminalTakeOf(s); const take0 = criminalTakeOf(unlifted);
    const reading = criminalBrakesOf(s, { part: 'own' }).crime; const reading0 = criminalBrakesOf(unlifted, { part: 'own' }).crime;
    const rowsC = types.filter((k) => Object.hasOwn(W.crises, k) && Object.hasOwn(W.crises[k], 'crime')).map((k) => W.crises[k].crime);
    const product = rowsC.reduce((a, v) => a * v, 1);
    const { parts } = defenceWillHoldOf(s);
    const ob = Math.min(100, Math.max(0, parts.reduce((a, q) => a + (q.id === 'crime' ? 0 : (q.dims.int || 0)), 0)));
    const bare = -(ob * CT.orderCut * crimeReadingAt(s, ob, { part: 'own' }).crime) / 100;
    const laid = parts.find((q) => q.id === 'crime')?.dims.int ?? 0;
    const Capplied = Math.abs(laid - (bare < 0 ? bare : 0)) > 1e-9;
    rows.push({ seed: j.seed, crisis: j.crisis, A: withC.criminalEffective !== without.criminalEffective, effGap: withC.criminalEffective - without.criminalEffective,
      lift, B: reading !== reading0, takeGap: take - take0, readGap: reading - reading0, C: product !== 1, product, Ca: Capplied });
  } catch { failed += 1; }
}
const n = rows.length;
const count = (f) => rows.filter(f).length;
const mid = (xs) => { const v = xs.slice().sort((a, b) => a - b); return v.length ? [v[0], v[Math.floor(v.length / 2)], v[v.length - 1]].map((x) => Math.round(x * 10) / 10).join(' / ') : '-'; };
const byCrisis = {};
for (const r of rows) { const c = (byCrisis[r.crisis] ??= { n: 0, A: 0, B: 0, C: 0, BC: 0 }); c.n += 1; c.A += r.A; c.B += r.B; c.C += r.C; c.BC += r.B && r.C; }
console.log(`| towns under a crisis (made, of ${jobs.length}; ${failed} failed; ${Math.round((Date.now() - t0) / 1000)} s) | ${n} |`);
console.log(`| (A) the multiplier moves criminalEffective | ${count((r) => r.A)} (gap least / middle / most: ${mid(rows.filter((r) => r.A).map((r) => r.effGap))}) |`);
console.log(`| (B) the opening's lift moves the reading of the brakes | ${count((r) => r.B)} (take gap ${mid(rows.filter((r) => r.B).map((r) => r.takeGap))}; reading gap ${mid(rows.filter((r) => r.B).map((r) => r.readGap))}) |`);
console.log(`| (C) defence's row moves defence's crime | ${count((r) => r.C)} (product ${mid(rows.filter((r) => r.C).map((r) => r.product))}) |`);
console.log(`| DOUBLE: (B) and (C) both reach defence's crime part | ${count((r) => r.B && r.C)} |`);
console.log(`| (C applied) defence lays a crisis row on its crime part | ${count((r) => r.Ca)} |`);
console.log(`| DOUBLE APPLIED: (B) and (C applied) | ${count((r) => r.B && r.Ca)} |`);
console.log(`| (A) and (C) both move with a crisis (apart: different figures) | ${count((r) => r.A && r.C)} |`);
console.log('\n| crisis | towns | A | B | C | B and C |\n|---|---|---|---|---|---|');
for (const [k, c] of Object.entries(byCrisis)) console.log(`| ${k} | ${c.n} | ${c.A} | ${c.B} | ${c.C} | ${c.BC} |`);
