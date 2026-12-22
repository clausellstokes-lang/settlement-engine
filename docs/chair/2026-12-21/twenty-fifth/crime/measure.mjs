// CRIME 1, UNIT 1: THE MEASURE of the criminal design (AB-5 point 4, (a) to (g)), before a line of src/ changes.
// Changes no file of the tree but MEASURE.md beside it; draws only what the making draws. Run from the repository root:
//   node docs/chair/2026-12-21/twenty-fifth/crime/measure.mjs run <rows.json outside the tree> [natural=100] [pairs=14]
//   node docs/chair/2026-12-21/twenty-fifth/crime/measure.mjs report <rows.json>
// THE CORPUS is the powers' lanes' (scripts/power-law-corpus.mjs): `c24-<size>-<n>`, the size alone in the settings,
// and `pl-<crisis>-<size>-<n>` made with that crisis chosen, for each crisis and each size that can hold it.
// THE PROTOTYPE below is the design as this seat reads it; every number in PROTO is this seat's and is the owner's
// to strike; the one dial is PROTO.dial.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { getInstFlags, getPriorities } = await imp('src/generators/priorityHelpers.js');
const { computeCriminalCaptureState } = await imp('src/generators/factionDynamics.js');
const { defenceWillHoldOf } = await imp('src/generators/defenseGenerator.js');
const { DEFENCE_TUNING: W } = await imp('src/data/defenceWeights.js');
const { houseBacksOf } = await imp('src/domain/dossier/powerSupport.js');
const { houseStateFactor } = await imp('src/domain/institutions/houseState.js');
const { liveInstitutions } = await imp('src/domain/institutions/institutionRoster.js');
const { conditionsOf, isDefenceOrOrder } = await imp('src/domain/townEdit/weightWorking.js');
const { INCOME_LINE_HOUSES } = await imp('src/domain/townEdit/weightIncomeLines.js');
const { INCOME_SHARE_SETTINGS: S, sizeCount, poolCurve, chainGrade, incomeLineKind } = await imp('src/generators/economy/incomeShares.js');
const { catalogIdForName } = await imp('src/data/institutionalCatalog.js');
const { prosperityRank } = await imp('src/data/constants.js');
const { STRESS_TYPE_MAP } = await imp('src/data/stressTypes.js');

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const DIALS = [0.5, 0.75, 1];

/** THE PROTOTYPE'S NUMBERS (each the owner's to strike). */
export const PROTO = Object.freeze({
  /** the shadow figure's own lifts, today's table (safetyProfile.js), kept as the ONE crisis table on crime's side */
  lifts: Object.freeze({ under_siege: 20, famine: 15, occupied: 10, plague_onset: 8, insurgency: 18, mass_migration: 12, wartime: 8, religious_conversion: 10, slave_revolt: 22 }),
  tierShadow: Object.freeze({ thorp: 0.1, hamlet: 0.2, village: 0.4, town: 0.7, city: 1, metropolis: 1 }),
  /** the criminal row prints where the opening is above this (today's gate) */
  rowFrom: 10,
  /** wealth raises the ceiling only: the most points of the hundred money can hold, by the prosperity rung (0 to 6) */
  ceilBase: 20, ceilStep: 5,
  /** the watch: crime keeps max(watchFloor, 1 - order / watchSpan) (today's two numbers, read on the order score) */
  watchFloor: 0.12, watchSpan: 170,
  /** a broken chain of the watch (its provisions): the watch's cut is halved */
  brokenChain: 0.5,
  /** the faith: crime keeps min(1, max(faithFloor, 1 - (religion - 50) / faithSpan)) (today's numbers, never above 1) */
  faithFloor: 0.72, faithSpan: 290,
  /** points of the hundred to the 0-100 reading the old readers hold: set so the middle town with a criminal house
   * keeps today's strength at the dial of 1 (57.5 over 5.23 points); the floor of 2 is today's */
  scale: 11, floor: 2,
  /** THE SECOND MEASURE (the chair's rulings R1 and R2). R1: no hard top; the 0-100 reading is 100 x (1 - e^(-points / K)),
   * K reckoned in the report so the middle town with a criminal house keeps today's middle reading. R2: where no working
   * criminal house stands, crime's strength is S times the maker's dial through the new brakes, never below the floor. */
  sSettings: Object.freeze([0, 0.25, 0.55]), sChair: 0.25,
});

const CRIM_NAMES = ["thieves' guild", 'black market', 'smuggling', 'assassins', 'street gang', 'front business', 'gambling den', 'underground city', 'multiple criminal'];
const isCriminalHouse = (i) => CRIM_NAMES.some((n) => String(i?.name || '').toLowerCase().includes(n));
const isSmuggler = (i) => /smuggl/i.test(String(i?.name || ''));
const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const stressOf = (s) => { const c = s.config || {}; return c.stressTypes?.length ? c.stressTypes : c.stressType ? [c.stressType] : []; };
const isCrimPower = (f) => f.category === 'criminal' || String(f.faction || '').toLowerCase().includes('thiev');
const degrade = (e) => Math.min(1, Math.max(0.42, 1 - (e - 50) / 170));
const WORDS = [[3.5, 'Very Safe'], [2, 'Safe'], [1.2, 'Moderate'], [0.6, 'Unsafe'], [-1, 'Dangerous']];
const wordOf = (v) => WORDS.find(([cut]) => v >= cut)[1];

