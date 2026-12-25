/**
 * supplyGoods.test.js: THE GOODS OF SUPPLY (SUPPLY 1, G1; the chair's rulings E-83 point 6 (a) and the start file's G1).
 *
 * `src/data/supplyGoods.js` is a closed, curated table: one entry a good, with one printed name, a kind, and every name of
 * today's supply tables that means it. THIS FILE WALKS TODAY'S TABLES THEMSELVES, so a name added to any of them tomorrow
 * without an entry here reds. The guarantees, one arm or more each:
 *   (a) every name the walked tables hold resolves;
 *   (b) a name resolves to exactly one good, or, where it says several at once, to the list written out in the table;
 *   (c) a name is compared letter for letter, case and outer spaces aside: nothing splits, strikes a plural or a bracket,
 *       or matches part of a word;
 *   (d) two names of one good are one entry (the measure's twins); two goods are never one entry;
 *   (e) a name that says a class of goods is one entry (no members invented);
 *   (f) the 25 raw inputs that met no maker in the measure each resolve;
 *   (g) the printed name is plain: no "and", no bracket, no sign, a capital on the first word only;
 *   (h) nothing under `src` reads the table but the recipes' table and the account under `src/domain/supply/` (the
 *       chair's unit T, 07:58 UTC on 2026-12-12);
 *   (i) THE MARKS (SUPPLY 2, G2b batch 1, as the chair ruled it): `class: true` on exactly the thirteen names that stand
 *       for a set of goods; `reach` on every service and on nothing else ('road' on exactly six); a good named by no
 *       table of today stands only on the closed list of goods RULED IN, each with the record's entry that rules it.
 * Kinds: trade can be a source of a raw, a worked or a finished good and never of a service or a condition. THE ARM ON
 * THE LOOK'S MOVE (E-89 point 4; the commit 2f7b931fa4, picked by SUPPLY 2): the walk reads `UPSTREAM_IMPORT_LABELS` and
 * `NOT_CARRIED_NEEDS` by import from `src/data/supplyLineTables.js`; each of the six resolves to conditions only; each
 * of the thirteen labels resolves by its exact name; the five labels of access to trade, held by the walk where the
 * generator declares them, each name access to trade (no arm ties them to the generator's own set).
 * The index never throws at load (E-89 point 2 (a)): a name under two entries is refused here, by arm (b).
 */
import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { SUPPLY_GOODS, SUPPLY_COMPOUND_NAMES, SUPPLY_GOOD_KINDS, CARRIED_KINDS, supplyGoodsOfName, SUPPLY_FACTION_WANTS } from '../../src/data/supplyGoods.js';
import { SUPPLY_CHAIN_NEEDS, TRADE_DEPENDENCY_NEEDS, RESOURCE_CHAINS, INSTITUTION_FINISHED_GOODS_DEMAND, INDUSTRY_WATER_NEEDS } from '../../src/data/goods/chains.js';
import { RESOURCE_DATA } from '../../src/data/goods/identity.js';
import { IMPORT_GOODS_BY_TIER, GOODS_MODIFIERS_BY_TIER, COMMODITY_CATEGORY_MAP } from '../../src/data/tradeGoodsData.js';
import { CHAIN_INPUTS } from '../../src/domain/facts/houseInputAtHand.js';
import { RUNS_ON_BOUGHT } from '../../src/domain/facts/houseKinds.js';
import { RESOURCE_SEMANTICS } from '../../src/domain/resourceSemantics.js';
import { GRAIN_TOP_UP } from '../../src/generators/economy/primaryTradeLists.js';
import { UPSTREAM_IMPORT_LABELS, NOT_CARRIED_NEEDS } from '../../src/data/supplyLineTables.js';

const ROOT = new URL('../../', import.meta.url).pathname;
const text = (rel) => readFileSync(join(ROOT, rel), 'utf8');
const fold = (s) => String(s).trim().toLowerCase();

