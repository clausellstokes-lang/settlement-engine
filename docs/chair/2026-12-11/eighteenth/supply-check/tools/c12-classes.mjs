#!/usr/bin/env node
/**
 * c12-classes.mjs (SUPPLY CHECK 1: EVERY CLASS BY THE TOWNS IT TOUCHES). Reads the one run's file; writes one pinned table.
 *   node .../tools/c12-classes.mjs <corpus.jsonl> <out.md>
 * Each class of this seat's rows as one predicate over a town's account and input, counted over the corpus, ordered by
 * towns touched; the tool of the row holds the detail.
 */
import { load, pin } from './c-lib.mjs';
import { HOUSEHOLD_NEEDS } from '../../../../../../src/domain/supply/supplyAccount.js';
import { SUPPLY_GOODS } from '../../../../../../src/data/supplyGoods.js';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../../../../../src/data/supplyRecipes.js';

const [file, out] = process.argv.slice(2);
const { head, towns } = load(file);
const SMALL = new Set(['thorp', 'hamlet', 'village']);
const usable = (s) => ['sound', 'lifted', 'liftedInPart'].includes(s);
const madeBy = (a, g) => (a.goods[g]?.makers || []).length > 0;
const tableMakes = new Set([...Object.values(SUPPLY_RECIPES).flatMap((r) => r.makes), ...Object.values(SUPPLY_GROUNDS).flatMap((g) => g.gives)]);
const NO_TAKER = ['ritual_components', 'sacred_wood', 'pig_iron', 'alum', 'mineral_salts', 'sulfur', 'precious_ore', 'recovered_artefacts'];
const DEP = [...new Set(Object.values(SUPPLY_RECIPES).filter((r) => r.deposit).flatMap((r) => r.wins))];
const DEP_IDS = Object.keys(SUPPLY_RECIPES).filter((id) => SUPPLY_RECIPES[id].deposit);
const LIVING = Object.keys(SUPPLY_RECIPES).filter((id) => (SUPPLY_RECIPES[id].wins || []).length && !SUPPLY_RECIPES[id].deposit);
const C = {
  'R11-1 what is sold: A sells a good its townsfolk live on (C+R+O would keep it home)': (t, a) => a.road === 'open' && a.exports.some((e) => e.because !== 'foodOver' && a.goods[e.good].takers.includes('households') && (SMALL.has(t.tier) || HOUSEHOLD_NEEDS.some((h) => h.tiers.includes(t.tier) && h.goods.includes(e.good)))),
  'R4-1 a ground gives a worked or finished good, no house working it': (t, a) => Object.entries(a.goods).some(([g, x]) => ['worked', 'finished'].includes(SUPPLY_GOODS[g]?.kind) && x.makers.some((m) => m.kind === 'ground')),
  'R2-2 made and sold, taken by no one': (t, a) => a.exports.some((e) => NO_TAKER.includes(e.good) && a.goods[e.good].takers.length === 0),
  'R2-1 bought everywhere, made nowhere (no recipe makes it, no ground gives it)': (t, a) => a.imports.some((i) => !tableMakes.has(i.good)),
  'R8-1 a deposit gives with no house': (t, a) => t.input.grounds.some((g) => DEP.includes(g.key) && usable(g.state) && !Object.keys(SUPPLY_RECIPES).some((id) => (SUPPLY_RECIPES[id].wins || []).includes(g.key) && a.houses[id] && !['stopped', 'noRecipe'].includes(a.houses[id].state)) && SUPPLY_GROUNDS[g.key].gives.some((x) => (a.goods[x]?.makers || []).some((m) => m.kind === 'ground' && m.key === g.key))),
  'R3-2 the townsfolk burn nothing made here': (t, a) => a.houses.households.needs.find((n) => n.key === 'burn')?.met === 'without',
  'R3-1 a small town with an open road: no cloth or no tools': (t, a) => SMALL.has(t.tier) && a.road === 'open' && (a.houses.households.needs.find((n) => n.key === 'wear')?.met === 'without' || !madeBy(a, 'tools') && !madeBy(a, 'metal_goods')),
  'R1-1 a house of magic strained for a ley line': (t, a) => Object.values(a.houses).some((h) => h.state === 'strained' && h.needs.some((n) => n.met === 'unmet' && n.goods.includes('ley_line'))),
  'R10-1 a house short for want of its own ground': (t, a) => Object.entries(a.houses).some(([id, h]) => h.state === 'short' && a.causes.some((c) => c.house === id && ['noGround', 'groundSpent'].includes(c.kind))),
  'R1-2 a deposit house with no deposit named': (t, a) => DEP_IDS.some((id) => a.houses[id]?.state === 'short' && a.causes.some((c) => c.house === id && c.kind === 'noGround')),
  'R4-2 a house of the living land short beside its own stand-in': (t, a) => LIVING.some((id) => a.houses[id]?.state === 'short' && a.causes.some((c) => c.house === id && c.kind === 'noGround')),
  'R7-1 a river or sea town buys its fish': (t, a) => a.imports.some((i) => i.good === 'fish') && t.input.place.some((p) => p === 'water:river' || p === 'water:coast'),
};
const rows = Object.entries(C).map(([k, f]) => { const hit = towns.filter((t) => f(t, t.account)); return [k, hit.length, hit.slice(0, 3).map((t) => t.seed)]; }).sort((x, y) => y[1] - x[1]);
const body = ['| Class | Towns touched (of 720) | First three towns |', '|---|---|---|', ...rows.map(([k, n, ex]) => `| ${k} | ${n} | ${ex.join(', ')} |`), '', 'R9-1 (280) is counted by `tools/c7-r9.mjs` (its five category rows together).'];
const n = pin(out, 'EVERY CLASS BY THE TOWNS IT TOUCHES', head, 'c12-classes.mjs', body);
console.log(`c12-classes: ${n} lines -> ${out}`);
