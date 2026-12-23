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
 * ids of a family that do not differ share one written recipe; the table is read by nothing under src but the account
 * under src/domain/supply/ (the chair's unit T, 07:58 UTC on 2026-12-12).
 * G2b BATCH 1 (SUPPLY 2; the chair's ruling E-94 point 5): `wins`, `uses`, `tradeHouse` (and, by the K-rulings of
 * 09:03 UTC on 2026-12-12, `deposit` and `ownUse`, each true or absent, `deposit` only beside `wins`); no recipe or ground names a
 * class; no house needs or uses what it makes; a house of trade gives a service and takes no carried good; no house of
 * crime makes a carried good; the four stand-in pairs that share no good removed; the facts of the place that give a
 * condition (SUPPLY_PLACE_GIVES); and THE OWNER'S SEVEN CASES, each a hand-built town worked on the two tables alone:
 * a need's sources are derived by the goods (the grounds' gives, the houses' makes and what a winner wins, the place's
 * facts for a condition; else trade where the good is carried and the road is open; else the house is short).
 */
import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { SUPPLY_RECIPES, SUPPLY_GROUNDS, SUPPLY_RECIPES_OWED, SUPPLY_PLACE_GIVES, takesOf, givesOf } from '../../src/data/supplyRecipes.js';
import { SUPPLY_GOODS, CARRIED_KINDS, supplyGoodsOfName, SUPPLY_FACTION_WANTS } from '../../src/data/supplyGoods.js';
import { institutionalCatalog, INSTITUTION_TIERS, INSTITUTION_FAMILIES, catalogIdForName } from '../../src/data/institutionalCatalog.js';
import { LAND_GIVERS } from '../../src/data/geographyData.js';
import { RESOURCE_DATA } from '../../src/data/goods/identity.js';
import { SUPPLY_CHAIN_NEEDS, RESOURCE_CHAINS } from '../../src/data/goods/chains.js';
import { resourceKeyForLabel } from '../../src/domain/resourceSemantics.js';
import { HOUSEHOLD_NEEDS } from '../../src/domain/supply/supplyAccount.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const ROOT = new URL('../../', import.meta.url).pathname;
const CATALOGUE = new Set();
for (const t of INSTITUTION_TIERS) for (const rows of Object.values(institutionalCatalog[t])) for (const n of Object.keys(rows)) CATALOGUE.add(catalogIdForName(n));
const ENTRIES = Object.entries(SUPPLY_RECIPES);
/** The owed list's ceiling, lowered by each ruled build (G2a 281; G2b batch 1, E-94 point 5: 192; G2b batch 2: 0). */
const OWED_CEILING = 0;
/** The stand-in pairs the lines name whose grounds share no good, removed by E-94 point 5: [stands in, stood in for]. */
const STANDIN_REMOVED = [['coal_deposits', 'iron_deposits'], ['date_palms', 'grain_fields'], ['gemstone_deposits', 'precious_metals'], ['stone_quarry', 'iron_deposits']];
const isClass = (g) => SUPPLY_GOODS[g]?.class === true;
const carried = (g) => CARRIED_KINDS.includes(SUPPLY_GOODS[g]?.kind);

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
  // JOIN CURES 1 unit 3 (2026-12-13; N-60 point 1 (c), the lighting contract's each-family park debt, its ceiling not raised):
  // the rows run in one parameterless test, every recipe through collectSeedFailures, so the file is credited. No assertion moved.
  test('every recipe, each by its id', () => {
    const failures = collectSeedFailures(ENTRIES, ([id, r]) => {
      const fields = Object.keys(r).sort();
      expect(fields.filter((f) => !['ruling', 'wins', 'uses', 'tradeHouse', 'deposit', 'ownUse', 'wants', 'toOrder'].includes(f)), 'R6: exactly the closed fields, no source').toEqual(['doesWorkOf', 'facts', 'makes', 'needs']);
      if ('deposit' in r) { expect(r.deposit, 'deposit: true or absent').toBe(true); expect((r.wins ?? []).length, 'deposit only with wins').toBeGreaterThan(0); }
      if ('ownUse' in r) expect(r.ownUse, 'ownUse: true or absent').toBe(true);
      if ('toOrder' in r) { expect(r.toOrder.length, 'toOrder: one good at least').toBeGreaterThan(0); expect(Object.isFrozen(r.toOrder)).toBe(true); for (const g of r.toOrder) { expect(carried(g), `toOrder: ${g} carried`).toBe(true); expect(r.makes, `toOrder: ${g} not also its trade`).not.toContain(g); } } // anchored: the clauses before it prove g is a carried good the recipe holds to order
      const wants = r.wants ?? [];
      expect(wants.length, 'three wants at most').toBeLessThanOrEqual(3);
      for (const w of wants) { expect(w.length).toBeGreaterThan(0); for (const g of w) expect(SUPPLY_GOODS[g], `want: ${g}`).toBeDefined(); }
      if ('wants' in r) expect(Object.isFrozen(r.wants) && r.wants.every(Object.isFrozen)).toBe(true);
      expect(Object.isFrozen(r) && Object.isFrozen(r.needs) && Object.isFrozen(r.makes) && Object.isFrozen(r.doesWorkOf)).toBe(true);
      const wins = r.wins ?? [], uses = r.uses ?? [];
      expect(r.needs.length + (wins.length ? 1 : 0), 'R1: three needs at most, winning a ground counting as one').toBeLessThanOrEqual(3);
      expect(uses.length, 'three uses at most').toBeLessThanOrEqual(3);
      for (const u of uses) { expect(u.length).toBeGreaterThan(0); for (const g of u) expect(SUPPLY_GOODS[g], `use: ${g}`).toBeDefined(); }
      if ('wins' in r) { expect(wins.length).toBeGreaterThan(0); expect(Object.isFrozen(r.wins)).toBe(true); for (const w of wins) expect(SUPPLY_GROUNDS[w], `wins: ${w}`).toBeDefined(); }
      if ('uses' in r) expect(Object.isFrozen(r.uses) && r.uses.every(Object.isFrozen)).toBe(true);
      if ('tradeHouse' in r) expect(r.tradeHouse).toBe(true);
      for (const need of r.needs) {
        expect(need.length, 'R2: a need names at least one good').toBeGreaterThan(0);
        expect(new Set(need).size, 'R2: no good twice in a need').toBe(need.length);
        for (const g of need) expect(SUPPLY_GOODS[g], `R9: ${g}`).toBeDefined();
      }
      for (const g of r.makes) expect(SUPPLY_GOODS[g], `R9: ${g}`).toBeDefined();
      for (const w of r.doesWorkOf) { expect(CATALOGUE.has(w), `R4: ${w}`).toBe(true); expect(w).not.toBe(id); }
      expect(['tables', 'ruled'], 'R10').toContain(r.facts);
      if (r.facts === 'ruled' || (r.needs.length === 0 && wins.length === 0) || (r.makes.length === 0 && wins.length === 0)) {
        expect(typeof r.ruling === 'string' && r.ruling.trim().length > 0, 'R8, R10: its ruling sentence').toBe(true);
      }
      if (r.facts === 'tables') { expect(PROOFS[id], 'R10: a `tables` recipe stands in the table of proofs').toBeTypeOf('function'); PROOFS[id](); }
    });
    expectNoSeedFailures(failures, 'the shape of every recipe (R1 to R4, R6, R8 to R10)');
  });
});

