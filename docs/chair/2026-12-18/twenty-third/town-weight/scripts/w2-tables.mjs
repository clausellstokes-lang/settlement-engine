// TOWN WEIGHT 1, (W2): the rule of weight tried on forged towns, written as tables for the owner.
// Run from the repository root: node docs/chair/2026-12-18/twenty-third/town-weight/scripts/w2-tables.mjs <outDir>
// It changes no file of the product. Two towns of each size are forged with fixed seeds and no crisis; into each the
// forge's own toggle (`_institutionToggles[...] = {require:true}`) forces one, two and five institutions that stand
// one, two and three sizes above it (where the catalogue has such sizes), and two that stand below it. For each:
// the town without them; with them as the simulator forges it today; with them by the rule
// (`src/domain/townEdit/townWeight.js :: weighTown`); by the rule with the road closed (the same record, its route
// read as `isolated`); by the rule under siege (the town forged again with the siege, then the rule).
// It also writes `alternatives.md` (the same scenarios under other settings) and `own-size.md` (a proposed rule
// for an institution of the town's own size that is not working).
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

const ROOT = process.cwd();
const imp = (p) => import(resolve(ROOT, p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { institutionalCatalog, INSTITUTION_TIERS, catalogIdForName } = await imp('src/data/institutionalCatalog.js');
const { institutionLadderEvicts } = await imp('src/data/institutionLadders.js');
const { weighTown, WEIGHT_SETTINGS } = await imp('src/domain/townEdit/townWeight.js');
const { conditionsOf, workingOf } = await imp('src/domain/townEdit/weightWorking.js');

const OUT = resolve(process.argv[2] || 'tables');
mkdirSync(OUT, { recursive: true });
const TIERS = INSTITUTION_TIERS;
const SIZE_WORD = { thorp: 'thorp', hamlet: 'hamlet', village: 'village', town: 'town', city: 'city', metropolis: 'metropolis' };
const gen = (config, seed) => generateSettlementPipeline(config, null, { seed, customContent: {} });

const SPAN = new Map();
for (const [ti, t] of TIERS.entries()) {
  for (const [shelf, rows] of Object.entries(institutionalCatalog[t] || {})) {
    for (const name of Object.keys(rows)) {
      const s = SPAN.get(name);
      if (!s) SPAN.set(name, { floor: ti, ceil: ti, shelf }); else s.ceil = Math.max(s.ceil, ti);
    }
  }
}
// n names, spread over the shelves, none in a ladder with another, never the rows `slave_market` or
// `slave_market_district` (by catalogue id; the chair, 19:39 UTC: they follow the general rule, and are left out of the
// forced picks only).
function pick(pred, n) {
  const list = [...SPAN.entries()].filter(([name, s]) => pred(s) && !['slave_market', 'slave_market_district'].includes(catalogIdForName(name)))
    .map(([name, s]) => ({ name, ...s })).sort((a, b) => (a.shelf + a.name < b.shelf + b.name ? -1 : 1));
  const chosen = [];
  const spread = Array.from({ length: Math.min(n, list.length) }, (_, i) => list[Math.floor((i * list.length) / n)]);
  for (const c of [...spread, ...list]) {
    if (chosen.length >= n) break;
    if (chosen.some((x) => x.name === c.name || institutionLadderEvicts(x.name, c.name) || institutionLadderEvicts(c.name, x.name))) continue;
    chosen.push(c);
  }
  return chosen.map((c) => c.name);
}
const force = (config, names) => ({
  ...config,
  _institutionToggles: Object.fromEntries(names.map((n) => [`${TIERS[SPAN.get(n).floor]}::${SPAN.get(n).shelf}::${n}`, { require: true }])),
});

const TOWNS = [];
const PLACES = { a: ['plains', 'road'], b: ['coastal', 'port'] };
for (const tier of TIERS) for (const [key, [terrainOverride, tradeRouteAccess]] of Object.entries(PLACES)) {
  TOWNS.push({ id: `${tier}-${key}`, tier, seed: `town-weight-w2-${tier}-${key}`,
    config: { settType: tier, terrainOverride, tradeRouteAccess, culture: 'germanic', monsterThreat: 'frontier', selectedStressesRandom: false, selectedStresses: [] } });
}

const SIEGE = (c) => ({ ...c, selectedStresses: ['under_siege'] });
const cutOff = (rec) => ({ ...rec, config: { ...rec.config, tradeRouteAccess: 'isolated' } });
const powersRec = (rec) => (rec.powerStructure?.factions || []).map((f) => ({ faction: f.faction, power: f.power }));
const incomesRec = (rec) => (rec.economicState?.incomeSources || []).map((l) => ({ source: l.source, percentage: l.percentage }));
const COUNT_WORD = { 1: 'One institution', 2: 'Two institutions', 5: 'Five institutions' };
const SIZES_WORD = { 1: 'one size', 2: 'two sizes', 3: 'three sizes' };

function table(cols, rowsByCol, key, val) {
  const names = [];
  for (const rows of rowsByCol) for (const r of rows) if (!names.includes(r[key])) names.push(r[key]);
  const at = (rows, n) => { const r = rows.find((x) => x[key] === n); return r ? String(r[val]) : ''; };
  const head = `| ${cols.join(' | ')} |\n|${cols.map(() => '---').join('|')}|`;
  return `${head}\n${names.map((n) => `| ${n} | ${rowsByCol.map((rows) => at(rows, n)).join(' | ')} |`).join('\n')}\n`;
}

const LINE_HOUSES = {
  'Market Taxes': ['market', 'fair'], 'Magical Trade Revenue': ['teleportation'], 'Guild Fees': ['guild'], 'Guild Licensing': ['guild'],
  'Port Duties': ['docks/port', 'harbour master', 'shipyard'], 'River Tolls': ['docks/port', 'port facilit', 'harbour master'],
  'Financial Services': ['banking district', 'stock exchange'], 'Banking Fees': ['banking house', 'money changer'],
  'Court Fees & Fines': ['courthouse'], 'Gate Tolls': ['gate'], 'Military Levy': ['garrison', 'professional guard'],
  'Church Tithes': ['church', 'cathedral', 'monastery', 'friary', 'temple'], 'Church Tithes & Rents': ['church', 'cathedral', 'monastery', 'friary', 'temple'],
};
const summary = [];
// The simulator's own line for a kind of house (economicState.js keys), where the town holds one: LINE_HOUSES below.
const lineOfHouse = (name, lines) => lines.map((l) => l.source).find((src) => (LINE_HOUSES[src] || []).some((k) => String(name).toLowerCase().includes(k))) || null;
const alt = [];
const ownSize = [];
const SETTINGS = {
  'as ruled (25, 75, 150; half)': {},
  'lighter (25, 50, 100; ceiling 100)': { bySize: [0, 25, 50, 100], ceiling: 100 },
  'heavier (50, 100, 200; ceiling 200)': { bySize: [0, 50, 100, 200], ceiling: 200 },
  'a poor road a quarter': { poorRoadFactor: 0.25 },
  'lacking kind to the governing power': { lackingKind: 'governing' },
  'houses of passers need the road': { passersNeedRoad: true },
  'by political weight': { politicalWeight: true },
  'public works to the seat': { civicToSeat: true },
  'political weight and public works to the seat': { politicalWeight: true, civicToSeat: true },
};

for (const town of TOWNS) {
  const ti = TIERS.indexOf(town.tier);
  const base = gen(town.config, town.seed);
  const name = base.name;
  let md = `# ${name}: a ${SIZE_WORD[town.tier]} of ${base.population}, ${town.config.terrainOverride}, ${town.config.tradeRouteAccess}\n\n`;
  md += `Forged with the seed \`${town.seed}\` and no crisis. Prosperity as forged: ${base.economicState?.prosperity}.\n\n`;
  md += 'Columns: WITHOUT THEM, the town as forged; TODAY, the same town forged with the institutions forced in, as the simulator does it now; BY THE RULE, that town after the rule of weight; ROAD CLOSED, the rule with the town\'s road read as closed; UNDER SIEGE, the town forged again under siege with the same institutions, then the rule. A power or a line named for an institution is the institution\'s own. A blank is a power or a line the town does not hold in that column.\n\n';
  const scenarios = [];
  for (const k of [1, 2, 3]) {
    if (ti + k >= TIERS.length) continue;
    for (const n of [1, 2, 5]) scenarios.push({ title: `${COUNT_WORD[n]} ${SIZES_WORD[k]} too big`, k, n, names: pick((s) => s.floor === ti + k, n) });
  }
  if (ti >= 2) scenarios.push({ title: 'Two institutions too small', k: -1, n: 2, names: pick((s) => s.ceil < ti, 2) });
  for (const sc of scenarios) {
    const today = gen(force(town.config, sc.names), town.seed);
    const sieged = gen(SIEGE(force(town.config, sc.names)), town.seed);
    const ruled = weighTown(today);
    const closed = weighTown(cutOff(today));
    const besieged = weighTown(sieged);
    const placed = sc.names.filter((x) => (today.institutions || []).some((i) => i.name === x));
    md += `## ${sc.title}\n\n${sc.names.join('; ')}${placed.length < sc.names.length ? ` (the forge placed ${placed.length} of ${sc.names.length}: ${sc.names.filter((x) => !placed.includes(x)).join('; ')} not seated)` : ''}.\n\n`;
    const work = ruled.institutions.filter((i) => sc.names.includes(i.name))
      .map((i) => `${i.name}: ${i.sizesAbove ? `${i.sizesAbove} above` : i.sizesBelow ? `${i.sizesBelow} below` : 'fits'}, weight ${i.weight}${i.countedApart ? ` (${i.countedApart})` : ''}; road closed ${closed.institutions.find((c) => c.name === i.name)?.weight ?? 0}`);
    md += `Weights: ${work.join('. ')}.\n\nPOWERS\n\n`;
    const cols = ['Power', 'Without them', 'Today', 'By the rule', 'Road closed', 'Under siege'];
    md += table(cols, [powersRec(base), powersRec(today), ruled.powers, closed.powers, besieged.powers], 'faction', 'power');
    md += '\nINCOMES\n\n';
    md += table(['Line', ...cols.slice(1)], [incomesRec(base), incomesRec(today), ruled.incomes, closed.incomes, besieged.incomes], 'source', 'percentage');
    md += `\nProsperity: without them ${base.economicState?.prosperity}; today ${today.economicState?.prosperity}; by the rule ${ruled.prosperity.after}; road closed ${closed.prosperity.after}; under siege ${besieged.prosperity.after} (the simulator's siege ${sieged.economicState?.prosperity}).\n\n`;
    const own = (r) => r.powers.filter((p) => p.own).reduce((s, p) => s + p.power, 0);
    const gov = (rec, r) => { const g = (rec.powerStructure?.factions || []).find((f) => f.isGoverning)?.faction; return { name: g, share: r ? r.powers.find((p) => p.faction === g)?.power ?? 0 : (rec.powerStructure?.factions || []).find((f) => f.faction === g)?.power ?? 0 }; };
    summary.push({ town: `${name} (${town.id})`, tier: town.tier, scenario: sc.title, k: sc.k, n: sc.n, placed: placed.length,
      govToday: gov(today).share, govRule: gov(today, ruled).share, govName: gov(today).name,
      ownRule: own(ruled), ownClosed: own(closed), ownSiege: own(besieged), top: ruled.powers[0] ? `${ruled.powers[0].faction} ${ruled.powers[0].power}` : '',
      topIncome: ruled.incomes[0] ? `${ruled.incomes[0].source} ${ruled.incomes[0].percentage}` : '', instIncome: ruled.incomes.filter((l) => l.institution).reduce((s, l) => s + l.percentage, 0),
      twice: ruled.incomes.filter((l) => l.institution && lineOfHouse(l.institution, incomesRec(today))).map((l) => `${l.institution} beside ${lineOfHouse(l.institution, incomesRec(today))}`),
      prosperity: [base.economicState?.prosperity, today.economicState?.prosperity, ruled.prosperity.after] });
    if (sc.k === 3 || (sc.k >= 1 && ti + 3 >= TIERS.length && sc.k === TIERS.length - 1 - ti)) {
      const row = { town: `${name} (${town.id})`, scenario: sc.title };
      for (const [label, s] of Object.entries(SETTINGS)) {
        const r = weighTown(today, s); const rc = weighTown(cutOff(today), s);
        row[label] = `${own(r)} / ${own(rc)}; gov ${gov(today, r).share}`;
      }
      alt.push(row);
    }
  }
  // Own size, not working: the proposal measured on the siege town and the road-closed reading.
  {
    const sieged = gen(SIEGE(town.config), town.seed);
    ownSize.push({ town: `${name} (${town.id})`, closedRec: cutOff(base), base, sieged, ruledSiege: weighTown(sieged), ruledClosed: weighTown(cutOff(base)) });
  }
  writeFileSync(join(OUT, `${town.id}.md`), md);
}

// THE PROPOSED RULE FOR AN INSTITUTION OF THE TOWN'S OWN SIZE THAT IS NOT WORKING: each income line the simulator
// pushes for a kind of house (economicState.js, its keys below) is multiplied by the working factor of the best-working
// house of that kind the town holds; the lines then worked out again to 100. Powers are left as the simulator gives
// them (an institution of the town's size weighs only as a presence flag there).
function ownSizeRule(rec) {
  const at = conditionsOf(rec);
  const lines = incomesRec(rec).map((l) => {
    const keys = LINE_HOUSES[l.source];
    if (!keys) return { ...l, factor: 1 };
    const houses = (rec.institutions || []).filter((i) => keys.some((k) => String(i.name).toLowerCase().includes(k)));
    if (!houses.length) return { ...l, factor: 1 };
    const factor = Math.max(...houses.map((h) => workingOf(h.name, at, WEIGHT_SETTINGS).working));
    return { ...l, factor };
  });
  const total = lines.reduce((s, l) => s + l.percentage * l.factor, 0);
  const exact = lines.map((l) => ({ ...l, exact: total > 0 ? (l.percentage * l.factor * 100) / total : 0 }));
  const out = exact.map((l) => ({ source: l.source, percentage: Math.floor(l.exact), rem: l.exact - Math.floor(l.exact) }));
  let left = total > 0 ? 100 - out.reduce((s, l) => s + l.percentage, 0) : 0;
  [...out].sort((a, b) => b.rem - a.rem).forEach((l) => { if (left > 0) { l.percentage += 1; left -= 1; } });
  return out.filter((l) => l.percentage > 0).sort((a, b) => b.percentage - a.percentage);
}
let own = '# The towns as forged today, with no institution added: what "in operation" would change\n\n';
own += 'FAULTS FIRST. (1) The rule of weight as ruled (Z-9 point 8) changes NOTHING in a town as forged: no house of a forged town stands above its size, so none weighs, and the powers and the incomes by the rule are the simulator\'s own, under siege and with the road closed alike (the columns "by the rule" below). The owner\'s "all institutions" is therefore not reached by it. (2) What would reach it is the proposal below, for income only; it moves stored copies of every forged town under siege or cut off from trade, which are the owner\'s to sign. (3) Under siege by the proposal, the black market or the shadow economy holds 40 to 73 in 100 of a town\'s income; the black markets themselves work in full in every state (the chair\'s ruling). (4) The list of which line belongs to which house is matched by words and misses some.\n\n';
own += 'THE PROPOSED RULE FOR AN INSTITUTION OF THE TOWN\'S OWN SIZE (the smallest that makes the owner\'s "all institutions" true of income): each income line the simulator makes for a kind of house (markets, guilds, the port, the banks, the court, the gates, the garrison, the churches) is multiplied by how far the best-working house of that kind works, by the same reading as the rule of weight (under siege nothing works; a house that needs a good the town lacks works by half on a closed road); the lines are then worked out again to 100. Harvest, rents, the shadow economy and the lines the land makes are left as they are. The powers are left as the simulator gives them.\n\n';
for (const o of ownSize) {
  own += `## ${o.town}\n\n`;
  own += 'POWERS\n\n';
  own += table(['Power', 'As forged', 'Under siege, today', 'Under siege, by the rule', 'Road closed, by the rule'],
    [powersRec(o.base), powersRec(o.sieged), o.ruledSiege.powers, o.ruledClosed.powers], 'faction', 'power');
  own += '\nINCOMES\n\n';
  own += table(['Line', 'As forged', 'Under siege, today', 'Under siege, by the rule', 'Under siege, proposed', 'Road closed, by the rule', 'Road closed, proposed'],
    [incomesRec(o.base), incomesRec(o.sieged), o.ruledSiege.incomes, ownSizeRule(o.sieged), o.ruledClosed.incomes, ownSizeRule(o.closedRec)], 'source', 'percentage');
  own += '\n';
}
writeFileSync(join(OUT, 'own-size.md'), own);

let a = '# The same scenarios under other settings\n\nEach cell: the share the institutions\' own powers hold between them by the rule / the same with the road closed; then the governing power\'s share by the rule. Scenarios: the largest size the catalogue has above each town.\n\n';
const labels = Object.keys(SETTINGS);
a += `| Town | Scenario | ${labels.join(' | ')} |\n|---|---|${labels.map(() => '---').join('|')}|\n`;
for (const r of alt) a += `| ${r.town} | ${r.scenario} | ${labels.map((l) => r[l]).join(' | ')} |\n`;
writeFileSync(join(OUT, 'alternatives.md'), a);

let s = '# Summary, every scenario\n\nGOVERNING: the governing power\'s share today and by the rule. OWN POWERS: the share the institutions\' own powers hold between them by the rule, with the road closed, and under siege. LARGEST: the largest power by the rule. INSTITUTIONS\' INCOME: the share of the lines named for the institutions, by the rule.\n\n';
s += '| Town | Scenario | Placed | Governing (today, rule) | Own powers (rule, road closed, siege) | Largest by the rule | Institutions\' income | Largest line | Prosperity (without, today, rule) | Counted beside the simulator\'s own line |\n|---|---|---|---|---|---|---|---|---|---|\n';
for (const r of summary) s += `| ${r.town} | ${r.scenario} | ${r.placed}/${r.n} | ${r.govName} ${r.govToday}, ${r.govRule} | ${r.ownRule}, ${r.ownClosed}, ${r.ownSiege} | ${r.top} | ${r.instIncome} | ${r.topIncome} | ${r.prosperity.join(', ')} | ${r.twice.join('; ')} |\n`;
writeFileSync(join(OUT, 'summary.md'), s);
console.log('written', OUT, TOWNS.length, 'towns', summary.length, 'scenarios');
