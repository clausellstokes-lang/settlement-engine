/**
 * supplyRecipes.test.js: THE RECIPES OF SUPPLY (SUPPLY 1, G2a; the chair's rulings E-83 point 6 (b), E-89 and its ruling
 * of 05:45 UTC on 2026-12-12). The arms of the shape, the requirements R1 to R10 as they apply to the table's own recipes:
 *   R1   a house needs all of its needs, three at most; R2 a need is met by any one of its goods (a list, in order);
 *   R3   a house makes one or more goods or services, or says why not in a ruling sentence;
 *   R4   a house may do another's work, by catalogue id, never its own;
 *   R5   a ground stands in for the grounds today's lines let it stand in for, and for no other;
 *   R6   no source is written: the entry's fields are exactly the closed set, and nothing is named a source;
 *   R8   what a house takes and gives is derived (takesOf, givesOf); an empty need or make carries its ruling;
 *   R9   every good a recipe or a ground names is a good of src/data/supplyGoods.js, by its key;
 *   R10  `tables` or `ruled`; every `tables` recipe stands in this file's TABLE OF PROOFS, each fact re-read from its row
 *        (a row naming the house exactly or by id: E-89 point 6), and a `ruled` one carries its ruling.
 * And: every house of the catalogue has one entry or stands on the owed list, never both; the owed list may only shrink;
 * ids of a family that do not differ share one written recipe; the table is read by nothing under src.
 * OWED TO G2b's COMMIT: the owner's seven cases, each a hand-built arm on the two tables alone.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { SUPPLY_RECIPES, SUPPLY_GROUNDS, SUPPLY_RECIPES_OWED, takesOf, givesOf } from '../../src/data/supplyRecipes.js';
import { SUPPLY_GOODS, supplyGoodsOfName } from '../../src/data/supplyGoods.js';
import { institutionalCatalog, INSTITUTION_TIERS, INSTITUTION_FAMILIES, catalogIdForName } from '../../src/data/institutionalCatalog.js';
import { RESOURCE_DATA } from '../../src/data/goods/identity.js';
import { SUPPLY_CHAIN_NEEDS, RESOURCE_CHAINS } from '../../src/data/goods/chains.js';
import { resourceKeyForLabel } from '../../src/domain/resourceSemantics.js';

const ROOT = new URL('../../', import.meta.url).pathname;
const CATALOGUE = new Set();
for (const t of INSTITUTION_TIERS) for (const rows of Object.values(institutionalCatalog[t])) for (const n of Object.keys(rows)) CATALOGUE.add(catalogIdForName(n));
const ENTRIES = Object.entries(SUPPLY_RECIPES);
/** The owed list's length when G2a was written: a ceiling that may only fall. */
const OWED_CEILING = 281;

/** THE TABLE OF PROOFS: for each `tables` recipe, the rows its facts rest on, each re-read here. */
const PROOFS = {
  glassblower: () => {
    const chain = RESOURCE_CHAINS.sand;
    expect(chain.processingInstitutions).toEqual(['Glassblower']); // its only processor, by its exact name
    expect(catalogIdForName('Glassblower')).toBe('glassblower');
    expect(supplyGoodsOfName(chain.rawResource)).toEqual(SUPPLY_RECIPES.glassblower.needs[0]);
    expect(chain.finalProducts.flatMap((p) => supplyGoodsOfName(p))).toEqual(SUPPLY_RECIPES.glassblower.makes);
  },
};

describe('supplyRecipes: one entry a house of the catalogue, or the owed list', () => {
  test('every catalogue id has an entry or stands on the owed list, and never both', () => {
    const owed = new Set(SUPPLY_RECIPES_OWED);
    expect([...CATALOGUE].filter((id) => !SUPPLY_RECIPES[id] && !owed.has(id))).toEqual([]);
    expect(ENTRIES.map(([id]) => id).filter((id) => owed.has(id))).toEqual([]);
  });
  test('every key is a catalogue id; the owed list holds no stranger and no repeat', () => {
    expect(ENTRIES.map(([id]) => id).filter((id) => !CATALOGUE.has(id))).toEqual([]);
    expect(SUPPLY_RECIPES_OWED.filter((id) => !CATALOGUE.has(id))).toEqual([]);
    expect(new Set(SUPPLY_RECIPES_OWED).size).toBe(SUPPLY_RECIPES_OWED.length);
  });
  test(`the owed list may only shrink (ceiling ${OWED_CEILING})`, () => {
    expect(SUPPLY_RECIPES_OWED.length).toBeLessThanOrEqual(OWED_CEILING);
  });
});