describe('supplyRecipes: the rulings of G2b batch 1 (E-94 point 5)', () => {
  test('no recipe names a class, in a need, a use or what it makes; no ground gives one', () => {
    const named = [];
    for (const [id, r] of ENTRIES) for (const g of [...r.needs.flat(), ...(r.uses ?? []).flat(), ...(r.wants ?? []).flat(), ...r.makes]) if (isClass(g)) named.push(`${id}: ${g}`);
    for (const [k, gr] of Object.entries(SUPPLY_GROUNDS)) for (const g of gr.gives) if (isClass(g)) named.push(`ground ${k}: ${g}`);
    expect(named).toEqual([]);
  });
  test('no house needs or uses what it makes', () => {
    const own = [];
    for (const [id, r] of ENTRIES) for (const g of [...r.needs.flat(), ...(r.uses ?? []).flat(), ...(r.wants ?? []).flat()]) if (r.makes.includes(g) || (r.toOrder ?? []).includes(g)) own.push(`${id}: ${g}`);
    expect(own).toEqual([]);
  });
  test('a house of trade gives a service only and takes no good of the trade (the caravanserai\'s fodder is its own, ruled)', () => {
    const carriedNeeds = {};
    for (const [id, r] of ENTRIES.filter(([, x]) => x.tradeHouse)) {
      expect(r.makes.length, id).toBeGreaterThan(0);
      for (const g of r.makes) expect(SUPPLY_GOODS[g].kind, `${id}: ${g}`).toBe('service');
      const c = r.needs.flat().filter(carried); if (c.length) carriedNeeds[id] = c;
    }
    expect(carriedNeeds).toEqual({ caravanserai: ['animal_feed', 'grain'] });
    expect(ENTRIES.filter(([, x]) => x.tradeHouse).length).toBeGreaterThan(0);
  });
  test('a house that wins a ground lists none of that ground\'s goods as made: it makes them by derivation (rule of 06:59 UTC)', () => {
    const listed = [];
    for (const [id, r] of ENTRIES) for (const w of r.wins ?? []) for (const g of r.makes) if (SUPPLY_GROUNDS[w].gives.includes(g)) listed.push(`${id}: ${g} of ${w}`);
    expect(listed).toEqual([]);
    expect(ENTRIES.filter(([, r]) => r.wins).length).toBeGreaterThan(1);
  });
  test('no recipe makes a paper of an office or money: assay certificates, bond papers, way-bills, coins (unit T)', () => {
    expect(ENTRIES.filter(([, r]) => r.makes.some((g) => ['assay_certificates', 'bond_papers', 'way_bills', 'coins'].includes(g))).map(([id]) => id)).toEqual([]);
    expect(SUPPLY_RECIPES.assay_office.makes).toEqual(['finance']);
  });
  test('the K-rulings (09:03 UTC on 2026-12-12): K1 the mills\' water power a use; K2 four deposits, the beekeeper wins; K3 the external mill\'s own use', () => {
    expect(SUPPLY_RECIPES.mills_2_5.needs).toEqual([['grain']]);
    expect(SUPPLY_RECIPES.mills_2_5.uses).toEqual([['water_power']]);
    expect(ENTRIES.filter(([, r]) => r.deposit).map(([id]) => id).sort()).toEqual(['mine', 'mine_open_cast', 'salt_works', 'stone_quarry']);
    expect(SUPPLY_RECIPES.beekeeper).toMatchObject({ wins: ['foraging_areas', 'ancient_grove', 'marshlands'], needs: [], makes: ['beeswax'] }); // list G: beeswax its own
    expect(ENTRIES.filter(([, r]) => r.ownUse).map(([id]) => id)).toEqual(['access_to_external_mill']);
  });
  test('K5 (10:07 UTC): the houses of prayer want candles and incense, two lists; every other house that wants is one of K\'s rows', () => {
    const PRAYER = ['cathedral_10_000_only', 'great_cathedral', 'major_monasteries_5_10', 'monastery_or_friary', 'multiple_monasteries', 'parish_church', 'parish_churches_10_30', 'parish_churches_2_5', 'parish_churches_50_100', 'priest_resident'];
    const wanting = ENTRIES.filter(([, r]) => r.wants).map(([id]) => id).sort();
    expect(wanting).toEqual([...PRAYER, ...Object.keys(K_WANTS)].sort());
    for (const id of PRAYER) { expect(SUPPLY_RECIPES[id].wants, id).toEqual([['candles'], ['incense']]); expect((SUPPLY_RECIPES[id].uses ?? []).flat(), id).not.toContain('candles'); } // anchored: the clause before it proves the candles stand in the recipe, as a want
  });
  test('no house of crime makes a carried good', () => {
    expect(ENTRIES.filter(([, r]) => r.makes.includes('crime') && r.makes.some(carried)).map(([id]) => id)).toEqual([]);
  });
  test('the place\'s facts give conditions, and a carried good only where the engine\'s LAND_GIVERS gives it by a route (unit F: fish), each fact of a closed form', () => {
    for (const [c, facts] of Object.entries(SUPPLY_PLACE_GIVES)) {
      if (SUPPLY_GOODS[c]?.kind !== 'condition') expect(facts, c).toEqual((LAND_GIVERS[c]?.routes ?? ['(no route of LAND_GIVERS)']).map((r) => `route:${r}`));
      for (const f of facts) expect(f, c).toMatch(/^(water:(river|coast)|route:(road|river|port|crossroads)|terrain:[a-z_]+)$/);
    }
    expect(Object.keys(SUPPLY_PLACE_GIVES).filter((c) => SUPPLY_GOODS[c]?.kind !== 'condition')).toEqual(['fish']);
    expect(SUPPLY_PLACE_GIVES.fish).toEqual(['route:port', 'route:river']);
  });
  test('UNIT L (the chair, 10:54 UTC): the ley line is a use of the six houses of magic that held it as a need, and no house needs it', () => {
    const MAGIC = ['academy_of_magic', 'mages_district', 'mages_guild', 'planar_embassy', 'teleportation_circle', 'wizard_s_tower'];
    expect(ENTRIES.filter(([, r]) => (r.uses ?? []).flat().includes('ley_line')).map(([id]) => id).sort()).toEqual(MAGIC);
    expect(ENTRIES.filter(([, r]) => r.needs.flat().includes('ley_line')).map(([id]) => id)).toEqual([]);
    for (const id of MAGIC) expect(SUPPLY_RECIPES[id].uses, id).toContainEqual(['ley_line']);
  });
});