function measureTown(s) {
  const config = s.config || {};
  const tier = s.tier;
  const flags = getInstFlags(config, s.institutions || []);
  const pri = getPriorities(config);
  const stresses = stressOf(s);
  const sp = s.economicState?.safetyProfile || {};
  const factions = (s.powerStructure?.factions || []);
  const shown = factions.filter((f) => f && f.hidden !== true);
  const crimF = factions.find((f) => !f.isGoverning && isCrimPower(f)) || null;
  const placeOf = (list, f) => (f ? 1 + list.filter((g) => g !== f && (Number(g.power) || 0) > (Number(f.power) || 0)).length : null);
  const live = liveInstitutions(s);
  const crimHouses = live.filter(isCriminalHouse);
  const rows = s.economicState?.incomeSources || [];
  const crow = rows.find((r) => r.isCriminal) || null;

  // the floors of the safety word (copied from safetyProfile.js; read, not changed)
  const hasCrimOrg = (s.institutions || []).some((i) => /thieves|criminal|gang|smuggler|fence/i.test(String(i?.name || '')));
  const bonus = hasCrimOrg ? 0 : ({ thorp: 1.25, hamlet: 1.2, village: 1.2, town: 1.2, city: 0.8 }[tier] || 0);
  const law = flags.inst.hasCourtSystem || flags.inst.hasPrison;
  const courtFloor = !hasCrimOrg ? 0 : law && (tier === 'city' || tier === 'metropolis') ? 1.25 : law && tier === 'town' ? 1.2 : 0;
  const floorWord = Math.max(bonus, courtFloor);

  // TODAY
  const defCrime = Math.round(clamp(Object.entries(W.crises).filter(([k, r]) => stresses.includes(k) && Object.hasOwn(r, 'crime')).reduce((a, [, r]) => a * r.crime, flags.criminalPreStress), 2, 100));
  const ratio0 = flags.militaryEffective / Math.max(8, flags.criminalEffective);
  const today = {
    crime: Math.round(flags.criminalEffective * 10) / 10, defCrime, order: s.defenseProfile?.scores?.internal ?? null,
    label: sp.safetyLabel, word: wordOf(Math.max(ratio0, floorWord)), ratio: ratio0, rung: s.powerStructure?.criminalCaptureState || 'none',
    shadow: sp.blackMarketCapture ?? 0, line: crow ? crow.percentage : null, lineName: crow ? crow.source : null,
    power: crimF ? Number(crimF.power) || 0 : null, place: placeOf(shown, crimF && crimF.hidden !== true ? crimF : null),
  };

  // THE TWO CRISIS TABLES TODAY: the multiplier inside the reading the shadow figure starts from, and the shadow figure's own lifts
  const scaleT = PROTO.tierShadow[tier] ?? 1;
  const lift = Math.round(stresses.reduce((a, k) => a + (PROTO.lifts[k] || 0), 0) * scaleT);
  const baseWith = Math.round(Math.max(0, (flags.criminalEffective - 25) / 3));
  const baseWithout = Math.round(Math.max(0, (clamp(flags.criminalPreStress) - 25) / 3));
  const twice = { lift, byMultiplier: baseWith - baseWithout, both: lift > 0 && baseWith !== baseWithout };

  // ORDER BEFORE CRIME (the existing score, its crime part left out), and the corrupt watch
  const hold = defenceWillHoldOf(s);
  const orderBefore = clamp(hold.parts.filter((p) => p.id !== 'crime').reduce((a, p) => a + (p.dims.int || 0), 0));
  const orderToday = clamp(hold.parts.reduce((a, p) => a + (p.dims.int || 0), 0));
  const backs = houseBacksOf(s);
  const crimName = crimF ? String(crimF.faction) : null;
  const toCrim = (name) => (crimName ? (backs.get(name) || []).filter((b) => b.faction === crimName).reduce((a, b) => a + b.share, 0) : 0);
  const guards = live.filter((i) => isDefenceOrOrder(String(i.name)) && !isCriminalHouse(i));
  const gw = guards.reduce((a, i) => a + ((backs.get(i.name) || [])[0]?.weight || 0), 0);
  const corrupt = gw > 0 ? guards.reduce((a, i) => a + ((backs.get(i.name) || [])[0]?.weight || 0) * toCrim(i.name), 0) / gw : 0;
  const chain = (s.economicState?.activeChains || []).find((c) => c.chainId === 'garrison');
  const watchChainBroken = !!chain && (chain.status === 'impaired' || chain.status === 'broken');

  // THE OPENING: the reading before any crisis multiplier, then the lifts (one table)
  const opening = Math.min(80, baseWithout + lift);

  // THE TAKE: the working criminal houses, reckoned as a houses' line is (their sizes, how far they work, the pool's curve)
  const at = conditionsOf(s);
  const chainOf = (name) => (s.economicState?.activeChains || []).filter((c) => (c.processingInstitutions || []).includes(name));
  const workingCrim = (i) => {
    if (isSmuggler(i) && (at.siege || at.roadPoor)) return 0; // the design's own case: a siege that stops the smugglers
    if (chainOf(String(i.name)).some((c) => c.status === 'impaired' || c.status === 'broken')) return 0; // its chain is stopped
    return houseStateFactor(i, s);
  };
  const pool = poolCurve(crimHouses.reduce((a, i) => a + sizeCount(String(i.name), tier, S) * workingCrim(i), 0), S);
  const earned = Math.min(opening, opening * pool); // what the working criminal houses earn, whether or not a line prints
  const take = opening > PROTO.rowFrom ? Math.round(earned) : 0; // the printed line, at today's gate
  const stopped = crimHouses.filter((i) => workingCrim(i) === 0).length;

  // THE CAPTURE: one pure sum over the working houses' income
  const heldToday = crow ? Number(crow.percentage) || 0 : 0;
  const lawfulScale = heldToday < 100 ? (100 - earned) / (100 - heldToday) : 0;
  let lawfulCaptured = 0; let crimOnLawful = 0;
  for (const r of rows) {
    if (r.isCriminal) continue;
    const kind = incomeLineKind(String(r.source));
    let houses = [];
    if (kind === 'houses') houses = live.filter((i) => INCOME_LINE_HOUSES[r.source].includes(String(catalogIdForName(i.name) || i.catalogId || '')));
    else if (kind === 'goods') { const names = chainGrade(String(r.source), s).houses || []; houses = live.filter((i) => names.includes(String(i.name))); }
    const counts = houses.map((i) => sizeCount(String(i.name), tier, S) * houseStateFactor(i, s));
    const sum = counts.reduce((a, v) => a + v, 0);
    if (!(sum > 0)) continue; // no working house commands this line: money nearby, not money commanded
    const pct = (Number(r.percentage) || 0) * lawfulScale;
    houses.forEach((i, k) => { const part = pct * counts[k] / sum; if (isCriminalHouse(i)) crimOnLawful += part; else lawfulCaptured += part * toCrim(String(i.name)); });
  }
  const capture = earned + crimOnLawful + lawfulCaptured;
  const backing = lawfulCaptured > 0 || live.some((i) => !isCriminalHouse(i) && toCrim(String(i.name)) > 0);

  // THE ROAD, THE BRAKES, AND WHAT REMAINS, at each setting of the dial
  const rank = Math.max(0, prosperityRank(s.economicState?.prosperity));
  const ceil = PROTO.ceilBase + PROTO.ceilStep * rank;
  let watch = Math.max(PROTO.watchFloor, 1 - (orderBefore * (1 - corrupt)) / PROTO.watchSpan);
  if (watchChainBroken) watch = 1 - (1 - watch) * PROTO.brokenChain;
  const faith = Math.min(1, Math.max(PROTO.faithFloor, 1 - (pri.religion - 50) / PROTO.faithSpan));
  return {
    tier, name: s.name, stresses, crimHouses: crimHouses.length, stopped, hasCrimPower: !!crimF, backing, prosperity: String(s.economicState?.prosperity?.tier || s.economicState?.prosperity || ''),
    today, twice, orderBefore: Math.round(orderBefore), orderToday: Math.round(orderToday), corrupt: Math.round(corrupt * 100) / 100, watchChainBroken,
    watch: Math.round(watch * 100) / 100, faith: Math.round(faith * 100) / 100, opening, take, capture: Math.round(capture * 10) / 10,
    lawfulCaptured: Math.round(lawfulCaptured * 10) / 10, crimOnLawful: Math.round(crimOnLawful * 10) / 10, ceil,
    raw: { dialCrime: pri.criminal, capture, watch, faith, orderBefore, mil: flags.militaryEffective, crime: flags.criminalEffective, floorWord, crimAt: crimF ? factions.indexOf(crimF) : -1,
      factions: factions.map((f) => ({ faction: f.faction, category: f.category, isGoverning: f.isGoverning === true, hidden: f.hidden === true, power: Number(f.power) || 0 })) },
  };
}

