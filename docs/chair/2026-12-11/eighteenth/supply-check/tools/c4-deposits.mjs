#!/usr/bin/env node
/**
 * c4-deposits.mjs (SUPPLY CHECK 1, R1 and R4 (c): THE DEPOSITS). Reads the one run's file; writes one pinned table.
 *   node .../tools/c4-deposits.mjs <corpus.jsonl> <out.md>
 * For each house with `deposit: true` (the mine, the open-cast mine, the stone quarry, the salt works): where it stands,
 * its state in the account and why; and WHAT TODAY'S RECORD SAYS OF THE SAME HOUSE IN THE SAME TOWN: the stored lines
 * that name it (by its row's own name) as a working house, by status and by the ground the line reads; whether the
 * record imports or exports a good of its ground; and the place (terrain, route).
 */
import { load, inc, desc, pin } from './c-lib.mjs';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../../../../../src/data/supplyRecipes.js';
import { goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';

const [file, out] = process.argv.slice(2);
const { head, towns } = load(file);
const DEPOSITS = Object.keys(SUPPLY_RECIPES).filter((id) => SUPPLY_RECIPES[id].deposit === true);
const body = [];
for (const id of DEPOSITS) {
  const r = SUPPLY_RECIPES[id];
  const goods = new Set([...r.wins.flatMap((k) => SUPPLY_GROUNDS[k]?.gives || []), ...r.makes]);
  const by = new Map();
  for (const t of towns) {
    if (!t.input.houses.some((h) => h.id === id)) continue;
    const a = t.account;
    const h = a.houses[id];
    const kinds = [...new Set(a.causes.filter((c) => c.house === id).map((c) => c.kind))].sort().join('+') || h.state;
    const key = `${h.state}${h.state === 'short' ? `:${kinds}` : ''}`;
    const x = by.get(key) || { n: 0, lineStatus: new Map(), lineGround: new Map(), noLine: 0, recImp: 0, recExp: 0, terrain: new Map(), route: new Map(), towns: [], accImp: 0 };
    by.set(key, x);
    x.n += 1; if (x.towns.length < 3) x.towns.push(t.seed);
    const name = t.record.institutions.find((i) => i.catalogId === id)?.name;
    const lines = t.record.activeChains.filter((l) => name && l.processingInstitutions.includes(name));
    if (lines.length === 0) x.noLine += 1;
    for (const l of lines) { inc(x.lineStatus, l.status || 'none'); inc(x.lineGround, `${l.resourceKey}:${l.resourceCondition}`); }
    const imp = new Set(t.record.primaryImports.flatMap((n) => goodsOfListName(n) || []));
    const exp = new Set(t.record.primaryExports.flatMap((n) => goodsOfListName(n) || []));
    if ([...goods].some((g) => imp.has(g))) x.recImp += 1;
    if ([...goods].some((g) => exp.has(g))) x.recExp += 1;
    if (a.imports.some((i) => goods.has(i.good))) x.accImp += 1;
    inc(x.terrain, t.record.config.terrainType || 'none'); inc(x.route, t.record.config.tradeRouteAccess || 'none');
  }
  body.push(`## ${id} (wins ${r.wins.join(', ')}; its goods ${[...goods].join(', ')})`, '', '| State in the account | Towns | Record: the lines naming it, by status | Record: their ground, as the line reads it | No line names it | Record imports a good of it | Record exports a good of it | Account brings one in | Terrain | Route | Towns |', '|---|---|---|---|---|---|---|---|---|---|---|');
  for (const [k, x] of [...by].sort((p, q) => q[1].n - p[1].n)) {
    body.push(`| ${k} | ${x.n} | ${desc(x.lineStatus).map(([s, n]) => `${s} ${n}`).join('; ')} | ${desc(x.lineGround).map(([s, n]) => `${s} ${n}`).join('; ')} | ${x.noLine} | ${x.recImp} | ${x.recExp} | ${x.accImp} | ${desc(x.terrain).map(([s, n]) => `${s} ${n}`).join('; ')} | ${desc(x.route).map(([s, n]) => `${s} ${n}`).join('; ')} | ${x.towns.join(', ')} |`);
  }
  body.push('');
}
const n = pin(out, 'THE DEPOSITS: THE ACCOUNT BESIDE TODAY\'S RECORD, HOUSE BY HOUSE', head, 'c4-deposits.mjs', body);
console.log(`c4-deposits: ${n} lines -> ${out}`);