/** UNIT K'S ROWS (E-107 point 2 (c) to (g)): the wants of the engine's consumers of finished goods, by catalogue id. */
const K_WANTS = {
  warden_s_lodge: [['arms', 'bows']],
  adventurers_charter_hall: [['arms', 'bows', 'fine_arms']],
  multiple_adventurers_guilds: [['arms', 'bows', 'fine_arms']],
  small_hospital: [['candles'], ['incense']],
  major_hospital: [['candles'], ['incense']],
  hospital_network: [['candles'], ['incense']],
  docks_port_facilities: [['rope']],
  barge_and_river_transport_company: [['rope']],
  river_ferry: [['rope']],
  shipyard: [['rope'], ['canvas']],
  opera_house: [['cloth', 'fine_cloth']],
  theaters: [['cloth', 'fine_cloth']],
  multiple_theaters: [['cloth', 'fine_cloth']],
  bardic_college: [['clothing']],
  alchemist_shop: [['reagents']],
  alchemist_quarter: [['sulfur', 'alum', 'mineral_salts']],
  academy_of_magic: [['paper']],
};
/** The military consumers whose need holds arms (E-107 point 2 (d) (iv)): the bows after arms, before bar iron. */
const K_MILITARY = ['barracks', 'citadel', 'citizen_militia', 'free_company_hall', 'garrison', 'mercenary_quarter', 'multiple_garrisons', 'professional_city_watch', 'town_watch'];