/** THE ROAD, THE BRAKES AND WHAT REMAINS for one measured town at one setting of the dial (the fixed order: order before
 * crime, crime, order after crime, the safety ratio, the rungs). */
function afterOf(r, dial, second = null) {
  const { dialCrime, capture, watch, faith, orderBefore, mil: mil0, crime: crime0, floorWord, crimAt, factions } = r.raw;
  const placeOf = (list, f) => (f ? 1 + list.filter((g) => g !== f && g.power > f.power).length : null);
  const bought = r.ceil * (1 - Math.exp(-dial * capture / r.ceil)); // par or less at the first point, each further point less
  const points = bought * watch * faith; // on the hundred the listed powers share
  let crime = clamp(points * PROTO.scale, PROTO.floor, 100); // the same figure as the old readers hold it
  if (second) { // R1: the curve that nears 100 and never reaches it; R2: the dial's force where no criminal house works
    crime = Math.max(PROTO.floor, 100 * (1 - Math.exp(-points / second.K)));
    if (second.floorEverywhere || r.crimHouses - r.stopped <= 0) crime = Math.max(crime, second.S * dialCrime * watch * faith);
  }
  const order = Math.round(clamp(orderBefore * (1 - W.crime.int * crime / 100)));
  const ratio = (mil0 * degrade(crime) / degrade(crime0)) / Math.max(8, crime);
  let place = null; let power = null; let next = factions;
  if (crimAt >= 0) {
    power = Math.round(points);
    const shown = factions.filter((f) => !f.hidden);
    const total = shown.reduce((a, f) => a + f.power, 0);
    const old = factions[crimAt].power;
    const k = total - old > 0 ? (total - power) / (total - old) : 1;
    next = factions.map((f, i) => (i === crimAt ? { ...f, power } : f.hidden ? f : { ...f, power: f.power * k }));
    if (!factions[crimAt].hidden) place = placeOf(next.filter((f) => !f.hidden), next[crimAt]);
  }
  const rung = computeCriminalCaptureState(next, ratio, {});
  return { dial, pts: points, points: Math.round(points * 10) / 10, crime: Math.round(crime * 10) / 10, order, ratio, word: wordOf(Math.max(ratio, floorWord)), rung, power, place };
}

const THREE = [
  ['town', 'pl-occupied-town-13', { selectedStressesRandom: false, selectedStresses: ['occupied'] }],
  ['city', 'pl-politically_fractured-city-0', { selectedStressesRandom: false, selectedStresses: ['politically_fractured'] }],
  ['city', 'c24-city-0', { stressTypes: ['under_siege'] }],
];

