// TOWN HOUSE 1, the report the chair's ruling of 22:24 UTC asks before (H1) is called built (its point 5).
// Run from the repository root: node docs/chair/2026-12-18/twenty-third/town-house/scripts/h1-report.mjs [out.json]
// Over the fourteen towns and the floor town forged by `town-house-h0-town`, for one add and one removal each, by the
// paired working (src/domain/townEdit/houseWorking.js): the units taken, counted by part, and every unit of an
// institution the change does not name that was taken. The add is the middle row, by name, of the rows at the town's
// size that fit and stand on no ladder with the town; the removal is the middle institution of the roster. The
// removal here is the paired working alone (the roster less the institution, moved last in the first working), not
// (H2)'s kind.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const imp = (p) => import(resolve(process.cwd(), p));
const { TOWN_SPECS } = await imp('tests/domain/townEdit/townEditTowns.js');
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { institutionChoices } = await imp('src/domain/townEdit/institutionChoices.js');
const { seatInstitution } = await imp('src/domain/townEdit/houseAdd.js');
const { pairedWorking } = await imp('src/domain/townEdit/houseWorking.js');
const { catalogIdForName } = await imp('src/data/institutionalCatalog.js');
/** The catalogue rows this program leaves out of every example, by their catalogue id. */
const LEFT_OUT = new Set(['slave_market', 'slave_market_district']);

const specs = [...TOWN_SPECS, { label: 'town/forged', seed: 'town-house-h0-town', config: { settType: 'town' } }];
export function addPick(town) {
  const rows = institutionChoices(town, { size: town.tier }).groups.flatMap((g) => g.rows)
    .filter((x) => x.fit?.fits && !x.absorbs.takesIn.length && !x.absorbs.takenInBy.length && !LEFT_OUT.has(catalogIdForName(x.name)))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
  return rows[Math.floor(rows.length / 2)]?.name ?? null;
}
const rows = [];
for (const spec of specs) {
  const town = generateSettlementPipeline(spec.config, null, { seed: spec.seed, customContent: {} });
  const roster = town.institutions;
  const addName = addPick(town);
  const added = pairedWorking(town, roster, [...roster, seatInstitution(addName, town.tier)]);
  const gone = roster[Math.floor(roster.length / 2)];
  const rest = roster.filter((i) => i !== gone);
  const removed = pairedWorking(town, [...rest, gone], rest);
  for (const [change, name, run] of [['add', addName, added], ['remove', gone.name, removed]]) {
    const byPart = {};
    for (const u of run.units) byPart[u.path[0]] = (byPart[u.path[0]] || 0) + 1;
    const others = run.units.filter((u) => u.institution && u.institution !== name)
      .map((u) => ({ at: `${u.path.join('.')}[${u.key}]`, op: u.op, institution: u.institution }));
    rows.push({ town: spec.label, change, name, units: run.units.length, byPart, late: run.units.filter((u) => u.late).length, others });
  }
}
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(rows, null, 2));
for (const r of rows) console.log(`| ${r.town} | ${r.change} ${r.name} | ${r.units} | ${Object.entries(r.byPart).map(([k, v]) => `${k} ${v}`).join(', ')} | ${r.late} | ${r.others.length ? r.others.map((o) => `${o.op} ${o.at}`).join('; ') : 'none'} |`);