describe('supplyRecipes: UNIT K\'S ROWS, as the chair ruled list K (E-107 point 2 (c) to (g))', () => {
  test('each consumer of the engine\'s table wants as ruled, and its other lists stand', () => {
    for (const [id, w] of Object.entries(K_WANTS)) expect(SUPPLY_RECIPES[id]?.wants, id).toEqual(w);
    for (const id of ['adventurers_charter_hall', 'multiple_adventurers_guilds']) expect(SUPPLY_RECIPES[id].uses, id).toEqual([['potions', 'herbal_remedies']]);
    for (const id of ['opera_house', 'theaters', 'multiple_theaters']) expect(SUPPLY_RECIPES[id].uses, id).toEqual([['candles']]);
    expect(SUPPLY_RECIPES.academy_of_magic.uses).toEqual([['ley_line'], ['books']]);
    expect(SUPPLY_RECIPES.academy_of_magic.needs).toEqual([['reagents']]);
    expect(SUPPLY_RECIPES.major_hospital.needs).toEqual([['herbs'], ['linen', 'cloth']]);
    expect(SUPPLY_RECIPES.shipyard.needs).toEqual([['ship_timber', 'timber', 'sawn_timber'], ['bar_iron', 'nails']]);
  });
  test('THE BOWS FOLLOW ARMS in every military consumer\'s need; the dungeon delving supply district, a maker, keeps its own', () => {
    const holding = ENTRIES.filter(([, r]) => r.needs.some((n) => n.includes('arms'))).map(([id]) => id).sort();
    expect(holding).toEqual([...K_MILITARY, 'dungeon_delving_supply_district'].sort());
    for (const id of K_MILITARY) { expect(SUPPLY_RECIPES[id].needs, id).toContainEqual(['arms', 'bows', 'bar_iron']); expect(SUPPLY_RECIPES[id].needs, id).not.toContainEqual(['arms', 'bar_iron']); }
    expect(SUPPLY_RECIPES.dungeon_delving_supply_district.needs).toContainEqual(['arms', 'bar_iron']);
  });
  test('UNIT K2 (E-111 point 2 (b)): THE BLACKSMITH AND THE BLACKSMITHS (3 TO 10) MAKE ARMS TO ORDER; their tools, nails and metal goods stay their trade; arms are the trade of one house', () => {
    for (const id of ['blacksmith', 'blacksmiths_3_10']) { expect(SUPPLY_RECIPES[id].makes, id).toEqual(['tools', 'nails', 'metal_goods']); expect(SUPPLY_RECIPES[id].toOrder, id).toEqual(['arms']); }
    expect(ENTRIES.filter(([, r]) => r.makes.includes('arms')).map(([id]) => id).sort()).toEqual(['specialized_metalworkers']);
    expect(ENTRIES.filter(([, r]) => r.toOrder).map(([id]) => id).sort()).toEqual(['blacksmith', 'blacksmiths_3_10', 'glassblower', 'glassmakers', 'weavers_textile_workers']); // list W (16:48 UTC): canvas, linen and glass to order
  });
  test('A SHARED RECIPE IS SPLIT where the change is not true of every id: the part-time smith, the divine healer, the other houses of magic', () => {
    const smith = SUPPLY_RECIPES.resident_smith_part_time;
    expect(smith).not.toBe(SUPPLY_RECIPES.blacksmith);
    expect(smith).toMatchObject({ needs: [['bar_iron', 'iron_ore'], ['charcoal', 'coal']], makes: ['tools', 'nails', 'metal_goods'] });
    const healer = SUPPLY_RECIPES.healer_divine_1st_level;
    expect(healer).not.toBe(SUPPLY_RECIPES.small_hospital);
    expect(healer).toMatchObject({ needs: [['herbs']], makes: ['healing'] });
    expect('wants' in healer).toBe(false);
    expect(SUPPLY_RECIPES.academy_of_magic).not.toBe(SUPPLY_RECIPES.wizard_s_tower);
    for (const id of ['wizard_s_tower', 'mages_district', 'mages_guild']) { expect(SUPPLY_RECIPES[id].uses, id).toEqual([['ley_line'], ['paper', 'books']]); expect('wants' in SUPPLY_RECIPES[id], id).toBe(false); }
  });
  test('NOT CARRIED, as ruled: no house makes incense or dyes; the smelter, the beekeeper, the dyer and the apothecaries make nothing of their category', () => {
    expect(ENTRIES.filter(([, r]) => r.makes.includes('incense') || r.makes.includes('dyes')).map(([id]) => id)).toEqual([]);
    expect(SUPPLY_RECIPES.smelter.makes).toEqual(['bar_iron']); // list W (16:48 UTC): pig iron struck, "raw ore to refined metal"
    expect(SUPPLY_RECIPES.beekeeper.makes).toEqual(['beeswax']); // list G (16:48 UTC): beeswax, not candles of its category
    expect(SUPPLY_RECIPES.dyer.makes).toEqual(['finished_cloth']);
    for (const id of ['apothecary', 'apothecary_established', 'apothecary_district']) expect(SUPPLY_RECIPES[id].makes.length, id).toBeGreaterThan(0);
    for (const id of ['apothecary', 'apothecary_established', 'apothecary_district']) expect(SUPPLY_RECIPES[id].makes, id).not.toContain('reagents'); // anchored: the line above proves each apothecary makes goods to be searched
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
    for (const [a, b] of STANDIN_REMOVED) { expect(want[a].has(b), `${a} for ${b}: still named by a line`).toBe(true); want[a].delete(b); }
    for (const [k, gr] of Object.entries(SUPPLY_GROUNDS)) expect([...gr.standsInFor].sort(), k).toEqual([...want[k]].sort());
  });
  test('a ground and the ground it stands in for share a good (E-94 point 5)', () => {
    for (const [k, gr] of Object.entries(SUPPLY_GROUNDS)) for (const o of gr.standsInFor) {
      expect(gr.gives.filter((g) => SUPPLY_GROUNDS[o].gives.includes(g)).length, `${k} for ${o}`).toBeGreaterThan(0);
    }
  });
});