const HEAD = [
  '## THE HEADLINE', '',
  '- THE RECOMMENDED DIAL IS 1 (a point of money buys a point at the first point, and less after): the criminal power stands first in no town of the corpus at any of the three settings (4 today), and at 1 its middle strength is 5 points of the hundred where today it is 7.',
  '- It cannot be set higher (money buys at par or less), so the dial alone does not decide who stands first: the money sum does.',
  '- THE MONEY SUM IS SMALL. Read as the design gives it, the capture is the take plus the lawful houses\' part; the take is never above the opening, and the opening\'s middle is 5 (most 30). No lawful house that earns a line backs the criminal power in any made town, so the lawful part is nought until a maker moves a slider.',
  '- CRIME FALLS AND ORDER RISES NEARLY EVERYWHERE: with no criminal house (1,074 towns) crime falls to its floor and the order score rises by 2 / 11 / 15; the safety word under the crisis words moves in about half the corpus. This is the largest move of the design and the owner should see it.',
  '- THE BESIEGED CITY (c24-city-0): the criminal line reads 47 today; after, 28 (its smuggling network stopped by the siege; the shadow figure 33 to 28).',
  '- No rule of the design is broken in any town: the take is never above the opening, no figure falls below nought, money never buys above par.',
  '',
  '## HOW THE PROTOTYPE READS THE DESIGN (each line the owner\'s to strike)', '',
  '1. A criminal house: the roster rule crime\'s strength reads today (a thieves\' or assassins\' guild, a black market, smuggling, a street gang, front businesses, a gambling den, an underground city, rival gangs). The criminal power: the listed power of the criminal kind that does not hold the seat.',
  '2. The opening: today\'s shadow figure, read from the crime reading BEFORE any crisis multiplier, plus the shadow figure\'s own lifts (one table).',
  '3. The take: the opening as the line\'s full strength, times the pool of the working criminal houses (their sizes against the town, how far each works, the income lines\' own curve), never above the opening. A smuggling house earns nothing under a siege or a closed road; a criminal house whose chain is impaired earns nothing. The line prints at today\'s gate (an opening above 10).',
  '4. The capture: the take, plus a criminal house\'s part of a lawful line whole, plus each lawful working house\'s part of its line by the share of its backing that goes to the criminal power. A line no working house makes is money nearby and is not counted.',
  '5. The road: points = ceiling x (1 - e^(-dial x capture / ceiling)); the ceiling is 20 plus 5 for each rung of prosperity (wealth raises the ceiling only).',
  '6. The brakes, multiplied in this order: the watch leaves max(0.12, 1 - order / 170) of crime, read on the order score before crime, the order score first cut by the share of the guard\'s weight that backs the criminal power; a broken chain of the watch halves the watch\'s cut; the faith leaves between 0.72 and 1. The floor of 2 stays.',
  '7. Crime as defence and the safety word hold it (0 to 100) is the points times 11. What remains of crime cuts order by a share: order x (1 - 0.4 x crime / 100), where today 0.4 x crime points are taken.',
  '8. The rungs: today\'s own rule, read on the new points (the other listed powers sharing the rest of the hundred) and the new safety ratio.',
  '',
];

