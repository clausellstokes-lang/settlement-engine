#!/usr/bin/env node
/**
 * c6-r4.mjs (SUPPLY CHECK 1, R4: THE LAND). Reads the one run's file; writes one pinned table.
 *   node .../tools/c6-r4.mjs <corpus.jsonl> <out.md>
 * (a) BY TERRAIN AND ROUTE, the engine's own withholding as the measure (`src/domain/landWithholding.js` reading
 *     `TERRAIN_DATA[terrain].withholds` and `LAND_GIVERS`): every town whose land withholds a thing (fish, timber, game,
 *     furs) that the account makes or sells here, the good and its maker.
 * (b) THE LAND THE RECORD DOES NOT NAME (K2): every house on it (mark `unnamedGround`), by house and by terrain, and the
 *     place's water; what it wins; and every house with `wins` and no `deposit` short for "no ground" where a ground that
 *     stands in for one of its own is named.
 * (c) is `tools/c4-deposits.mjs`.
 * (d) THE GROUNDS NO HOUSE WORKS: every ground of the table that no recipe wins; where named and usable, what it gives
 *     here and its use; the kinds it gives.
 */
import { load, inc, desc, pin } from './c-lib.mjs';
import { TERRAIN_DATA, LAND_GIVERS } from '../../../../../../src/data/geographyData.js';
import { routeMakesEntrepot } from '../../../../../../src/domain/tradeRouteSemantics.js';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../../../../../src/data/supplyRecipes.js';
import { SUPPLY_GOODS } from '../../../../../../src/data/supplyGoods.js';