// ── THE OWNER'S SEVEN CASES, worked on the two tables alone. A town: its grounds, its houses, its place's facts, its road.
/** Unit D (E-105 point 2 (a)): a ground a recipe marked `deposit` wins gives only where a house here wins it. */
const DEPOSIT_GROUNDS = new Set(Object.values(SUPPLY_RECIPES).filter((r) => r.deposit).flatMap((r) => r.wins));
function madeHere(town) {
  const made = new Map();
  const add = (g, src) => made.set(g, [...(made.get(g) ?? []), src]);
  for (const gr of town.grounds) {
    if (DEPOSIT_GROUNDS.has(gr) && !town.houses.some((h) => (SUPPLY_RECIPES[h].wins ?? []).includes(gr))) continue;
    for (const g of SUPPLY_GROUNDS[gr].gives) add(g, `ground:${gr}`);
  }
  for (const h of town.houses) {
    const r = SUPPLY_RECIPES[h];
    for (const g of r.makes) add(g, `house:${h}`);
    for (const w of r.wins ?? []) if (town.grounds.includes(w)) for (const g of SUPPLY_GROUNDS[w].gives) add(g, `house:${h}`);
  }
  for (const [c, facts] of Object.entries(SUPPLY_PLACE_GIVES)) for (const f of facts) if (town.facts.includes(f)) add(c, `place:${f}`);
  return made;
}
/** A need's sources: every member made here, taken; else the first carried member, bought where the road is open; else short. */
function sourceOf(town, need) {
  const made = madeHere(town);
  const home = need.filter((g) => made.has(g));
  if (home.length) return { home: home.flatMap((g) => made.get(g).map((s) => `${g}<${s}`)) };
  const buy = need.find(carried);
  return town.road && buy ? { bought: buy } : { short: true };
}
const need = (h, i) => SUPPLY_RECIPES[h].needs[i];