const [, , mode, rowsPath, a3, a4] = process.argv;
if (mode === 'run') {
  if (!rowsPath || !resolve(rowsPath).startsWith('/') || resolve(rowsPath).startsWith(process.cwd())) throw new Error('rows file must stand outside the repository');
  const natural = Number(a3 || 100); const pairs = Number(a4 || 14);
  const jobs = [];
  for (const tier of TIERS) for (let n = 0; n < natural; n += 1) jobs.push({ kind: 'natural', tier, seed: `c24-${tier}-${n}`, extra: {} });
  for (const crisis of Object.keys(STRESS_TYPE_MAP)) {
    const min = STRESS_TYPE_MAP[crisis].requiresTier;
    for (const tier of TIERS) {
      if (min && TIERS.indexOf(tier) < TIERS.indexOf(min)) continue;
      for (let n = 0; n < pairs; n += 1) jobs.push({ kind: 'crisis', tier, seed: `pl-${crisis}-${tier}-${n}`, extra: { selectedStressesRandom: false, selectedStresses: [crisis] } });
    }
  }
  THREE.forEach(([tier, seed, extra]) => jobs.push({ kind: 'three', tier, seed, extra }));
  const out = []; const t0 = Date.now(); let failed = 0;
  for (const j of jobs) {
    try {
      const s = generateSettlementPipeline({ settType: j.tier, ...j.extra }, null, { seed: j.seed, customContent: {} });
      out.push({ seed: j.seed, kind: j.kind, ...measureTown(s) });
    } catch (e) { failed += 1; out.push({ seed: j.seed, kind: j.kind, error: String(e?.message || e).slice(0, 200) }); }
    if (out.length % 200 === 0) console.log(`${out.length} of ${jobs.length}, ${Math.round((Date.now() - t0) / 1000)} s`);
  }
  writeFileSync(rowsPath, JSON.stringify(out));
  console.log(`DONE ${out.length} towns, ${failed} failed, ${Math.round((Date.now() - t0) / 1000)} s`);
} else if (mode === 'report') {
  const all = JSON.parse(readFileSync(rowsPath, 'utf8'));
  for (const r of all) if (!r.error) r.after = DIALS.map((d) => afterOf(r, d));
  const errs = all.filter((r) => r.error);
  const three = all.filter((r) => r.kind === 'three');
  const rows = all.filter((r) => !r.error && r.kind !== 'three');
  const L = [];
  const table = (head, body) => { L.push(`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`); for (const r of body) L.push(`| ${r.join(' | ')} |`); L.push(''); };
  const q = (a) => { if (!a.length) return '-'; const s = [...a].sort((x, y) => x - y); const f = (v) => Math.round(v * 10) / 10; return `${f(s[0])} / ${f(s[Math.floor(s.length / 2)])} / ${f(s[s.length - 1])}`; };
  const moved = (pairs) => { const d = pairs.filter(([x, y]) => x !== y); return `${d.length} of ${pairs.length}; by ${q(d.map(([x, y]) => Math.abs(y - x)))}`; };
  const movedWord = (pairs) => `${pairs.filter(([x, y]) => x !== y).length} of ${pairs.length}`;
  const A = (r, i) => r.after[i];
  L.push('# THE MEASURE OF THE CRIMINAL DESIGN (CRIME 1, unit 1)', '');
  L.push(`Corpus: the powers' lanes' seeds. ${rows.filter((r) => r.kind === 'natural').length} towns by c24-<size>-<n> (the size alone in the settings) and ${rows.filter((r) => r.kind === 'crisis').length} by pl-<crisis>-<size>-<n> (that crisis chosen); ${rows.length} in all (${TIERS.map((t) => `${t} ${rows.filter((r) => r.tier === t).length}`).join(', ')}). ${errs.length} failed to make.`, '');
  L.push('Nothing of src/ is changed. The figures after are a prototype in measure.mjs (PROTO); every number of it is the owner\'s to strike. "By" reads least / middle / most over the towns that move.', '');
  L.push(...HEAD);
  L.push('## 1. How many towns move, and by how much', '');
  table(['Figure', ...DIALS.map((d) => `dial ${d}`)], [
    ['crime strength (0 to 100)', ...DIALS.map((_, i) => moved(rows.map((r) => [Math.round(r.today.crime), Math.round(A(r, i).crime)])))],
    ['order score', ...DIALS.map((_, i) => moved(rows.map((r) => [r.today.order, A(r, i).order])))],
    ['safety word (the ladder under the crisis words)', ...DIALS.map((_, i) => movedWord(rows.map((r) => [r.today.word, A(r, i).word])))],
    ['rung of capture', ...DIALS.map((_, i) => movedWord(rows.map((r) => [r.today.rung, A(r, i).rung])))],
    ['shadow figure (the opening)', ...DIALS.map(() => moved(rows.map((r) => [r.today.shadow, r.opening])))],
    ['criminal income line (the take; none read as 0)', ...DIALS.map(() => moved(rows.map((r) => [r.today.line || 0, r.take])))],
    ['criminal power, points of the hundred (towns that list one)', ...DIALS.map((_, i) => moved(rows.filter((r) => r.hasCrimPower).map((r) => [r.today.power, A(r, i).power])))],
    ['criminal power, place among the powers', ...DIALS.map((_, i) => moved(rows.filter((r) => r.today.place != null).map((r) => [r.today.place, A(r, i).place])))],
  ]);
  L.push('Direction of the order score (after less today), least / middle / most over all towns:', '');
  table(['dial', 'order after less order today', 'crime after less crime today'], DIALS.map((d, i) => [d, q(rows.map((r) => A(r, i).order - r.today.order)), q(rows.map((r) => A(r, i).crime - r.today.crime))]));
  L.push('## 2. Where a rule of the design would be broken', '');
  table(['Rule', ...DIALS.map((d) => `dial ${d}`)], [
    ['the take above the opening', ...DIALS.map(() => String(rows.filter((r) => r.take > r.opening).length))],
    ['a figure below nought', ...DIALS.map((_, i) => String(rows.filter((r) => [r.opening, r.take, r.capture, A(r, i).crime, A(r, i).order, A(r, i).points].some((v) => v < 0)).length))],
    ['the criminal power first (today ' + rows.filter((r) => r.today.place === 1).length + ')', ...DIALS.map((_, i) => String(rows.filter((r) => A(r, i).place === 1).length))],
    ['the criminal power second', ...DIALS.map((_, i) => String(rows.filter((r) => A(r, i).place === 2).length))],
    ['money bought above par (points above the capture)', ...DIALS.map((_, i) => String(rows.filter((r) => A(r, i).points > r.capture + 0.05).length))],
  ]);
  const firsts = DIALS.map((_, i) => rows.filter((r) => A(r, i).place === 1).map((r) => r.seed));
  DIALS.forEach((d, i) => L.push(`First at dial ${d}: ${firsts[i].length ? firsts[i].slice(0, 12).join(', ') + (firsts[i].length > 12 ? ', ...' : '') : 'none'}.`));
  L.push('');
  L.push('## 3. Towns with no criminal house and no backing to the criminal power', '');
  const bare = rows.filter((r) => !r.crimHouses && !r.backing);
  table(['Of ' + bare.length + ' such towns', 'moves in'], [
    ['crime strength (today read from the dials at 0.55; after, the floor of ' + PROTO.floor + ')', moved(bare.map((r) => [Math.round(r.today.crime), Math.round(A(r, 1).crime)]))],
    ['order score', moved(bare.map((r) => [r.today.order, A(r, 1).order]))],
    ['safety word', movedWord(bare.map((r) => [r.today.word, A(r, 1).word]))],
    ['shadow figure', moved(bare.map((r) => [r.today.shadow, r.opening]))],
    ['criminal income line', moved(bare.map((r) => [r.today.line || 0, r.take]))],
    ['rung', movedWord(bare.map((r) => [r.today.rung, A(r, 1).rung]))],
  ]);
  L.push(`They do move: with no money commanded the criminal strength falls to its floor, so order rises by what crime took. Of them ${bare.filter((r) => r.today.line).length} print a criminal line today and none after (no house earns it).`, '');
  L.push('## 4. Today\'s two crisis tables, measured for double counting', '');
  const cr = rows.filter((r) => r.stresses.length);
  const both = cr.filter((r) => r.twice.both);
  table(['', 'towns'], [
    ['towns under a crisis', cr.length],
    ['the shadow figure lifted by its own table AND moved by the multiplier inside the crime reading', both.length],
    ['of those, points the multiplier adds on top of the lift (least / middle / most)', q(both.map((r) => r.twice.byMultiplier))],
    ['the lift itself in those towns', q(both.map((r) => r.twice.lift))],
    ['towns where the crime reading (its own multipliers) and defence\'s crime (its table\'s column) differ', rows.filter((r) => Math.round(r.today.crime) !== r.today.defCrime).length],
  ]);
  L.push('A third table stands beside the two: the multipliers inside the crime reading (priorityHelpers.js) repeat the column of defence\'s crisis table, save that the reading also lifts crime in wartime and defence\'s table does not. The prototype keeps ONE: the shadow figure\'s lifts; the crime reading takes no multiplier of a crisis.', '');
  L.push('## 5. The money and the brakes over the corpus', '');
  table(['', 'least / middle / most'], [
    ['the opening', q(rows.map((r) => r.opening))], ['the take, where a line prints', q(rows.filter((r) => r.take).map((r) => r.take))],
    ['the capture (points of the town\'s income)', q(rows.map((r) => r.capture))], ['of it from lawful houses\' backing', q(rows.filter((r) => r.lawfulCaptured).map((r) => r.lawfulCaptured))],
    ['order before crime', q(rows.map((r) => r.orderBefore))], ['what the watch leaves of crime', q(rows.map((r) => r.watch))], ['what the faith leaves', q(rows.map((r) => r.faith))],
    ['the guard\'s share that backs the criminal power, where any', q(rows.filter((r) => r.corrupt).map((r) => r.corrupt))],
  ]);
  { const c = rows.filter((r) => r.crimHouses); L.push(`Crime strength in the towns with a criminal house, least / middle / most: today ${q(c.map((r) => r.today.crime))}; after ${DIALS.map((d, i) => `${q(c.map((r) => A(r, i).crime))} at dial ${d}`).join('; ')}.`, ''); }
  L.push(`Towns with a criminal house: ${rows.filter((r) => r.crimHouses).length}; with a criminal house stopped: ${rows.filter((r) => r.stopped).length}; that list a criminal power: ${rows.filter((r) => r.hasCrimPower).length}; where a lawful house backs it: ${rows.filter((r) => r.backing).length}; with a broken chain of the watch: ${rows.filter((r) => r.watchChainBroken).length}.`, '');
  L.push('Rungs, today and after:', '');
  const RUNGS = ['none', 'adversarial', 'equilibrium', 'corrupted', 'capture'];
  table(['rung', 'today', ...DIALS.map((d) => `dial ${d}`)], RUNGS.map((g) => [g, rows.filter((r) => r.today.rung === g).length, ...DIALS.map((_, i) => rows.filter((r) => A(r, i).rung === g).length)]));
  L.push('## 6. Three towns, old beside new (new at the dial of 1)', '');
  const cell = (v) => (v == null ? 'none' : String(v));
  table(['', ...three.map((r) => `${r.name} (${r.tier}, ${r.seed})`)], [
    ['crisis', ...three.map((r) => r.stresses.join(', '))],
    ['criminal houses (stopped)', ...three.map((r) => `${r.crimHouses} (${r.stopped})`)],
    ['crime strength', ...three.map((r) => `${Math.round(r.today.crime)} -> ${Math.round(A(r, 2).crime)}`)],
    ['order score', ...three.map((r) => `${r.today.order} -> ${A(r, 2).order}`)],
    ['safety word on the page today', ...three.map((r) => r.today.label)],
    ['the ladder\'s word under it', ...three.map((r) => `${r.today.word} -> ${A(r, 2).word}`)],
    ['rung', ...three.map((r) => `${r.today.rung} -> ${A(r, 2).rung}`)],
    ['shadow figure (of trade unrecorded)', ...three.map((r) => `${r.today.shadow} -> ${r.opening}`)],
    ['criminal income line', ...three.map((r) => `${cell(r.today.line)} -> ${r.take || 'none'}`)],
    ['criminal power, points', ...three.map((r) => `${cell(r.today.power)} -> ${cell(A(r, 2).power)}`)],
    ['criminal power, place', ...three.map((r) => `${cell(r.today.place)} -> ${cell(A(r, 2).place)}`)],
    ['at the three dials: points / place', ...three.map((r) => r.after.map((a) => `${cell(a.power)} / ${cell(a.place)}`).join('; '))],
  ]);
  writeFileSync(resolve(process.cwd(), 'docs/chair/2026-12-21/twenty-fifth/crime/MEASURE.md'), L.join('\n') + '\n');
  console.log(L.join('\n'));
}

