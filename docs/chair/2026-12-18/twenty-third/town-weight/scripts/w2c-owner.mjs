// TOWN WEIGHT 1, (W2c): the chair's ruling of 21:05 UTC, points 8 and 10. Writes, into <outDir>:
//   own-size.md  the twelve towns as forged with nothing added, in each of the four states (siege, plague, occupied,
//                cut off): powers and incomes today and by the rule; the measure of what the simulator already does to
//                the powers that trade-dependent houses back; the proposed power rule beside today.
//   OWNER.md     the owner's page (under 80 lines, plain words, no file names, faults first).
// Run from the repository root:
//   node docs/chair/2026-12-18/twenty-third/town-weight/scripts/w2c-owner.mjs <outDir> <dry-run.json>
// It changes no file of the product. <dry-run.json> is the output of w2c-dry-run.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

const imp = (p) => import(resolve(process.cwd(), p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { institutionalCatalog, INSTITUTION_TIERS, catalogIdForName } = await imp('src/data/institutionalCatalog.js');
const { institutionLadderEvicts } = await imp('src/data/institutionLadders.js');
const { backingRowFor } = await imp('src/data/institutionBacking.js');
const { factionArchetype } = await imp('src/domain/factionArchetypes.js');
const { weighTown } = await imp('src/domain/townEdit/townWeight.js');
const { isDefenceOrOrder } = await imp('src/domain/townEdit/weightWorking.js');

const OUT = resolve(process.argv[2] || 'tables');
const DRY = JSON.parse(readFileSync(resolve(process.argv[3] || 'dry-run.json'), 'utf8'));
const TIERS = INSTITUTION_TIERS;
const gen = (config, seed) => generateSettlementPipeline(config, null, { seed, customContent: {} });
const PLACES = { a: ['plains', 'road'], b: ['coastal', 'port'] };
const cfgOf = (tier, key) => ({ settType: tier, terrainOverride: PLACES[key][0], tradeRouteAccess: PLACES[key][1], culture: 'germanic', monsterThreat: 'frontier', selectedStressesRandom: false, selectedStresses: [] });
const seedOf = (tier, key) => `town-weight-w2-${tier}-${key}`;
const STATES = { siege: 'under_siege', plague: 'plague_onset', occupied: 'occupied' };
const withCrisis = (c, crisis) => ({ ...c, selectedStresses: [crisis] });
const cutOff = (rec) => ({ ...rec, config: { ...rec.config, tradeRouteAccess: 'isolated' } });
const powersRec = (rec) => (rec.powerStructure?.factions || []).map((f) => ({ faction: f.faction, power: f.power }));
const incomesRec = (rec) => (rec.economicState?.incomeSources || []).map((l) => ({ source: l.source, percentage: l.percentage }));
const govOf = (rec) => (rec.powerStructure?.factions || []).find((f) => f.isGoverning)?.faction ?? null;

function table(cols, rowsByCol, key, val) {
  const names = [];
  for (const rows of rowsByCol) for (const r of rows) if (!names.includes(r[key])) names.push(r[key]);
  const at = (rows, n) => { const r = rows.find((x) => x[key] === n); return r ? String(r[val]) : ''; };
  return `| ${cols.join(' | ')} |\n|${cols.map(() => '---').join('|')}|\n${names.map((n) => `| ${n} | ${rowsByCol.map((rows) => at(rows, n)).join(' | ')} |`).join('\n')}\n`;
}
// The leading power of a kind, as the rule reads it (townWeight.js :: leadOf).
function leadOf(factions, kind) {
  if (kind === 'government') { const g = factions.find((f) => f?.isGoverning); if (g) return String(g.faction); }
  let best = null;
  for (const f of factions) if (factionArchetype(f) === kind && (!best || f.power > best.power)) best = f;
  return best ? String(best.faction) : null;
}
// Each house's slice of a power: its political weight times its share, over the town's whole backing.
function backingSlices(rec) {
  const factions = rec.powerStructure?.factions || [];
  const slices = [];
  for (const inst of rec.institutions || []) {
    const row = backingRowFor(inst.name); if (!row) continue;
    for (const [kind, share] of Object.entries(row.shares || {})) {
      const to = leadOf(factions, kind) ?? (row.fallback ? leadOf(factions, row.fallback) : null);
      if (to) slices.push({ house: inst.name, power: to, w: (Number(row.weight) || 0) * Number(share) });
    }
  }
  const total = slices.reduce((s, x) => s + x.w, 0);
  return slices.map((x) => ({ ...x, part: total > 0 ? (100 * x.w) / total : 0 }));
}
// THE PROPOSED POWER RULE: a house that does not work backs no power, one that half works backs by half: each power
// gives up (1 - working) of every slice its houses give it; then the shares are worked out again to 100.
function proposedPowers(rec, ruled) {
  const working = new Map(ruled.institutions.map((i) => [i.name, i.working]));
  const raw = new Map(powersRec(rec).map((p) => [p.faction, p.power]));
  for (const s of backingSlices(rec)) raw.set(s.power, Math.max(0, raw.get(s.power) - (1 - (working.get(s.house) ?? 1)) * s.part));
  const total = [...raw.values()].reduce((a, b) => a + b, 0);
  const rows = [...raw.entries()].map(([faction, v]) => { const e = total > 0 ? (100 * v) / total : 0; return { faction, exact: e, power: Math.floor(e) }; });
  let left = 100 - rows.reduce((a, r) => a + r.power, 0);
  [...rows].sort((a, b) => (b.exact - b.power) - (a.exact - a.power) || b.exact - a.exact).forEach((r) => { if (left > 0) { r.power += 1; left -= 1; } });
  return rows.sort((a, b) => b.power - a.power).map(({ faction, power }) => ({ faction, power }));
}

// ── own-size.md ──
const measure = { siege: [0, 0, 0], plague: [0, 0, 0], occupied: [0, 0, 0], 'cut off': [0, 0, 0] };
const asForged = [];
for (const tier of TIERS) for (const key of Object.keys(PLACES)) {
  const cfg = cfgOf(tier, key); const seed = seedOf(tier, key);
  const base = gen(cfg, seed);
  const states = {};
  for (const [label, crisis] of Object.entries(STATES)) states[label] = gen(withCrisis(cfg, crisis), seed);
  states['cut off'] = cutOff(base);
  const simulatorIsolated = gen({ ...cfg, tradeRouteAccess: 'isolated' }, seed);
  const entry = { name: `${base.name} (${tier}-${key})`, tier, base, states: {} };
  for (const [label, rec] of Object.entries(states)) {
    const ruled = weighTown(rec);
    // the measure: for each trade-dependent house not working in full, the powers it backs, today against as forged
    const compare = label === 'cut off' ? simulatorIsolated : rec;
    const basePow = new Map(powersRec(base).map((p) => [p.faction, p.power]));
    const nowPow = new Map(powersRec(compare).map((p) => [p.faction, p.power]));
    for (const s of backingSlices(rec)) {
      const w = ruled.institutions.find((i) => i.name === s.house)?.working ?? 1;
      if (w >= 1 || !basePow.has(s.power) || !nowPow.has(s.power)) continue;
      const d = nowPow.get(s.power) - basePow.get(s.power);
      measure[label][d < 0 ? 0 : d === 0 ? 1 : 2] += 1;
    }
    entry.states[label] = { rec, ruled };
  }
  asForged.push(entry);
}
// Point 8: where the simulator already lowers the powers trade-dependent houses back (more pairs lowered than left or
// raised), the rule adds nothing to power; elsewhere the proposed power rule stands beside today.
const ADDS = Object.fromEntries(Object.entries(measure).map(([label, [lo, eq, hi]]) => [label, lo <= eq + hi]));
// The power rule for the road closed is now in the function (the chair's ruling of 21:36 UTC, C): "By the rule" carries it.
void proposedPowers;
let own = '# The towns as forged today, with nothing added, in each of four states\n\n';
own += 'The rule of weight with the defaults as ruled at 21:05 UTC. A house that depends on trade (it needs a good the town does not supply itself, or it lives on people passing through) works not at all under siege and by half with the road closed, under plague and occupied; every other house works in full. INCOME: each line a kind of house makes follows how far its best-working house works. POWER: the rule as ruled moves no power here (no house of a forged town is too big for it); ON THE ROAD CLOSED (the chair\'s ruling of 21:36 UTC, C), a house that does not work backs no power, one that half works backs by half: each power gives up that part of the slice its houses give it, a slice being the house\'s political weight times its share over the town\'s whole backing. A house of defence or order and a granary work in full in every state (A).\n\n';
own += '## The measure: what the simulator already does to the powers that trade-dependent houses back\n\nFor every pair of a trade-dependent house that is not working in full and a power it backs, the power\'s share in that state against the town as forged, over the twelve towns. CUT OFF is read from the simulator\'s own isolated town, which it forges again with another roster, so its figures are a different town\'s.\n\n| State | Pairs | The simulator lowers the power | Leaves it | Raises it |\n|---|---|---|---|---|\n';
for (const [label, [lo, eq, hi]] of Object.entries(measure)) own += `| ${label} | ${lo + eq + hi} | ${lo} | ${eq} | ${hi} |\n`;
own += `\nSO: the rule adds nothing to power under ${Object.keys(ADDS).filter((l) => !ADDS[l]).join(', ')}, where the simulator already lowers those powers. On the road closed the function itself now lowers them (the chair\'s ruling of 21:36 UTC, C: a house that does not work backs no power, one that half works backs by half), and the column "By the rule" carries it.\n\n`;
for (const e of asForged) {
  own += `## ${e.name}\n\n`;
  for (const [label, st] of Object.entries(e.states)) {
    own += `### ${label}\n\nPOWERS\n\n`;
    own += table(['Power', 'As forged', 'Today', 'By the rule'], [powersRec(e.base), powersRec(st.rec), st.ruled.powers], 'faction', 'power');
    own += '\nINCOMES\n\n';
    own += table(['Line', 'As forged', 'Today', 'By the rule'], [incomesRec(e.base), incomesRec(st.rec), st.ruled.incomes], 'source', 'percentage');
    own += '\n';
  }
}
writeFileSync(join(OUT, 'own-size.md'), own);

// ── OWNER.md ──
const SPAN = new Map();
for (const [ti, t] of TIERS.entries()) for (const [shelf, rows] of Object.entries(institutionalCatalog[t] || {})) for (const n of Object.keys(rows)) {
  const s = SPAN.get(n); if (!s) SPAN.set(n, { floor: ti, shelf }); else s.floor = Math.min(s.floor, ti);
}
const force = (c, names) => ({ ...c, _institutionToggles: Object.fromEntries(names.map((n) => [`${TIERS[SPAN.get(n).floor]}::${SPAN.get(n).shelf}::${n}`, { require: true }])) });
function pick(floor, n) {
  const list = [...SPAN.entries()].filter(([name, s]) => s.floor === floor && !['slave_market', 'slave_market_district'].includes(catalogIdForName(name))).map(([name, s]) => ({ name, shelf: s.shelf })).sort((a, b) => (a.shelf + a.name < b.shelf + b.name ? -1 : 1));
  const chosen = [];
  for (const c of [...Array.from({ length: Math.min(n, list.length) }, (_, i) => list[Math.floor((i * list.length) / n)]), ...list]) {
    if (chosen.length >= n) break;
    if (chosen.some((x) => x.name === c.name || institutionLadderEvicts(x.name, c.name) || institutionLadderEvicts(c.name, x.name))) continue;
    chosen.push(c);
  }
  return chosen.map((c) => c.name);
}
const share = (powers, name) => powers.find((p) => p.faction === name)?.power ?? 0;
const top = (rows, k, v) => (rows[0] ? `${rows[0][k]} ${rows[0][v]}` : '');
const L = [];
L.push('# What a house too big for its town does: the tables, in short');
L.push('');
L.push('Nothing here is in the simulator yet: trial figures on towns it forged today.');
L.push('## Faults first');
const town = asForged.find((e) => e.tier === 'town');
const tn = town.name.split(' (')[0];
const cut = town.states['cut off'];
const fall = powersRec(cut.rec).map((p) => ({ f: p.faction, a: p.power, b: share(cut.ruled.powers, p.faction) })).sort((x, y) => (y.a - y.b) - (x.a - x.b))[0];
L.push('1. RULED (A): walls, the watch, garrisons, militias, prisons and their kin, and granaries, work in full in every state; a mill counts as self-supplied where the town grows its own grain, as a market does. The houses of defence and order are listed at the end.');
L.push('2. STANDS, FOR STRIKING (B): a market counts as self-supplied wherever the town grows grain, so a farming village\'s market keeps working under siege.');
L.push(`3. RULED (C): on a closed road a house that does not work backs no power, one that half works by half. In ${tn} cut off, ${fall.f} falls from ${fall.a} to ${fall.b}.`);
L.push(`4. Under siege the trade-fed lines go and the rest grow: in ${tn} the largest income under siege by the rule is ${top(town.states.siege.ruled.incomes, 'source', 'percentage')}.`);
L.push('5. Occupied, the simulator itself cuts the governing power to six tenths, the military to three tenths and every other power to about eight tenths, and seats an Occupation Authority and a Resistance Network; so the rule adds nothing to power there.');
L.push(`6. If this went into the simulator, ${DRY.moved} of the ${DRY.rows} stored test towns would change (part iv).`);
L.push('');
L.push('## i. The owner\'s example: a gambling district');
for (const tier of ['village', 'hamlet', 'thorp']) {
  const cfg = cfgOf(tier, 'a'); const seed = seedOf(tier, 'a');
  const base = gen(cfg, seed); const today = gen(force(cfg, ['Gambling district']), seed);
  const without = { prosperityWithout: base.economicState?.prosperity };
  const gov = govOf(today) || govOf(base);
  const rows = [['Without it', powersRec(base), incomesRec(base)], ['Today', powersRec(today), incomesRec(today)]];
  const ruled = weighTown(today, {}, without); rows.push(['By the rule', ruled.powers, ruled.incomes]);
  const closed = weighTown(cutOff(today), {}, without); rows.push(['Road closed', closed.powers, closed.incomes]);
  for (const [label, crisis] of Object.entries(STATES)) { const r = weighTown(gen(withCrisis(force(cfg, ['Gambling district']), crisis), seed), {}, without); rows.push([label[0].toUpperCase() + label.slice(1), r.powers, r.incomes]); }
  L.push(`${base.name}, a ${tier} of ${base.population}. Governs: ${gov}.`);
  L.push('');
  L.push('| | Government | The district | Largest income |');
  L.push('|---|---|---|---|');
  for (const [label, pw, inc] of rows) L.push(`| ${label} | ${share(pw, gov)} | ${share(pw, 'Gambling district')} | ${top(inc, 'source', 'percentage')} |`);
  L.push('');
}
L.push('## ii. Each size: one, two and five houses too big, by the rule');
L.push('| Town | Houses too big | Governs | Largest power | Largest income |');
L.push('|---|---|---|---|---|');
for (const tier of TIERS.slice(0, 5)) {
  const ti = TIERS.indexOf(tier); const k = Math.min(3, TIERS.length - 1 - ti);
  const cfg = cfgOf(tier, 'a'); const seed = seedOf(tier, 'a'); const base = gen(cfg, seed);
  for (const n of [1, 2, 5]) {
    const names = pick(ti + k, n);
    const today = gen(force(cfg, names), seed);
    const r = weighTown(today, {}, { prosperityWithout: base.economicState?.prosperity });
    const gov = govOf(today);
    L.push(`| ${tier} | ${k} size${k > 1 ? 's' : ''} up: ${names.join('; ')} | ${gov} ${share(r.powers, gov)} | ${top(r.powers, 'faction', 'power')} | ${top(r.incomes, 'source', 'percentage')} |`);
  }
}
L.push('');
L.push('In the thorp the elders stay largest with one or two houses: by political weight a house of little sway weighs a third (hired blades 50 against the elders\' 100), and by public works to the seat a house that backs only the government (a customs house) feeds the elders themselves. With five, one forced house is a town council, which the simulator seats as the thorp\'s government.');
L.push('');
L.push(`## iii. A town as forged, nothing added: ${town.name.split(' (')[0]}`);
L.push('| State | Governs, today / rule | Largest income, today / rule |');
L.push('|---|---|---|');
for (const [label, st] of Object.entries(town.states)) {
  const gov = govOf(st.rec);
  L.push(`| ${label} | ${share(powersRec(st.rec), gov)} / ${share(st.ruled.powers, gov)} | ${top(incomesRec(st.rec), 'source', 'percentage')} / ${top(st.ruled.incomes, 'source', 'percentage')} |`);
}
L.push('');
L.push('## iv. If it went into the simulator');
L.push('It would be one step after the powers and the economy are settled, reading the forged town and setting its power shares, its income lines and its prosperity again, as this trial does. Nothing else of a town is touched by the rule itself.');
L.push(`Of the ${DRY.rows} stored test towns, ${DRY.moved} would change: powers in ${DRY.powers}, incomes in ${DRY.incomes}, prosperity in ${DRY.prosperity}. Re-recording them is the owner's to sign.`);
L.push('');
L.push('## The houses of defence and order (ruling A), from the catalogue\'s own class');
for (const n of [...SPAN.keys()].filter((n) => isDefenceOrOrder(n)).sort()) L.push(`- ${n}`);
writeFileSync(join(OUT, 'OWNER.md'), `${L.join('\n')}\n`);
console.log('OWNER.md lines', L.length);