describe('supplyRecipes: the owner\'s seven cases, on the two tables alone', () => {
  test('(i) hides to boots: the grazing gives hides, the tanner makes leather, the cobbler takes it', () => {
    const town = { grounds: ['grazing_land'], houses: ['tannery', 'cobbler'], facts: ['water:river'], road: true };
    expect(sourceOf(town, need('tannery', 0))).toEqual({ home: ['raw_hides<ground:grazing_land'] });
    expect(sourceOf(town, need('tannery', 1))).toEqual({ home: ['fresh_water<place:water:river'] });
    expect(sourceOf(town, need('cobbler', 0))).toEqual({ home: ['leather<house:tannery'] });
    expect(SUPPLY_RECIPES.cobbler.makes).toEqual(['boots']);
  });
  test('(ii) the missing tanner: leather is bought, and the hides no house here takes', () => {
    const town = { grounds: ['grazing_land'], houses: ['cobbler'], facts: [], road: true };
    expect(sourceOf(town, need('cobbler', 0))).toEqual({ bought: 'leather' });
    expect(town.houses.some((h) => SUPPLY_RECIPES[h].needs.flat().includes('raw_hides'))).toBe(false);
    expect(madeHere(town).has('raw_hides')).toBe(true);
  });
  test('(iii) grain to bread through a mill', () => {
    const town = { grounds: ['grain_fields'], houses: ['mill', 'bakers_5_15'], facts: [], road: false };
    expect(sourceOf(town, need('mill', 0))).toEqual({ home: ['grain<ground:grain_fields'] });
    expect(sourceOf(town, need('bakers_5_15', 0)).home).toContain('flour<house:mill');
    expect(SUPPLY_RECIPES.bakers_5_15.makes).toEqual(['bread']);
  });
  test('(iv) the garrison: provisions from either of two houses; arms and fuel only by trade', () => {
    const town = { grounds: [], houses: ['garrison', 'bakers_5_15', 'butchers_3_8'], facts: [], road: true };
    expect(sourceOf(town, need('garrison', 0))).toEqual({ home: ['bread<house:bakers_5_15', 'meat<house:butchers_3_8'] });
    expect(sourceOf(town, need('garrison', 1))).toEqual({ bought: 'arms' });
    expect(sourceOf(town, need('garrison', 2))).toEqual({ bought: 'charcoal' });
    expect(sourceOf({ ...town, road: false }, need('garrison', 1))).toEqual({ short: true });
  });
  test('(v) the wizard\'s tower and its ley line: trade is never a source of a condition (a use since unit L: its first use)', () => {
    const leyLine = SUPPLY_RECIPES.wizard_s_tower.uses[0];
    expect(leyLine).toEqual(['ley_line']);
    expect(sourceOf({ grounds: [], houses: ['wizard_s_tower'], facts: ['route:road'], road: true }, leyLine)).toEqual({ short: true });
    expect(sourceOf({ grounds: ['magical_node'], houses: ['wizard_s_tower'], facts: [], road: true }, leyLine)).toEqual({ home: ['ley_line<ground:magical_node'] });
  });
  test('(vi) the sample city\'s quarry: with no quarry house it lies unworked and the walls buy cut stone (unit D); with one, its cut stone and stone serve them', () => {
    const city = { grounds: ['grain_fields', 'ancient_grove', 'stone_quarry', 'foraging_areas', 'hunting_grounds'], houses: ['city_walls_and_gates'], facts: ['water:river', 'route:river'], road: true };
    expect(need('city_walls_and_gates', 0)).toEqual(['cut_stone', 'stone']);
    expect(DEPOSIT_GROUNDS.has('stone_quarry')).toBe(true);
    expect(sourceOf(city, need('city_walls_and_gates', 0))).toEqual({ bought: 'cut_stone' });
    const withQuarry = { ...city, houses: [...city.houses, 'stone_quarry'] };
    expect(sourceOf(withQuarry, need('city_walls_and_gates', 0)).home).toEqual(['cut_stone<house:stone_quarry', 'stone<ground:stone_quarry', 'stone<house:stone_quarry']);
  });
  test('(vii) timber for the Carpenters and the Docks: the Sawmill\'s planks serve both; timber alone is brought in', () => {
    const city = { grounds: ['grain_fields', 'ancient_grove', 'stone_quarry', 'foraging_areas', 'hunting_grounds'], houses: ['carpenters_5_15', 'docks_port_facilities', 'sawmill_commercial'], facts: ['water:river', 'route:river'], road: true };
    expect(need('carpenters_5_15', 0)).toEqual(['sawn_timber', 'timber']);
    expect(need('docks_port_facilities', 0)).toEqual(['timber', 'sawn_timber', 'ship_timber']);
    expect(sourceOf(city, need('sawmill_commercial', 0))).toEqual({ bought: 'timber' });
    expect(sourceOf(city, need('carpenters_5_15', 0))).toEqual({ home: ['sawn_timber<house:sawmill_commercial'] });
    expect(sourceOf(city, need('docks_port_facilities', 0))).toEqual({ home: ['sawn_timber<house:sawmill_commercial'] });
    const bought = city.houses.flatMap((h) => SUPPLY_RECIPES[h].needs.map((n) => sourceOf(city, n).bought)).filter(Boolean);
    expect(bought).toEqual(['timber']);
  });
});

/** LIST G (the chair's rulings of 16:48 UTC on 2026-12-12): the found goods a ground may give though finished, each with its sentence. */
const FOUND_GOODS = {
  healing_waters: 'the hot springs\' water, found and finished as it comes; H1 takes it, sold where the record lists it (the chair, 16:48 UTC)',
  hunting_trophies: 'the hunt\'s own trophy, found and finished as it comes; H1 takes it, sold where the record lists it (the chair, 16:48 UTC)',
};