if (mode === 'second' && a3 !== 'third') {
  // THE SECOND MEASURE: appended under the first tables of MEASURE.md (which stay); the dial at 1.
  const all = JSON.parse(readFileSync(rowsPath, 'utf8')).filter((r) => !r.error);
  const three = all.filter((r) => r.kind === 'three');
  const rows = all.filter((r) => r.kind !== 'three');
  const f1 = (v) => Math.round(v * 10) / 10;
  const mid = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const q = (a) => { if (!a.length) return '-'; const s = [...a].sort((x, y) => x - y); return `${f1(s[0])} / ${f1(s[Math.floor(s.length / 2)])} / ${f1(s[s.length - 1])}`; };
  const withHouse = rows.filter((r) => r.crimHouses);
  const midToday = mid(withHouse.map((r) => r.today.crime));
  const midPts = mid(withHouse.map((r) => afterOf(r, 1).pts));
  const K = Math.round((-midPts / Math.log(1 - midToday / 100)) * 100) / 100;
  const bare = rows.filter((r) => !r.crimHouses && !r.backing);
  const L = ['## THE SECOND MEASURE (CRIME 2; the chair\'s rulings R1 and R2; the dial at 1)', ''];
  const table = (head, body) => { L.push(`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`); for (const r of body) L.push(`| ${r.join(' | ')} |`); L.push(''); };
  L.push(`R1, no hard top: the crime reading (0 to 100) is 100 x (1 - e^(-points / K)), where the first measure took the points times ${PROTO.scale}, cut at 100. K = ${K}: set so that the middle town with a criminal house (${withHouse.length} towns; middle ${f1(midPts)} points of the hundred) keeps today's middle reading of ${midToday}.`, '');
  L.push('R2, the maker\'s crime dial keeps its force: where no working criminal house stands, the reading is the greater of the curve and S x the dial x what the watch leaves x what the faith leaves, never below the floor of ' + PROTO.floor + '. Every town of the corpus is made with the dial at its resting 50.', '');
  const A = (S) => new Map(rows.concat(three).map((r) => [r, afterOf(r, 1, { K, S })]));
  const SS = PROTO.sSettings; const maps = SS.map(A);
  const cnt = (list, m, fn) => `${list.filter((r) => fn(r, m.get(r))).length} of ${list.length}`;
  L.push(`Over the ${bare.length} towns with no criminal house (today crime reads ${q(bare.map((r) => r.today.crime))}; the first measure laid all at ${PROTO.floor}):`, '');
  table(['', ...SS.map((S) => `S ${S}`)], [
    ['crime strength, least / middle / most', ...maps.map((m) => q(bare.map((r) => m.get(r).crime)))],
    ['order score moves in', ...maps.map((m) => cnt(bare, m, (r, a) => a.order !== r.today.order))],
    ['order after less order today, least / middle / most', ...maps.map((m) => q(bare.map((r) => m.get(r).order - r.today.order)))],
    ['safety word moves in', ...maps.map((m) => cnt(bare, m, (r, a) => a.word !== r.today.word))],
  ]);
  L.push(`Over all ${rows.length} towns:`, '');
  const top = (m) => { const r = rows.reduce((b, x) => (m.get(x).crime > m.get(b).crime ? x : b)); return `${f1(m.get(r).crime)} (${r.seed})`; };
  table(['', ...SS.map((S) => `S ${S}`)], [
    ['safety word moves in', ...maps.map((m) => cnt(rows, m, (r, a) => a.word !== r.today.word))],
    ['the most crime any town reads', ...maps.map(top)],
    ['towns that read 100', ...maps.map((m) => String(rows.filter((r) => m.get(r).crime >= 99.95).length))],
    ['crime with a criminal house, least / middle / most', ...maps.map((m) => q(withHouse.map((r) => m.get(r).crime)))],
    ['order after less order today, least / middle / most', ...maps.map((m) => q(rows.map((r) => m.get(r).order - r.today.order)))],
    ['rung of capture moves in', ...maps.map((m) => cnt(rows, m, (r, a) => a.rung !== r.today.rung))],
  ]);
  const m = maps[SS.indexOf(PROTO.sChair)]; const cell = (v) => (v == null ? 'none' : String(v));
  L.push(`The same three towns, old beside new, at S ${PROTO.sChair} (today -> the first measure -> the second):`, '');
  const tri = (r, fn) => `${fn(r.today)} -> ${fn(afterOf(r, 1))} -> ${fn(m.get(r))}`;
  table(['', ...three.map((r) => `${r.name} (${r.tier}, ${r.seed})`)], [
    ['crisis', ...three.map((r) => r.stresses.join(', '))],
    ['criminal houses (stopped)', ...three.map((r) => `${r.crimHouses} (${r.stopped})`)],
    ['crime strength', ...three.map((r) => tri(r, (a) => f1(a.crime)))],
    ['order score', ...three.map((r) => tri(r, (a) => a.order))],
    ['the ladder\'s safety word', ...three.map((r) => tri(r, (a) => a.word))],
    ['rung', ...three.map((r) => tri(r, (a) => a.rung))],
    ['criminal power, points', ...three.map((r) => tri(r, (a) => cell(a.power)))],
    ['criminal power, place', ...three.map((r) => tri(r, (a) => cell(a.place)))],
  ]);
  L.push('The shadow figure, the criminal income line, the criminal power\'s points and the rules of table 2 are as in the first measure: R1 and R2 change only the 0 to 100 reading and what is reckoned from it (order, the safety ratio, the rungs).', '');
  const path = resolve(process.cwd(), 'docs/chair/2026-12-21/twenty-fifth/crime/MEASURE.md');
  const old = readFileSync(path, 'utf8'); const at = old.indexOf('\n## THE SECOND MEASURE');
  writeFileSync(path, (at < 0 ? old.replace(/\n*$/, '\n') : old.slice(0, at)) + '\n' + L.join('\n') + '\n');
  console.log(L.join('\n'));
}