const [file, out] = process.argv.slice(2);
const { head, towns } = load(file);
const THING_GOODS = { fish: ['fish', 'salted_fish', 'fish_oil'], timber: ['timber', 'sawn_timber', 'ship_timber'], game: ['game_meat'], furs: ['furs'] };
const withheld = (t, thing) => {
  const terr = TERRAIN_DATA[String(t.record.config.terrainType ?? '')];
  if (!terr || !Array.isArray(terr.withholds) || !terr.withholds.includes(thing)) return false;
  const gv = LAND_GIVERS[thing]; if (!gv) return false;
  const route = t.record.config.tradeRouteAccess;
  if (route != null && gv.routes.includes(String(route))) return false;
  if (gv.entrepot && routeMakesEntrepot(route)) return false;
  return !t.record.config.nearbyResourcesNative.some((k) => gv.resources.includes(String(k)));
};
const body = [];
// (a)
const aRows = new Map(); const aTowns = new Set(); const aEx = [];
let landWithholds = 0;
for (const t of towns) {
  let any = false;
  for (const thing of Object.keys(THING_GOODS)) {
    if (!withheld(t, thing)) continue;
    any = true;
    for (const g of THING_GOODS[thing]) {
      const x = t.account.goods[g];
      if (!x || x.makers.length === 0) continue;
      const by = x.makers.map((m) => `${m.kind}:${m.key}${t.account.houses[m.key]?.marks?.includes('unnamedGround') ? '(unnamed land)' : ''}`).join('+');
      inc(aRows, `${thing}|${g}|${by}|${x.ends.join(' ')}`); aTowns.add(t.seed); if (aEx.length < 3) aEx.push(`${t.seed}:${g}`);
    }
  }
  if (any) landWithholds += 1;
}
body.push('## (a) Goods made where the land withholds them (the engine\'s own withholding)', '', `Towns whose land withholds at least one thing: ${landWithholds}. Towns where the account makes such a good anyway: ${aTowns.size}${aEx.length ? ` (e.g. ${aEx.join(', ')})` : ''}.`, '', '| Thing | Good | Maker | Ends | Towns |', '|---|---|---|---|---|');
for (const [k, n] of desc(aRows)) { const [th, g, by, ends] = k.split('|'); body.push(`| ${th} | ${g} | ${by} | ${ends} | ${n} |`); }
// (b)
const bHouse = new Map(); const bTerr = new Map(); const bWater = new Map(); const bWon = new Map(); const bEx = new Map(); let bTowns = 0;
const stand = new Map(); const standEx = new Map();
for (const t of towns) {
  const a = t.account; let here = false;
  const water = t.input.place.filter((p) => p.startsWith('water:')).join('+') || 'no water';
  for (const [id, h] of Object.entries(a.houses)) {
    if ((h.marks || []).includes('unnamedGround')) {
      here = true; inc(bHouse, id); inc(bTerr, `${id}|${t.record.config.terrainType}`); inc(bWater, `${id}|${water}`);
      const r = SUPPLY_RECIPES[id]; const home = r.wins[0]; const gives = SUPPLY_GROUNDS[home]?.gives || [];
      for (const g of h.makes) if (gives.includes(g) && !r.makes.includes(g)) inc(bWon, `${id}|${g}`);
      const ex = bEx.get(id) || []; if (ex.length < 3) ex.push(t.seed); bEx.set(id, ex);
    }
    const r = SUPPLY_RECIPES[id];
    if (h.state === 'short' && r?.wins?.length && !r.deposit && a.causes.some((c) => c.house === id && c.kind === 'noGround')) {
      const si = t.input.grounds.filter((g) => (SUPPLY_GROUNDS[g.key]?.standsInFor || []).some((k) => r.wins.includes(k))).map((g) => g.key).join('+');
      inc(stand, `${id}|${si || 'none'}`); const ex = standEx.get(id) || []; if (ex.length < 3) ex.push(t.seed); standEx.set(id, ex);
    }
  }
  if (here) bTowns += 1;
}
body.push('', '## (b) The land the record does not name', '', `Towns with a house on unnamed land: ${bTowns}.`, '', '| House | Towns | Home ground | By terrain | By the place\'s water | Won from the home ground (towns) | Example towns |', '|---|---|---|---|---|---|---|');
for (const [id, n] of desc(bHouse)) {
  const terr = desc(new Map([...bTerr].filter(([k]) => k.startsWith(`${id}|`)).map(([k, v]) => [k.split('|')[1], v]))).map(([k, v]) => `${k} ${v}`).join('; ');
  const wat = desc(new Map([...bWater].filter(([k]) => k.startsWith(`${id}|`)).map(([k, v]) => [k.split('|')[1], v]))).map(([k, v]) => `${k} ${v}`).join('; ');
  const won = desc(new Map([...bWon].filter(([k]) => k.startsWith(`${id}|`)).map(([k, v]) => [k.split('|')[1], v]))).map(([k, v]) => `${k} ${v}`).join('; ');
  body.push(`| ${id} | ${n} | ${SUPPLY_RECIPES[id].wins[0]} | ${terr} | ${wat} | ${won} | ${(bEx.get(id) || []).join(', ')} |`);
}
body.push('', 'Houses of the living land (wins, no deposit) SHORT for "no ground" where a ground that stands in for one of their own is named (K2 does not put them on unnamed land; their wins need takes no stand-in):', '', '| House | The stand-in named | Towns | Example towns |', '|---|---|---|---|');
for (const [k, n] of desc(stand)) { const [id, si] = k.split('|'); body.push(`| ${id} | ${si} | ${n} | ${(standEx.get(id) || []).join(', ')} |`); }
// (d)
const won = new Set(Object.values(SUPPLY_RECIPES).flatMap((r) => r.wins || []));
const unwon = Object.keys(SUPPLY_GROUNDS).filter((k) => !won.has(k)).sort();
body.push('', '## (d) The grounds no house works (no recipe wins them)', '', '| Ground | Gives (kind) | Towns naming it usable | Use (towns) | Its goods sold here (goods in towns) |', '|---|---|---|---|---|');
for (const k of unwon) {
  let named = 0; const use = new Map(); const sold = new Map();
  for (const t of towns) {
    const g = t.account.grounds[k]; if (!g || g.use === 'spent') continue; named += 1; inc(use, g.use);
    for (const x of SUPPLY_GROUNDS[k].gives) if (t.account.goods[x]?.ends?.includes('sold')) inc(sold, x);
  }
  body.push(`| ${k} | ${SUPPLY_GROUNDS[k].gives.map((x) => `${x} (${SUPPLY_GOODS[x]?.kind})`).join(', ')} | ${named} | ${desc(use).map(([u, n]) => `${u} ${n}`).join('; ')} | ${desc(sold).map(([u, n]) => `${u} ${n}`).join('; ')} |`);
}
const n = pin(out, 'R4: THE LAND', head, 'c6-r4.mjs', body);
console.log(`c6-r4: ${n} lines -> ${out}`);