describe('supplyRecipes: LIST G, A GROUND GIVES RAW GOODS AND CONDITIONS ONLY (E-104 point 4 (g); the chair, 16:48 UTC)', () => {
  test('every good a ground gives is raw or a condition, save the found goods named with their sentences, each given by one ground', () => {
    const off = [];
    for (const [k, gr] of Object.entries(SUPPLY_GROUNDS)) for (const g of gr.gives) if (!['raw', 'condition'].includes(SUPPLY_GOODS[g].kind) && !FOUND_GOODS[g]) off.push(`${k}: ${g} (${SUPPLY_GOODS[g].kind})`);
    expect(off).toEqual([]);
    for (const [g, why] of Object.entries(FOUND_GOODS)) {
      expect(why.length, g).toBeGreaterThan(0);
      expect(SUPPLY_GOODS[g].kind, g).toBe('finished');
      expect(Object.entries(SUPPLY_GROUNDS).filter(([, gr]) => gr.gives.includes(g)).map(([k]) => k), g).toEqual([g === 'healing_waters' ? 'hot_springs' : 'hunting_grounds']);
    }
  });
  test('the rows as ruled: dairy and rare texts raw; beeswax the beekeeper\'s; the node gives no reagents; the precious ground gives ore; the marsh gives feathers', () => {
    expect(SUPPLY_GOODS.dairy.kind).toBe('raw');
    expect(SUPPLY_GOODS.rare_texts.kind).toBe('raw');
    expect(SUPPLY_GROUNDS.foraging_areas.gives.length).toBeGreaterThan(0);
    expect(SUPPLY_GROUNDS.foraging_areas.gives).not.toContain('beeswax'); // anchored: the line above proves the foraging ground gives goods to be searched
    expect(SUPPLY_RECIPES.beekeeper.makes).toEqual(['beeswax']);
    expect(SUPPLY_GROUNDS.magical_node.gives).toEqual(['ley_line', 'arcane_energy']);
    expect(SUPPLY_GROUNDS.precious_metals.gives).toEqual(['precious_ore']);
    expect(SUPPLY_GROUNDS.marshlands.gives).toContain('feathers');
    for (const k of ['alpine_pasture', 'camel_herds', 'grazing_land']) expect(SUPPLY_GROUNDS[k].gives, k).toContain('dairy');
    expect(SUPPLY_RECIPES.dairy_farmer.makes).toEqual(['dairy', 'cheese']);
  });
  test('THE MINE AND THE OPEN-CAST MINE WIN THE GEM DEPOSITS AND THE PRECIOUS-METAL GROUND (deposits, unit D); no other house wins them', () => {
    for (const id of ['mine', 'mine_open_cast']) expect(SUPPLY_RECIPES[id].wins, id).toEqual(['iron_deposits', 'coal_deposits', 'stone_quarry', 'gemstone_deposits', 'precious_metals']);
    for (const k of ['gemstone_deposits', 'precious_metals']) {
      expect(ENTRIES.filter(([, r]) => (r.wins ?? []).includes(k)).map(([id]) => id).sort(), k).toEqual(['mine', 'mine_open_cast']);
      expect(DEPOSIT_GROUNDS.has(k), k).toBe(true);
    }
  });
});

/** LIST W (the chair's rulings of 16:48 UTC on 2026-12-12): a good held for the chair's count, outside the law until ruled. EMPTY
 * since unit AF (E-123 point 2 (b)): animal feed, the one good held, is raw and given by four grounds. */
const W_HELD = {};