describe('supplyRecipes: the shape of a recipe (R1 to R4, R6, R8 to R10)', () => {
  test.each(ENTRIES)('%s', (id, r) => {
    const fields = Object.keys(r).sort();
    expect(fields.filter((f) => f !== 'ruling'), 'R6: exactly the closed fields, no source').toEqual(['doesWorkOf', 'facts', 'makes', 'needs']);
    expect(Object.isFrozen(r) && Object.isFrozen(r.needs) && Object.isFrozen(r.makes) && Object.isFrozen(r.doesWorkOf)).toBe(true);
    expect(r.needs.length, 'R1: three needs at most').toBeLessThanOrEqual(3);
    for (const need of r.needs) {
      expect(need.length, 'R2: a need names at least one good').toBeGreaterThan(0);
      expect(new Set(need).size, 'R2: no good twice in a need').toBe(need.length);
      for (const g of need) expect(SUPPLY_GOODS[g], `R9: ${g}`).toBeDefined();
    }
    for (const g of r.makes) expect(SUPPLY_GOODS[g], `R9: ${g}`).toBeDefined();
    for (const w of r.doesWorkOf) { expect(CATALOGUE.has(w), `R4: ${w}`).toBe(true); expect(w).not.toBe(id); }
    expect(['tables', 'ruled'], 'R10').toContain(r.facts);
    if (r.facts === 'ruled' || r.needs.length === 0 || r.makes.length === 0) {
      expect(typeof r.ruling === 'string' && r.ruling.trim().length > 0, 'R8, R10: its ruling sentence').toBe(true);
    }
    if (r.facts === 'tables') { expect(PROOFS[id], 'R10: a `tables` recipe stands in the table of proofs').toBeTypeOf('function'); PROOFS[id](); }
  });
});

describe('supplyRecipes: takes and gives are derived (R8)', () => {
  const g = (makes, needs = []) => givesOf({ needs, makes, doesWorkOf: [], facts: 'ruled', ruling: 'x' });
  test('takesOf reads the needs', () => {
    expect(takesOf({ needs: [], makes: [], doesWorkOf: [], facts: 'ruled' })).toBe('none');
    expect(takesOf({ needs: [['grain']], makes: [], doesWorkOf: [], facts: 'ruled' })).toBe('supply');
  });
  test('givesOf reads the kinds of what is made', () => {
    expect(g([])).toBe('nothing');
    expect(g(['flour', 'bread'])).toBe('carried');
    expect(g(['defence'])).toBe('service');
    expect(g(['fresh_water'])).toBe('condition');
    expect(g(['flour', 'defence'])).toBe('mixed');
    expect(givesOf(SUPPLY_RECIPES.glassblower)).toBe('carried');
  });
});

describe('supplyRecipes: ids of a family that do not differ share one written recipe', () => {
  test('two equal recipes of one family are one object', () => {
    const breaches = [];
    for (const fam of INSTITUTION_FAMILIES) {
      const ids = [...new Set(Object.keys(fam.at).map((t) => catalogIdForName(fam.at[t].name || fam.shared?.name)))].filter((id) => SUPPLY_RECIPES[id]);
      for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
        const a = SUPPLY_RECIPES[ids[i]], b = SUPPLY_RECIPES[ids[j]];
        if (a !== b && JSON.stringify(a) === JSON.stringify(b)) breaches.push(`${ids[i]} = ${ids[j]}`);
      }
    }
    expect(breaches).toEqual([]);
  });
});

describe('supplyRecipes: the grounds (R5, R9)', () => {
  test('one entry a ground of RESOURCE_DATA, the closed fields, every good a good of the table', () => {
    expect(Object.keys(SUPPLY_GROUNDS).sort()).toEqual(Object.keys(RESOURCE_DATA).sort());
    for (const [k, gr] of Object.entries(SUPPLY_GROUNDS)) {
      expect(Object.keys(gr).sort(), k).toEqual(['gives', 'standsInFor']);
      for (const g of gr.gives) expect(SUPPLY_GOODS[g], `${k}: ${g}`).toBeDefined();
      for (const s of gr.standsInFor) { expect(RESOURCE_DATA[s], `${k}: ${s}`).toBeDefined(); expect(s).not.toBe(k); }
    }
  });
  test('a ground stands in for exactly the grounds the lines let it stand in for (SUPPLY_CHAIN_NEEDS :: resourceSubstitutes)', () => {
    const want = Object.fromEntries(Object.keys(RESOURCE_DATA).map((k) => [k, new Set()]));
    for (const need of Object.values(SUPPLY_CHAIN_NEEDS)) for (const c of need.chains) for (const sub of c.resourceSubstitutes || []) {
      const wanted = resourceKeyForLabel(c.resource), standIn = resourceKeyForLabel(sub);
      expect(wanted && standIn, `${c.id}: ${sub}`).toBeTruthy();
      want[standIn].add(wanted);
    }
    for (const [k, gr] of Object.entries(SUPPLY_GROUNDS)) expect([...gr.standsInFor].sort(), k).toEqual([...want[k]].sort());
  });
});

describe('supplyRecipes: read by nothing under src, and it reads only the goods', () => {
  test('no file under src imports the recipes', () => {
    const readers = [];
    const walk = (dir) => { for (const e of readdirSync(dir)) { const p = join(dir, e); if (statSync(p).isDirectory()) walk(p); else if (/\.(m?jsx?|tsx?)$/.test(e) && /supplyRecipes(\.js)?['"]/.test(readFileSync(p, 'utf8'))) readers.push(relative(ROOT, p)); } };
    walk(join(ROOT, 'src'));
    expect(readers.filter((r) => r !== 'src/data/supplyRecipes.js')).toEqual([]);
  });
  test('the recipes import the goods and nothing else', () => {
    const src = readFileSync(join(ROOT, 'src/data/supplyRecipes.js'), 'utf8');
    expect([...src.matchAll(/^import .* from '([^']+)';$/gm)].map((m) => m[1])).toEqual(['./supplyGoods.js']);
  });
});