// ── THE SOURCE READERS. A module-private table is read by its declaration (an object or array literal of strings); a
// literal the trade lists add inside a function is read as the string argument of its add( or push( calls there.
function block(src, decl, open = '{', close = '}') {
  const at = src.indexOf(decl);
  if (at < 0) throw new Error(`declaration not found: ${decl}`);
  const o = src.indexOf(open, at); let d = 0;
  for (let i = o; i < src.length; i++) { if (src[i] === open) d++; else if (src[i] === close && --d === 0) return src.slice(o, i + 1); }
  throw new Error(`unclosed: ${decl}`);
}
const literal = (src, decl, args = {}) => Function(...Object.keys(args), `return (${block(src, decl)});`)(...Object.values(args));
const strings = (s) => [...s.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)].map((m) => (m[1] ?? m[2]).replace(/\\'/g, "'"));
function fnText(src, decl) {
  const at = src.indexOf(decl);
  if (at < 0) throw new Error(`function not found: ${decl}`);
  const next = src.slice(at + decl.length).search(/\n(?:export |const |function |let )/);
  return src.slice(at, next < 0 ? undefined : at + decl.length + next);
}
const callArgs = (src, decl, callee) => [...fnText(src, decl).matchAll(new RegExp(`${callee}\\(\\s*('(?:[^'\\\\]|\\\\.)*'|"(?:[^"\\\\]|\\\\.)*")\\s*\\)`, 'g'))]
  .map((m) => m[1].slice(1, -1).replace(/\\'/g, "'"));

const CAC = text('src/generators/computeActiveChains.js');
const TG = text('src/generators/economy/tradeGoods.js');
const PTL = text('src/generators/economy/primaryTradeLists.js');
const FINE_ARMS_MAKERS = ['blacksmiths (', 'metalworker'];
const LINES = Object.values(SUPPLY_CHAIN_NEEDS).flatMap((n) => n.chains);
const SERVICE_MAP = block(CAC, 'const INSTITUTIONAL_SERVICE_MAP = [', '[', ']');
const serviceNames = [...SERVICE_MAP.matchAll(/(?:output|exportLabel)\s*:\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g)].map((m) => m[1].slice(1, -1).replace(/\\'/g, "'"));
const ABSTRACT_IMPORTS = strings(block(CAC, 'const ABSTRACT_IMPORTS = new Set(', '[', ']'));
/** THE GOODS RULED IN by the chair that no table of today names, each with the record's entry that rules it (closed). */
const RULED_IN = Object.freeze({ tallow: 'E-94 point 5 (c)' });

/** THE WALK: every table of today that names a good a line, a house, a ground or a trade list carries. */
const WALK = [
  ['SUPPLY_CHAIN_NEEDS: raw inputs', LINES.flatMap((c) => c.rawInputs || [])],
  ['SUPPLY_CHAIN_NEEDS: intermediate goods', LINES.flatMap((c) => c.intermediateGoods || [])],
  ['SUPPLY_CHAIN_NEEDS: outputs', LINES.flatMap((c) => [...(c.outputs || []), ...Object.values(c.outputsByResource || {}).flat()])],
  ['RESOURCE_DATA: commodities and trade goods', Object.values(RESOURCE_DATA).flatMap((r) => [...(r.commodities || []), ...(r.tradeGoods || [])])],
  ['RESOURCE_CHAINS: raw, intermediate and final', Object.values(RESOURCE_CHAINS).flatMap((r) => [r.rawResource, ...(r.intermediateGoods || []), ...(r.finalProducts || [])])],
  ['TRADE_DEPENDENCY_NEEDS: labels', Object.values(TRADE_DEPENDENCY_NEEDS).map((t) => t.label)],
  ['INDUSTRY_WATER_NEEDS: the good', Object.keys(INDUSTRY_WATER_NEEDS).length ? ['water'] : []],
  ['UPSTREAM_IMPORT_LABELS (data/supplyLineTables.js)', Object.values(UPSTREAM_IMPORT_LABELS)],
  ['NOT_CARRIED_NEEDS (data/supplyLineTables.js)', [...NOT_CARRIED_NEEDS]],
  ['the tier\'s rule (deriveImportsFromChains, imports.add)', callArgs(CAC, 'export function deriveImportsFromChains', 'imports\\.add')],
  ['ABSTRACT_IMPORTS (deriveImportsFromChains)', ABSTRACT_IMPORTS],
  ['INSTITUTION_FINISHED_GOODS_DEMAND: import labels', Object.values(INSTITUTION_FINISHED_GOODS_DEMAND).flatMap((r) => r.importLabels || [])],
  ['the necessities (tradeGoods.js :: deriveNecessityImports)', callArgs(TG, 'const deriveNecessityImports = ', 'needed\\.push')],
  ['the necessities (primaryTradeLists.js :: buildPrimaryTradeLists)', callArgs(PTL, 'export function buildPrimaryTradeLists', 'necessityImports\\.push')],
  ['GRAIN_TOP_UP', [GRAIN_TOP_UP]],
  ['IMPORT_GOODS_BY_TIER: names', Object.values(IMPORT_GOODS_BY_TIER).flatMap((t) => Object.values(t).flat().map((g) => g.name))],
  ['GOODS_MODIFIERS_BY_TIER: names', Object.values(GOODS_MODIFIERS_BY_TIER).flatMap((t) => Object.keys(t))],
  ['COMMODITY_CATEGORY_MAP: keys', Object.keys(COMMODITY_CATEGORY_MAP)],
  ['RESOURCE_SEMANTICS: shortage imports', Object.values(RESOURCE_SEMANTICS).map((r) => r.shortageImport).filter(Boolean)],
  ['GOOD_WORKING_HOUSES: goods', Object.keys(literal(CAC, 'const GOOD_WORKING_HOUSES = Object.freeze(', { FINE_ARMS_MAKERS }))],
  ['CHAIN_OUTPUT_INST_GATES: goods', Object.keys(literal(CAC, 'const CHAIN_OUTPUT_INST_GATES = ', { FINE_ARMS_MAKERS }))],
  ['RESOURCE_GOOD_INST_GATES: goods', Object.values(literal(CAC, 'const RESOURCE_GOOD_INST_GATES = ', { FINE_ARMS_MAKERS })).flatMap((g) => Object.keys(g))],
  ['INSTITUTIONAL_SERVICE_MAP: outputs and export labels', serviceNames],
  ['CHAIN_INPUTS: nouns', Object.values(CHAIN_INPUTS).map((c) => c.noun)],
  ['RUNS_ON_BOUGHT: goods', Object.values(RUNS_ON_BOUGHT)],
];
const WALKED = new Map();
for (const [table, names] of WALK) for (const n of names) if (n) { const k = fold(n); if (!WALKED.has(k)) WALKED.set(k, { name: n, tables: [] }); WALKED.get(k).tables.push(table); }

describe('supplyGoods: the walk is not vacuous', () => {
  test.each(WALK.map(([t, ns]) => [t, ns.filter(Boolean).length]))('%s yields names (%i)', (_t, n) => {
    expect(n).toBeGreaterThan(0);
  });
  test('the walk holds at least the 631 names it held when the table was written', () => {
    expect(WALKED.size).toBeGreaterThanOrEqual(631);
  });
});

describe('supplyGoods (a): every name of today\'s supply tables resolves', () => {
  test('no walked name resolves to nothing', () => {
    const missing = [...WALKED.values()].filter((w) => supplyGoodsOfName(w.name) === null).map((w) => `${w.name} [${w.tables.join('; ')}]`);
    expect(missing).toEqual([]);
  });
});

describe('supplyGoods (b): one good, or the list a name says, and never two entries', () => {
  const owners = new Map();
  for (const [key, g] of Object.entries(SUPPLY_GOODS)) for (const n of g.names) { const k = fold(n); owners.set(k, [...(owners.get(k) || []), key]); }
  for (const n of Object.keys(SUPPLY_COMPOUND_NAMES)) { const k = fold(n); owners.set(k, [...(owners.get(k) || []), `compound:${n}`]); }
  test('no name stands under two entries', () => {
    expect([...owners.entries()].filter(([, o]) => o.length > 1).map(([n, o]) => `${n}: ${o.join(', ')}`)).toEqual([]);
  });
  test('a name of an entry resolves to that entry alone', () => {
    for (const [key, g] of Object.entries(SUPPLY_GOODS)) for (const n of g.names) expect(supplyGoodsOfName(n), n).toEqual([key]);
  });
  test('a name that says several goods resolves to its written list, two goods or more, each an entry', () => {
    for (const [n, keys] of Object.entries(SUPPLY_COMPOUND_NAMES)) {
      expect(supplyGoodsOfName(n), n).toEqual(keys);
      expect(keys.length, n).toBeGreaterThanOrEqual(2);
      expect(new Set(keys).size, n).toBe(keys.length);
      for (const k of keys) expect(SUPPLY_GOODS[k], `${n} -> ${k}`).toBeDefined();
    }
  });
  test('every name the table holds is a name of today\'s tables (no invented name), but a good ruled in', () => {
    const held = [...Object.entries(SUPPLY_GOODS).filter(([k]) => !RULED_IN[k]).flatMap(([, g]) => g.names), ...Object.keys(SUPPLY_COMPOUND_NAMES)];
    expect(held.filter((n) => !WALKED.has(fold(n)))).toEqual([]);
  });
  test('a good ruled in is a good, names no walked name (else it needs no ruling), and cites its entry', () => {
    for (const [k, entry] of Object.entries(RULED_IN)) {
      expect(SUPPLY_GOODS[k], k).toBeDefined();
      expect(SUPPLY_GOODS[k].names.filter((n) => WALKED.has(fold(n))), k).toEqual([]);
      expect(entry, k).toMatch(/^E-\d+ point /);
    }
    expect(RULED_IN).toEqual({ tallow: 'E-94 point 5 (c)' });
    expect(SUPPLY_GOODS.tallow).toMatchObject({ name: 'Tallow', kind: 'raw', names: ['Tallow'] });
  });
});

describe('supplyGoods (c): letter for letter, case and outer spaces aside', () => {
  test('case and outer spaces aside', () => {
    expect(supplyGoodsOfName('  RAW HIDES ')).toEqual(['raw_hides']);
  });
  test('no plural struck or added, no part of a word, no bracket struck, no sign split', () => {
    const held = new Set([...Object.values(SUPPLY_GOODS).flatMap((g) => [g.name, ...g.names]), ...Object.keys(SUPPLY_COMPOUND_NAMES)].map(fold));
    const near = [];
    for (const n of held) for (const v of [`${n}s`, n.slice(0, -1), `${n} (local)`, n.split(' ')[0], `x${n}`]) if (!held.has(fold(v))) near.push(v);
    expect(near.filter((v) => supplyGoodsOfName(v) !== null)).toEqual([]);
    expect(supplyGoodsOfName('Iron')).toEqual(['bar_iron']);
    expect(supplyGoodsOfName('Iron +')).toBeNull();
  });
});

describe('supplyGoods (d): twins are one entry, two goods are never one', () => {
  test.each([
    ['Milled timber', 'Milled lumber'], ['Sea salt', 'Salt for preservation'], ['Toll income', 'Toll revenue'],
    ['Flour and meal', 'Milled flour'], ['Milled flour', 'flour'], ['Raw hides', 'animal hides'],
  ])('%s and %s are one good', (a, b) => {
    expect(supplyGoodsOfName(a)).toEqual(supplyGoodsOfName(b));
    expect(supplyGoodsOfName(a)).toHaveLength(1);
  });
  test.each([
    ['Raw hides', 'Tanned leather'], ['Tanned leather', 'Boots and shoes'], ['grain', 'flour'], ['flour', 'bread'],
    ['Iron ore', 'Refined iron'], ['timber', 'Sawn timber'], ['wool', 'cloth'], ['cloth', 'clothing'], ['Clay', 'pottery'],
  ])('%s and %s are two goods', (a, b) => {
    expect(supplyGoodsOfName(a)).not.toEqual(supplyGoodsOfName(b));
  });
});

describe('supplyGoods: the chair\'s changes of G1 (its ruling of 05:45 UTC on 2026-12-12)', () => {
  test('"Capital" is finance, never coin: "Capital + trade access" is finance and access to trade', () => {
    expect(supplyGoodsOfName('Capital + trade access')).toEqual(['finance', 'trade_access']);
  });
  test('"Replacement arms and basic equipment" answers to arms, and no separate good of military equipment stands', () => {
    expect(supplyGoodsOfName('Replacement arms and basic equipment')).toEqual(['arms']);
    expect(SUPPLY_GOODS.military_equipment).toBeUndefined();
  });
});

describe('supplyGoods: the kit labels, written out as the goods they name (the chair\'s ruling of 06:02 UTC on 2026-12-12)', () => {
  test.each([
    ['Alchemical reagents and scribal supplies', ['reagents', 'paper']],
    ['Alchemical reagents, rare minerals, and imported inks', ['reagents', 'rare_materials']],
    ['Alchemical reagents, rare minerals, inks, and binding materials (bulk)', ['reagents', 'rare_materials']],
    ['Rope, oakum, and rigging supplies', ['rope']],
    ['Cordage, canvas, and vessel-maintenance supplies', ['rope', 'canvas']],
    ['Cordage, tar, timber fittings, and bulk vessel supplies', ['rope', 'sawn_timber']],
    ['Incense, ritual oil, and vestment materials', ['incense', 'cloth']],
    ['Incense, ritual oil, sacred texts, and vestment cloth (bulk)', ['incense', 'books', 'cloth']],
    ['Silk, fine dyes, and imported cloth', ['fine_cloth', 'dyes', 'cloth']],
    ['Silk, fine dyes, exotic textiles, and finished luxury garments', ['fine_cloth', 'dyes', 'clothing']],
  ])('%s', (label, goods) => {
    expect(supplyGoodsOfName(label)).toEqual(goods);
  });
  test('the kit goods leave the list; religious supplies stays with its one name', () => {
    for (const k of ['arcane_supplies', 'ship_stores', 'fine_cloth_goods']) expect(SUPPLY_GOODS[k], k).toBeUndefined();
    expect(SUPPLY_GOODS.religious_supplies.names).toEqual(['religious items']);
  });
});

describe('supplyGoods (e): a class of goods is one entry', () => {
  test.each(['Luxury materials', 'Replacement arms and basic equipment', 'Luxury goods', 'Raw materials', 'Building materials', 'Foraged goods', 'Contraband goods', 'Manufactured goods', 'Trade goods'])('%s is one entry', (n) => {
    expect(supplyGoodsOfName(n)).toHaveLength(1);
  });
});

describe('supplyGoods (f): the 25 raw inputs that met no maker each have an entry', () => {
  test.each(['Eggs', 'Hops', 'Rope and cordage', 'Harbour capacity', 'Dockside access', 'Water power', 'Alluvial soil crops', 'Flood-fed grain', 'High-altitude wood', 'Fresh water', 'Oasis crops', 'Fine glass sand', 'Feathers', 'Sinew', 'Dyes', 'Beeswax', 'Rare spices and dyes', 'Pack animals', 'Trade traffic', 'Camel transport capacity', 'Pass control', 'Strategic chokepoint', 'Official proclamations', 'War captives', 'Debt bondage'])('%s', (n) => {
    expect(supplyGoodsOfName(n)).not.toBeNull();
  });
});

describe('supplyGoods (g): the printed name', () => {
  test.each(Object.entries(SUPPLY_GOODS).map(([k, g]) => [k, g.name]))('%s prints "%s"', (_k, name) => {
    expect(name).toBe(name.trim());
    expect(name.length, 'the printed name').toBeGreaterThan(0);
    expect(name).not.toMatch(/\band\b|[()+/&,]/); // anchored: the line above proves name holds a printed name to be searched
    expect(name[0]).toBe(name[0].toUpperCase());
    expect(name.slice(1)).toBe(name.slice(1).toLowerCase());
  });
});

describe('supplyGoods: the entry and its kind', () => {
  test('the kinds are the five, and trade carries three of them', () => {
    expect(SUPPLY_GOOD_KINDS).toEqual(['raw', 'worked', 'finished', 'service', 'condition']);
    expect(CARRIED_KINDS).toEqual(['raw', 'worked', 'finished']);
  });
  test('every entry has a lasting key, the closed fields and a kind', () => {
    for (const [key, g] of Object.entries(SUPPLY_GOODS)) {
      expect(key).toMatch(/^[a-z][a-z0-9_]*$/);
      expect(Object.keys(g).filter((f) => !['class', 'reach', 'farRoad'].includes(f)).sort(), key).toEqual(['kind', 'name', 'names']);
      expect(SUPPLY_GOOD_KINDS, key).toContain(g.kind);
      expect(Object.isFrozen(g) && Object.isFrozen(g.names), key).toBe(true);
    }
    expect(Object.isFrozen(SUPPLY_GOODS) && Object.isFrozen(SUPPLY_COMPOUND_NAMES)).toBe(true);
  });
});

describe('supplyGoods (i): the marks, as ruled (the chair\'s ruling of batch 1, 06:49 UTC on 2026-12-12)', () => {
  const CLASSES = ['building_materials', 'food', 'foraged_goods', 'fuel', 'luxury_goods', 'luxury_materials', 'manufactured_goods', 'produce', 'provisions', 'rare_materials', 'raw_materials', 'religious_supplies', 'trade_goods'];
  const ROAD = ['finance', 'governance', 'healing', 'information', 'justice', 'transport'];
  test('class: true on exactly the thirteen, each a carried kind, and never false', () => {
    expect(Object.keys(SUPPLY_GOODS).filter((k) => 'class' in SUPPLY_GOODS[k]).sort()).toEqual(CLASSES);
    for (const k of CLASSES) { expect(SUPPLY_GOODS[k].class, k).toBe(true); expect(CARRIED_KINDS, k).toContain(SUPPLY_GOODS[k].kind); }
  });
  test('reach on every service and on nothing else; road on exactly the six', () => {
    for (const [k, g] of Object.entries(SUPPLY_GOODS)) {
      if (g.kind === 'service') expect(['here', 'road'], k).toContain(g.reach);
      else expect('reach' in g, k).toBe(false);
    }
    expect(Object.keys(SUPPLY_GOODS).filter((k) => SUPPLY_GOODS[k].reach === 'road').sort()).toEqual(ROAD);
  });
  test('LIST W (the chair, 16:48 UTC; refined precious metals the seventh, 17:10 UTC; spices the eighth, 18:01 UTC): farRoad: true on exactly the eight goods of the far road, each carried and no class, and never false', () => {
    const FAR = ['dyes', 'enslaved_people', 'fine_cloth', 'incense', 'pack_animals', 'paper', 'precious_metals', 'spices'];
    expect(Object.keys(SUPPLY_GOODS).filter((k) => 'farRoad' in SUPPLY_GOODS[k]).sort()).toEqual(FAR);
    for (const k of FAR) { expect(SUPPLY_GOODS[k].farRoad, k).toBe(true); expect(CARRIED_KINDS, k).toContain(SUPPLY_GOODS[k].kind); expect(SUPPLY_GOODS[k].class, k).toBeUndefined(); }
  });
});

describe('supplyGoods: the arm on the look\'s move of the supply lines\' tables (E-89 point 4)', () => {
  test('each of the six needs that cannot be carried resolves, and to conditions only', () => {
    expect(NOT_CARRIED_NEEDS.size).toBe(6);
    for (const n of NOT_CARRIED_NEEDS) {
      const keys = supplyGoodsOfName(n);
      expect(keys, n).not.toBeNull();
      for (const k of keys) expect(SUPPLY_GOODS[k].kind, `${n} -> ${k}`).toBe('condition');
    }
  });
  test('each of the thirteen labels a line buys for a missing feeder resolves by its exact name', () => {
    expect(Object.keys(UPSTREAM_IMPORT_LABELS)).toHaveLength(13);
    for (const label of Object.values(UPSTREAM_IMPORT_LABELS)) expect(supplyGoodsOfName(label), label).not.toBeNull();
  });
  test('the five labels of access to trade are held by the walk, each a name of access to trade', () => {
    for (const n of ['Trade access', 'Trade access + grain', 'Trade access + commodities', 'Trade access + harbour', 'Trade route access']) {
      expect(WALKED.has(fold(n)), n).toBe(true);
      expect(supplyGoodsOfName(n), n).toContain('trade_access');
    }
  });
});

/** RE-AIMED 2026-12-25: the four readers the economy of 2026-12-24 and 2026-12-25 brought, each by its commit and what it asks. */
const NEWER_READERS = Object.freeze({
  'src/data/townOffers.js': '25322c462b: whether a name is a carried good, so a ware and no service',
  'src/domain/display/priceMoves.js': 'a1f449e8ce: the printed name of a ware whose price moved',
  'src/domain/facts/passingHere.js': 'e9df6d86eb: whether a ware that passes through is the good a maker chose',
  'src/generators/economy/goodsAtSeam.js': '1a13ff4fb1: the account of goods asked at the birth',
});
describe('supplyGoods (h): read by nothing under src but the recipes\' table, the account (unit T), the rumours and the four named readers', () => {
  // THE RUMOURS (RUMORS 1, 2026-12-13): domain/rumors/townRumors.js reads SUPPLY_FACTION_WANTS alone, to leave out a want whose
  // label names no carried good or an enslaved person; it reads no other export of the table and writes nothing.
  test('no file under src imports the table but src/data/supplyRecipes.js, src/domain/rumors/townRumors.js, the four named readers and files under src/domain/supply/', () => {
    const readers = [];
    const walk = (dir) => { for (const e of readdirSync(dir)) { const p = join(dir, e); if (statSync(p).isDirectory()) walk(p); else if (/\.(m?jsx?|tsx?)$/.test(e) && /supplyGoods(\.js)?['"]/.test(readFileSync(p, 'utf8'))) readers.push(relative(ROOT, p)); } };
    walk(join(ROOT, 'src'));
    expect(readers.filter((r) => r !== 'src/data/supplyGoods.js' && r !== 'src/data/supplyRecipes.js' && r !== 'src/domain/rumors/townRumors.js' && !r.startsWith('src/domain/supply/')).sort()).toEqual(Object.keys(NEWER_READERS).sort());
    expect(/import \{([^}]*)\} from '[^']*supplyGoods\.js'/.exec(readFileSync(join(ROOT, 'src/domain/rumors/townRumors.js'), 'utf8'))?.[1].trim()).toBe('SUPPLY_FACTION_WANTS');
  });
});

/** THE CULTURE PACKS' SLOTS, read as text from the engine's own table (it is not exported): label -> ['category/culture#n']. */
const packSlots = () => {
  const src = readFileSync(join(ROOT, 'src/generators/demandProfile.js'), 'utf8');
  const body = src.slice(src.indexOf('const FACTION_DEMAND'), src.indexOf('// ── Supply chain suppression'));
  const slots = new Map();
  let cat = null;
  for (const line of body.split('\n')) {
    const c = /^ {2}(\w+): \{/.exec(line);
    if (c) { cat = c[1]; continue; }
    const m = /^ {4}(\w+):\s*\[\[(.*)\]\],/.exec(line);
    if (m) [...m[2].matchAll(/'([^']*)'/g)].forEach((x, i) => { if (!slots.has(x[1])) slots.set(x[1], []); slots.get(x[1]).push(`${cat}/${m[1]}#${i + 1}`); });
  }
  return slots;
};

describe('supplyGoods: LIST P, THE CULTURE PACKS\' WANTS (E-115 point 3 (j); the chair\'s rulings of 18:01 and 18:28 UTC)', () => {
  // RE-AIMED (CULTURES WIRE 1, 2026-12-21): two cultures more, 31 slots and 28 labels more: 195 labels to 223, 198 slots to 229
  test('one entry a label of the packs, exactly the 223 the engine writes (229 slots), each a frozen list of carried goods of the table, no class', () => {
    const slots = packSlots();
    expect([...slots.values()].reduce((n, s) => n + s.length, 0)).toBe(229);
    expect(slots.size).toBe(223);
    expect(Object.keys(SUPPLY_FACTION_WANTS).sort()).toEqual([...slots.keys()].sort());
    expect(Object.isFrozen(SUPPLY_FACTION_WANTS)).toBe(true);
    for (const [label, goods] of Object.entries(SUPPLY_FACTION_WANTS)) {
      expect(Object.isFrozen(goods), label).toBe(true);
      expect(new Set(goods).size, label).toBe(goods.length);
      for (const g of goods) { expect(CARRIED_KINDS, `${label}: ${g}`).toContain(SUPPLY_GOODS[g]?.kind); expect(SUPPLY_GOODS[g].class, `${label}: ${g}`).toBeUndefined(); }
    }
  });
  test('(b2) THE WHOLE CRIMINAL CATEGORY GOES: every label of a criminal slot wants nothing; 167 labels want, 56 go', () => {
    const slots = packSlots();
    for (const [label, where] of slots) if (where.some((w) => w.startsWith('criminal/'))) expect(SUPPLY_FACTION_WANTS[label], label).toEqual([]);
    expect([...slots.values()].filter((w) => w.every((x) => x.startsWith('criminal/'))).length).toBe(37); // the two cultures' four with them
    expect(Object.values(SUPPLY_FACTION_WANTS).filter((g) => g.length > 0).length).toBe(167);
  });
  test('(d) the three amended rows; (b) spices of the far road and the forged papers gone', () => {
    expect(SUPPLY_FACTION_WANTS['Dried and salted provisions']).toEqual(['meat', 'salted_fish']);
    expect(SUPPLY_FACTION_WANTS['Rubber and copal resin']).toEqual(['incense']);
    expect(SUPPLY_FACTION_WANTS['Rare mistletoe and bark']).toEqual(['ritual_components', 'herbs']);
    expect(SUPPLY_FACTION_WANTS['Copal and rubber for sealing']).toEqual([]);
    expect(SUPPLY_FACTION_WANTS['Spices and rare aromatics']).toEqual(['spices']);
    expect(SUPPLY_FACTION_WANTS['Forged documents']).toEqual([]);
  });
});
