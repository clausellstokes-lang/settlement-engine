// INCOME SHARES 1, unit 2: the leaf (src/generators/economy/incomeShares.js) over the corpus: laid twice equals once;
// per line how many lean by the seat and by the first; the lean's largest move as printed; the middle town's move per
// line and size. Run from the repository root:
//   node docs/chair/2026-12-19/twenty-fourth/income-shares/scripts/leaf-check.mjs <corpus.jsonl>
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const L = await import(resolve(process.cwd(), 'src/generators/economy/incomeShares.js'));
const { houseBacksOf } = await import(resolve(process.cwd(), 'src/domain/dossier/powerSupport.js'));
const { liveInstitutions } = await import(resolve(process.cwd(), 'src/domain/institutions/institutionRoster.js'));
const { catalogIdForName } = await import(resolve(process.cwd(), 'src/data/institutionalCatalog.js'));
const { houseStateFactor } = await import(resolve(process.cwd(), 'src/domain/institutions/houseState.js'));
const { INCOME_LINE_HOUSES } = await import(resolve(process.cwd(), 'src/domain/townEdit/weightIncomeLines.js'));
const towns = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const lay = (t, rows) => { const by = new Map(rows.map((r, i) => [r.source, [r.percentage, i]])); return { ...t, economicState: { ...t.economicState, incomeSources: t.economicState.incomeSources.filter((r) => by.has(r.source)).map((r) => ({ ...r, percentage: by.get(r.source)[0] })).sort((a, b) => by.get(a.source)[1] - by.get(b.source)[1]) } }; };
let twiceBad = 0; const lean = {}; let leanMax = 0; const mid = {};
for (const t of towns) {
  const once = L.reckonIncomeShares(t); const t1 = lay(t, once.rows); const twice = L.reckonIncomeShares(t1);
  if (JSON.stringify(once.rows) !== JSON.stringify(twice.rows)) twiceBad += 1;
  if (t.forced) continue;
  const z = L.reckonIncomeShares(t, { leanSeat: 0, leanFirst: 0 }).rows;
  for (const r of once.rows) { const o = z.find((y) => y.source === r.source); if (o) leanMax = Math.max(leanMax, Math.abs(o.percentage - r.percentage)); }
  const backs = houseBacksOf(t); const live = liveInstitutions(t);
  for (const r of t.economicState.incomeSources) {
    const k = L.incomeLineKind(r.source); let names = [];
    if (k === 'houses') names = live.filter((i) => INCOME_LINE_HOUSES[r.source].includes(String(catalogIdForName(i.name) || i.catalogId || ''))).map((i) => i.name);
    else if (k === 'goods') names = L.chainGrade(r.source, t).houses || [];
    const byName = new Map(live.map((i) => [i.name, i]));
    const hs = names.map((n) => ({ name: n, count: L.sizeCount(n, t.tier, L.INCOME_SHARE_SETTINGS) * houseStateFactor(byName.get(n), t) }));
    if (!hs.length) continue;
    const c = L.counterpartOf(hs, backs, t.powerStructure.factions);
    const e = (lean[r.source] ||= { seat: 0, first: 0, none: 0 }); e[c.standing || 'none'] += 1;
  }
  for (const r of t.economicState.incomeSources) { const a = once.rows.find((x) => x.source === r.source)?.percentage ?? 0; ((mid[`${r.source}|${t.tier}`] ||= [])).push(a - r.percentage); }
}
const over = Object.entries(mid).filter(([, d]) => d.length >= 5).map(([k, d]) => [k, d.sort((a, b) => a - b)[Math.floor(d.length / 2)]]).filter(([, m]) => Math.abs(m) > 3);
console.log(JSON.stringify({ towns: towns.length, twiceNotOnce: twiceBad, leanLargestPrinted: leanMax, middleOver3: over, lean }, null, 0));