describe('supplyRecipes: LIST W, THE WORLD CLOSES (E-104 point 4 (f), amended by the far road, E-107 point 2 (f); the chair, 16:48 UTC)', () => {
  const carriedGood = (g) => carried(g) && !isClass(g);
  const makers = (g) => [...ENTRIES.filter(([, r]) => r.makes.includes(g) || (r.toOrder ?? []).includes(g)).map(([id]) => id), ...Object.keys(SUPPLY_GROUNDS).filter((k) => SUPPLY_GROUNDS[k].gives.includes(g)), ...(SUPPLY_PLACE_GIVES[g] ? ['place'] : [])];
  const takers = (g) => [...ENTRIES.filter(([, r]) => [...r.needs, ...(r.uses ?? []), ...(r.wants ?? [])].some((l) => l.includes(g))).map(([id]) => id), ...HOUSEHOLD_NEEDS.filter((h) => h.goods.includes(g)).map((h) => h.key), ...(Object.values(SUPPLY_FACTION_WANTS).some((w) => w.includes(g)) ? ['factionWants'] : [])]; // list P: the packs' wants take too
  test('every carried good taken is made, given or of the far road; every raw or worked good made or given is taken (a finished one, by the townsfolk, H1)', () => {
    const goods = Object.keys(SUPPLY_GOODS).filter(carriedGood);
    expect(goods.filter((g) => takers(g).length > 0 && makers(g).length === 0 && SUPPLY_GOODS[g].farRoad !== true && !W_HELD[g])).toEqual([]);
    expect(goods.filter((g) => makers(g).length > 0 && takers(g).length === 0 && SUPPLY_GOODS[g].kind !== 'finished')).toEqual([]);
    for (const [g, why] of Object.entries(W_HELD)) { expect(why.length, g).toBeGreaterThan(0); expect(makers(g), g).toEqual([]); }
  });
  test('A GOOD OF THE FAR ROAD is never made here: no ground gives one and no house makes one, to order or as its trade', () => {
    const far = Object.keys(SUPPLY_GOODS).filter((g) => SUPPLY_GOODS[g].farRoad === true);
    expect(far.length).toBe(8); // refined precious metals the seventh (the chair, 17:10 UTC); spices the eighth (the chair, 18:01 UTC)
    for (const g of far) expect(makers(g), g).toEqual([]);
  });
  test('the rows as ruled: the stable master\'s draft horses; canvas, linen and glass to order; the later members, the townsfolk\'s dead uses, palm products and pig iron struck; the grove\'s goods used', () => {
    expect(SUPPLY_RECIPES.stable_master).toMatchObject({ needs: [['animal_feed', 'grain'], ['livestock']], makes: ['trained_horses', 'hospitality', 'draft_horses'] });
    expect(SUPPLY_RECIPES.weavers_textile_workers).toMatchObject({ makes: ['cloth'], toOrder: ['canvas', 'linen'] });
    for (const id of ['glassmakers', 'glassblower']) expect(SUPPLY_RECIPES[id].toOrder, id).toEqual(['glass']);
    for (const id of ['bowyers_fletchers_guild', 'bowyer_fletcher']) expect(SUPPLY_RECIPES[id].needs, id).toEqual([['yew_wood'], ['ash_wood'], ['feathers']]);
    for (const id of ['mint', 'mint_official']) expect(SUPPLY_RECIPES[id].needs, id).toEqual([['precious_metals']]);
    for (const id of ['jeweller', 'luxury_goods_quarter', 'craft_guilds_100_150']) expect(SUPPLY_RECIPES[id].needs, id).toContainEqual(['gems']);
    expect(SUPPLY_RECIPES.sage_s_quarter.needs).toEqual([['paper']]);
    expect(SUPPLY_RECIPES.printing_house.needs).toEqual([['paper']]);
    for (const g of ['bow_staves', 'arrow_shafts', 'coin_blanks', 'cut_gems', 'paper_materials', 'rags', 'dried_fruit', 'eggs', 'fruit', 'preserved_meat', 'mead']) expect(takers(g), g).toEqual([]);
    expect(SUPPLY_GROUNDS.date_palms.gives).toEqual(['dates']);
    for (const id of ['druid_circle', 'elder_grove_council']) expect(SUPPLY_RECIPES[id].uses, id).toEqual([['ritual_components'], ['sacred_wood']]);
    expect(SUPPLY_RECIPES.woodcarver.uses).toEqual([['sacred_wood']]);
  });
  test('UNIT AF (E-123 point 2 (b), form (a)): ANIMAL FEED IS RAW, given by grazing land, alpine pasture, grain fields and the fertile floodplain and by no other ground; no house makes it', () => {
    expect(SUPPLY_GOODS.animal_feed.kind).toBe('raw');
    expect(Object.keys(SUPPLY_GROUNDS).filter((k) => SUPPLY_GROUNDS[k].gives.includes('animal_feed')).sort()).toEqual(['alpine_pasture', 'fertile_floodplain', 'grain_fields', 'grazing_land']);
    expect(ENTRIES.filter(([, r]) => r.makes.includes('animal_feed') || (r.toOrder ?? []).includes('animal_feed')).map(([id]) => id)).toEqual([]);
  });
});

describe('supplyRecipes: read by nothing under src but the account (unit T) and the trade between houses (R129), and it reads only the goods', () => {
  test('no file under src imports the recipes but files under src/domain/supply/ and the one that says which houses trade (houseTrade.js, 81215189b0)', () => {
    const readers = [];
    const walk = (dir) => { for (const e of readdirSync(dir)) { const p = join(dir, e); if (statSync(p).isDirectory()) walk(p); else if (/\.(m?jsx?|tsx?)$/.test(e) && /supplyRecipes(\.js)?['"]/.test(readFileSync(p, 'utf8'))) readers.push(relative(ROOT, p)); } };
    walk(join(ROOT, 'src'));
    expect(readers.filter((r) => r !== 'src/data/supplyRecipes.js' && !r.startsWith('src/domain/supply/'))).toEqual(['src/domain/institutions/houseTrade.js']);
  });
  test('the recipes import the goods and nothing else', () => {
    const src = readFileSync(join(ROOT, 'src/data/supplyRecipes.js'), 'utf8');
    expect([...src.matchAll(/^import .* from '([^']+)';$/gm)].map((m) => m[1])).toEqual(['./supplyGoods.js']);
  });
});