if (mode === 'second' && a3 === 'third') {
  // THE THIRD MEASURE (CRIME 3): the chair's rulings of 09:15 UTC; S at 55 hundredths ("as today") and the petty floor in
  // EVERY town. Appended under the second section (which stays); the dial at 1. Run: second <rows.json> third
  const all = JSON.parse(readFileSync(rowsPath, 'utf8')).filter((r) => !r.error);
  const three = all.filter((r) => r.kind === 'three');
  const rows = all.filter((r) => r.kind !== 'three');
  const f1 = (v) => Math.round(v * 10) / 10;
  const mid = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const q = (a) => { if (!a.length) return '-'; const s = [...a].sort((x, y) => x - y); return `${f1(s[0])} / ${f1(s[Math.floor(s.length / 2)])} / ${f1(s[s.length - 1])}`; };
  const withHouse = rows.filter((r) => r.crimHouses);
  const midToday = mid(withHouse.map((r) => r.today.crime));
  const midPts = mid(withHouse.map((r) => afterOf(r, 1).pts));
  const K = Math.round((-midPts / Math.log(1 - midToday / 100)) * 100) / 100;
  const SA = 0.55;
  const m = new Map(rows.concat(three).map((r) => [r, afterOf(r, 1, { K, S: SA, floorEverywhere: true })]));
  const L = ['## THE THIRD MEASURE (CRIME 3; S at 55 hundredths, "as today"; the petty floor in every town; the dial at 1)', ''];
  const table = (head, body) => { L.push(`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`); for (const r of body) L.push(`| ${r.join(' | ')} |`); L.push(''); };
  L.push(`The chair's rulings of 09:15 UTC: S stands at ${SA}; crime's strength is the greater of the curve (K = ${K}) and S x the dial x what the watch leaves x what the faith leaves, never below ${PROTO.floor}, in EVERY town (the second measure laid that floor only where no criminal house works).`, '');
  const cnt = (list, fn) => `${list.filter((r) => fn(r, m.get(r))).length} of ${list.length}`;
  const bare = rows.filter((r) => !r.crimHouses && !r.backing);
  table(['', `over the ${withHouse.length} towns with a criminal house`, `over the ${bare.length} with none`, `over all ${rows.length}`], [
    ['crime strength, least / middle / most', q(withHouse.map((r) => m.get(r).crime)), q(bare.map((r) => m.get(r).crime)), q(rows.map((r) => m.get(r).crime))],
    ['crime today, least / middle / most', q(withHouse.map((r) => r.today.crime)), q(bare.map((r) => r.today.crime)), q(rows.map((r) => r.today.crime))],
    ['towns raised by the floor above the curve', cnt(withHouse, (r, a) => a.crime > Math.max(PROTO.floor, 100 * (1 - Math.exp(-a.pts / K))) + 1e-9), cnt(bare, (r, a) => a.crime > Math.max(PROTO.floor, 100 * (1 - Math.exp(-a.pts / K))) + 1e-9), cnt(rows, (r, a) => a.crime > Math.max(PROTO.floor, 100 * (1 - Math.exp(-a.pts / K))) + 1e-9)],
    ['order after less order today, least / middle / most', q(withHouse.map((r) => m.get(r).order - r.today.order)), q(bare.map((r) => m.get(r).order - r.today.order)), q(rows.map((r) => m.get(r).order - r.today.order))],
    ['safety word moves in', cnt(withHouse, (r, a) => a.word !== r.today.word), cnt(bare, (r, a) => a.word !== r.today.word), cnt(rows, (r, a) => a.word !== r.today.word)],
    ['rung of capture moves in', cnt(withHouse, (r, a) => a.rung !== r.today.rung), cnt(bare, (r, a) => a.rung !== r.today.rung), cnt(rows, (r, a) => a.rung !== r.today.rung)],
    ['towns that read 100', '-', '-', String(rows.filter((r) => m.get(r).crime >= 99.95).length)],
  ]);
  const cell = (v) => (v == null ? 'none' : String(v));
  L.push('The three towns, today -> new (the criminal line is the take of the first measure; the floor and S do not move it):', '');
  table(['', ...three.map((r) => `${r.name} (${r.tier}, ${r.seed})`)], [
    ['crisis', ...three.map((r) => r.stresses.join(', '))],
    ['criminal houses (stopped)', ...three.map((r) => `${r.crimHouses} (${r.stopped})`)],
    ['crime strength', ...three.map((r) => `${f1(r.today.crime)} -> ${f1(m.get(r).crime)}`)],
    ['order score', ...three.map((r) => `${r.today.order} -> ${m.get(r).order}`)],
    ['criminal income line', ...three.map((r) => `${cell(r.today.line)} -> ${r.take || 'none'}`)],
    ['criminal power, place', ...three.map((r) => `${cell(r.today.place)} -> ${cell(m.get(r).place)}`)],
    ['criminal power, points', ...three.map((r) => `${cell(r.today.power)} -> ${cell(m.get(r).power)}`)],
    ['rung', ...three.map((r) => `${r.today.rung} -> ${m.get(r).rung}`)],
  ]);
  const path = resolve(process.cwd(), 'docs/chair/2026-12-21/twenty-fifth/crime/MEASURE.md');
  const old = readFileSync(path, 'utf8'); const at = old.indexOf('\n## THE THIRD MEASURE');
  writeFileSync(path, (at < 0 ? old.replace(/\n*$/, '\n') : old.slice(0, at)) + '\n' + L.join('\n') + '\n');
  console.log(L.join('\n'));
}
