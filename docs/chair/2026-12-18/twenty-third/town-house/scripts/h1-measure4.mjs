// TOWN HOUSE 2: measure 4 of the chair's word on (H1) of 23:04 UTC. Not a gate. Adds every catalogue name a town does
// not hold (the two left-out ids aside), through the door, on the three floor towns and one town of each other size,
// and counts: ok; faults (R1 fails or a throw); adds that change the set of powers; the left lines; the battery's new
// findings by path, split by fits / does not fit at the town's size / out of size; the most units one add took.
// Run: node docs/chair/2026-12-18/twenty-third/town-house/scripts/h1-measure4.mjs
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { applyTownChange } = await imp('src/domain/townEdit/door.js');
const { institutionChoices } = await imp('src/domain/townEdit/institutionChoices.js');
const { catalogIdForName } = await imp('src/data/institutionalCatalog.js');
const { recordBatteryFindings } = await imp('src/generators/recordBatteryFindings.js');
const { unlistedDifferences } = await imp('tests/helpers/townEditProof.js');
const { TOWN_SPECS } = await imp('tests/domain/townEdit/townEditTowns.js');
const LEFT_OUT = new Set(['slave_market', 'slave_market_district']);
const spec = (seed) => TOWN_SPECS.find((t) => t.seed === seed);
const towns = [
  ['town/riverside/road (floor)', spec('amend-m2-4').config, 'amend-m2-4'],
  ['metropolis/hills/road (floor)', spec('amend-m2-11').config, 'amend-m2-11'],
  ['town/forged (floor)', { settType: 'town' }, 'town-house-h0-town'],
  ['thorp/plains/road', spec('amend-m2-0').config, 'amend-m2-0'],
  ['hamlet/forest/isolated', spec('amend-m2-1').config, 'amend-m2-1'],
  ['village/hills/river', spec('amend-m2-2').config, 'amend-m2-2'],
  ['city/plains/crossroads', spec('amend-m2-7').config, 'amend-m2-7'],
];
const c = { adds: 0, ok: 0, refused: {}, faults: [], powersSet: 0, left: {}, battery: { fits: {}, notFit: {}, outOfSize: {} }, most: { units: 0 } };
const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };
for (const [label, config, seed] of towns) {
  const s = generateSettlementPipeline(config, null, { seed, customContent: {} });
  const save = { id: 'm4', settlement: s };
  const seen = new Set(recordBatteryFindings(s).map((f) => JSON.stringify(f)));
  const powers = (x) => JSON.stringify((x.powerStructure?.factions || []).map((f) => f.faction).sort());
  const rows = institutionChoices(s, {}).groups.flatMap((g) => g.rows).filter((x) => !LEFT_OUT.has(catalogIdForName(x.name)));
  for (const row of rows) {
    c.adds += 1;
    let r;
    try { r = applyTownChange(save, { kind: 'add-institution', name: row.name }); } catch (e) { c.faults.push(`${label} | ${row.name} | threw ${e.message}`); continue; }
    if (!r.ok) { bump(c.refused, r.code); if (r.code === 'kind_failed') c.faults.push(`${label} | ${row.name} | kind_failed ${r.detail}`); continue; }
    c.ok += 1;
    const after = r.town.settlement;
    const unlisted = unlistedDifferences(s, after, r.delta);
    if (unlisted.length) c.faults.push(`${label} | ${row.name} | R1 ${unlisted.slice(0, 3).map((d) => d.at).join(', ')}`);
    if (powers(after) !== powers(s)) c.powersSet += 1;
    for (const l of r.left) bump(c.left, l.cause === 'face_not_made' ? `face_not_made:${l.where}` : l.cause);
    const kind = row.fit?.sizeSteps ? 'outOfSize' : row.fit?.fits ? 'fits' : 'notFit';
    for (const f of recordBatteryFindings(after)) if (!seen.has(JSON.stringify(f))) bump(c.battery[kind], `${f.path}:${String(f.detail).split(':')[0].slice(0, 50)}`);
    const units = r.delta.reduce((n, l) => n + (Array.isArray(l.units) ? l.units.length : 0), 0);
    if (units > c.most.units) {
      const byPart = {};
      for (const l of r.delta) if (Array.isArray(l.units)) byPart[l.thing.name] = (byPart[l.thing.name] || 0) + l.units.length;
      c.most = { units, town: label, name: row.name, byPart };
    }
  }
  console.error(`done ${label} adds so far ${c.adds}`);
}
console.log(JSON.stringify(c, null, 1));
