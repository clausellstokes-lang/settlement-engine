/**
 * THE NAME POOLS WIRED (the twenty-fifth chair's wiring order of about 16:50 UTC on 2026-12-21; the owner's words of
 * about 05:54 UTC: "Expand every name pool to quadruple"). Each list holds the rows of its own file under
 * `docs/chair/2026-12-21/twenty-fifth/name-pools/wire/`, each once; the Breton and Cornish rows stand apart and are wired
 * nowhere; a name the NAMES lane took out of a list since join 27 is not put back. A list family is held here once its
 * own unit wires it.
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import * as arabic from '../../../src/data/people/nameFormPoolsArabic.js';
import * as celtic from '../../../src/data/people/nameFormPoolsCeltic.js';
import * as germanic from '../../../src/data/people/nameFormPoolsGermanic.js';
import * as greek from '../../../src/data/people/nameFormPoolsGreek.js';
import * as latin from '../../../src/data/people/nameFormPoolsLatin.js';
import * as meso from '../../../src/data/people/nameFormPoolsMesoamerican.js';
import * as norse from '../../../src/data/people/nameFormPoolsNorse.js';
import * as slavic from '../../../src/data/people/nameFormPoolsSlavic.js';
import * as southAsian from '../../../src/data/people/nameFormPoolsSouthAsian.js';
import { asPrinted, withAccents } from '../../helpers/peoplesAccents.js';
import * as steppe from '../../../src/data/people/nameFormPoolsSteppe.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WIRE = path.resolve(HERE, '../../../docs/chair/2026-12-21/twenty-fifth/name-pools/wire');
const TAKEN_OUT = JSON.parse(fs.readFileSync(path.resolve(HERE, 'namesWired.takenOut.json'), 'utf8'));
/** THE ROWS HELD OUT (NAMES WIRE 2, WIRE-STATE kinds (iii) and (iv)): a wired row with no ground, or one that breaks its pool's own
 * form rule, comes out of that pool, never re-spelled and the rule never loosened; each is named in WIRE-STATE for the owner. */
const HELD_OUT = /** @type {Record<string, string[]>} */ (JSON.parse(fs.readFileSync(path.resolve(HERE, 'namesWired.heldOut.json'), 'utf8')));
/** THE ROWS WRITTEN IN THEIR LIST'S OWN FORM (NAMES WIRE 3, the chair's ruling of 22:15 UTC on 2026-12-21): the wire file keeps the row as it
 * was shown; the list holds it as this file writes it (a kindred printed in English in the pool's Greek "-idai"; a stray sign gone). */
const WRITTEN = /** @type {Record<string, Record<string, string>>} */ (JSON.parse(fs.readFileSync(path.resolve(HERE, 'namesWired.written.json'), 'utf8')));
const POOLS = /** @type {Record<string, any>} */ ({ ...arabic, ...celtic, ...germanic, ...greek, ...latin, ...meso, ...norse, ...slavic, ...southAsian, ...steppe,
  NAMING_DATA, GAELIC_MEN: celtic.CELTIC_POOLS.fathers, GAELIC_WOMEN: celtic.CELTIC_POOLS.givens.female });

/** @param {string} id */
function list(id) {
  return id.split('.').reduce((/** @type {any} */ v, k) => v[k], POOLS);
}
/** @param {string} name */
function rows(name) {
  return fs.readFileSync(path.join(WIRE, `${name}.txt`), 'utf8').split('\n').filter(Boolean);
}
/** @param {string} s */
const fold = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');

/** R92: two spellings of one name, each a row of its list, are one word with its accents; the list keeps both places, so no draw moves. */
const SPELLED_TWICE = /** @type {Record<string, Record<string, number>>} */ ({ 'NAMING_DATA.south_asian.maleNames': { 'N\u012braj': 2 } });

/** THE FAMILIES WIRED SO FAR: each unit adds its own. */
const WIRED = /** @type {string[]} */ ([
  'NAHUA_BIRTH_ORDER',
  'NAHUA_EVERYONE.female',
  'NAHUA_EVERYONE.male',
  'NAHUA_HIGH_BORN.female',
  'NAHUA_HIGH_BORN.male',
  'STEPPE_CLANS',
  'STEPPE_CONSORT_CLANS',
  'STEPPE_TRAITS',
  'SOUTH_ASIAN_MEN',
  'SOUTH_ASIAN_PLACE_ENDINGS',
  'SOUTH_ASIAN_PLACE_PREFIXES',
  'SOUTH_ASIAN_WOMEN',
  'ARABIC_FAMILIES',
  'ARABIC_HOUSES',
  'ARABIC_NICKNAMES',
  'ARABIC_TRADES',
  'ARABIC_TRIBES',
  'GREEK_KINDREDS',
  'LATIN_FAMILY_NAMES',
  'LATIN_FORENAMES',
  'LATIN_SINGLE_MEN',
  'LATIN_SINGLE_WOMEN',
  'LATIN_THIRD_NAMES',
  'LATIN_THIRD_NAMES_WOMEN',
  'SLAVIC_FOUNDER_HOUSES',
  'SLAVIC_NICKNAMES',
  'SLAVIC_SEAT_ENDINGS',
  'SLAVIC_SEAT_PREFIXES',
  'SLAVIC_TRADE_SONS',
  'CELTIC_BRITTONIC.fathers',
  'CELTIC_BRITTONIC.givens',
  'CELTIC_BRITTONIC.nicknames',
  'CELTIC_CRAFT_KINDREDS',
  'CELTIC_EPITHETS',
  'CELTIC_GREAT_KINDREDS',
  'CELTIC_KINDREDS',
  'GAELIC_MEN',
  'GAELIC_WOMEN',
  'NORSE_BYNAMES',
  'NORSE_MEN',
  'NORSE_ORIGINS',
  'NORSE_WOMEN',
  'GERMANIC_DWELLINGS',
  'GERMANIC_NICKNAMES',
  'GERMANIC_TRADES',
  'NAMING_DATA.arabic.surnames',
  'NAMING_DATA.celtic.surnames',
  'NAMING_DATA.east_asian.surnames',
  'NAMING_DATA.germanic.surnames',
  'NAMING_DATA.latin.surnames',
  'NAMING_DATA.mesoamerican.surnames',
  'NAMING_DATA.slavic.surnames',
  'NAMING_DATA.south_asian.surnames',
  'NAMING_DATA.steppe.surnames',
  'NAMING_DATA.arabic.maleNames',
  'NAMING_DATA.east_asian.maleNames',
  'NAMING_DATA.germanic.maleNames',
  'NAMING_DATA.greek.maleNames',
  'NAMING_DATA.latin.maleNames',
  'NAMING_DATA.mesoamerican.maleNames',
  'NAMING_DATA.norse.maleNames',
  'NAMING_DATA.slavic.maleNames',
  'NAMING_DATA.south_asian.maleNames',
  'NAMING_DATA.steppe.maleNames',
  'NAMING_DATA.arabic.femaleNames',
  'NAMING_DATA.east_asian.femaleNames',
  'NAMING_DATA.germanic.femaleNames',
  'NAMING_DATA.greek.femaleNames',
  'NAMING_DATA.latin.femaleNames',
  'NAMING_DATA.mesoamerican.femaleNames',
  'NAMING_DATA.norse.femaleNames',
  'NAMING_DATA.slavic.femaleNames',
  'NAMING_DATA.south_asian.femaleNames',
  'NAMING_DATA.steppe.femaleNames',
  'NAMING_DATA.arabic.settlementPrefixes',
  'NAMING_DATA.arabic.settlementSuffixes',
  'NAMING_DATA.celtic.settlementPrefixes',
  'NAMING_DATA.celtic.settlementSuffixes',
  'NAMING_DATA.east_asian.settlementPrefixes',
  'NAMING_DATA.east_asian.settlementSuffixes',
  'NAMING_DATA.germanic.settlementPrefixes',
  'NAMING_DATA.germanic.settlementSuffixes',
  'NAMING_DATA.greek.settlementPrefixes',
  'NAMING_DATA.greek.settlementSuffixes',
  'NAMING_DATA.latin.settlementPrefixes',
  'NAMING_DATA.latin.settlementSuffixes',
  'NAMING_DATA.mesoamerican.settlementPrefixes',
  'NAMING_DATA.mesoamerican.settlementSuffixes',
  'NAMING_DATA.norse.settlementPrefixes',
  'NAMING_DATA.norse.settlementSuffixes',
  'NAMING_DATA.slavic.settlementPrefixes',
  'NAMING_DATA.slavic.settlementSuffixes',
  'NAMING_DATA.south_asian.settlementPrefixes',
  'NAMING_DATA.south_asian.settlementSuffixes',
  'NAMING_DATA.steppe.settlementPrefixes',
  'NAMING_DATA.steppe.settlementSuffixes',
]);

describe('the name pools wired, list by list', () => {
  for (const id of WIRED) {
    it(`${id} holds each of its wired rows once`, () => {
      const held = list(id);
      for (const row of rows(id).filter((r) => !(HELD_OUT[id] || []).includes(r))) {
        const written = asPrinted(id, [WRITTEN[id]?.[row] ?? row])[0]; // R92: the wire file keeps the row as it was shown; the list prints it with its people's accents
        if (id === 'GREEK_KINDREDS') {
          const [founder, kindred] = written.split(',').map((x) => x.trim());
          expect(held.filter((/** @type {string[]} */ p) => p[0] === founder && p[1] === kindred), `${id}: ${row}`).toHaveLength(1);
        } else {
          expect(held.filter((/** @type {string} */ n) => n === written), `${id}: ${row}`).toHaveLength(SPELLED_TWICE[id]?.[written] ?? 1);
        }
      }
    });
    if (HELD_OUT[id]) {
      it(`${id} holds none of its held-out rows`, () => {
        const held = new Set(list(id).map((/** @type {string | string[]} */ n) => (Array.isArray(n) ? n[0] : n)));
        for (const row of HELD_OUT[id]) expect(held.has(id === 'GREEK_KINDREDS' ? row.split(',')[0] : asPrinted(id, [row])[0]), `${id}: ${row}`).toBe(false);
      });
    }
    if (TAKEN_OUT[id]) {
      it(`${id} takes back no name the NAMES lane took out`, () => {
        const folded = new Set(list(id).map(fold));
        for (const gone of TAKEN_OUT[id]) expect(folded.has(gone), `${id}: ${gone}`).toBe(false);
      });
    }
  }
  it('the Welsh list (WELSH.md GATHERED, as the owner saw it) is wired: each man in the drawn men and the Welsh block once, each woman in the drawn women and the Welsh block once', () => {
    for (const [file, drawn] of /** @type {Array<[string, string[]]>} */ ([['WELSH_MEN', celtic.CELTIC_POOLS.givens.male], ['WELSH_WOMEN', celtic.CELTIC_POOLS.givens.female]])) {
      const welsh = rows(file).map((r) => withAccents('brittonic', r));
      expect(welsh, file).toHaveLength(file === 'WELSH_MEN' ? 72 : 57);
      for (const row of welsh) {
        expect(drawn.filter((n) => n === row), `${file}: ${row} drawn`).toHaveLength(1);
        expect(celtic.CELTIC_BRITTONIC.givens.filter((/** @type {string} */ n) => n === row), `${file}: ${row} Welsh`).toHaveLength(1);
      }
    }
  });
  it('the Brittonic given names are Welsh only: Yves (Breton) stands in no Celtic given list', () => {
    for (const l of [celtic.CELTIC_POOLS.givens.male, celtic.CELTIC_POOLS.givens.female, celtic.CELTIC_BRITTONIC.givens]) {
      expect(l.length).toBeGreaterThan(0);
      expect(l).not.toContain('Yves'); // anchored: the same list is found to hold names on the line above
    }
  });
  it('the Breton and Cornish rows stand apart: no Celtic list holds them', () => {
    const celticLists = [
      ...Object.values(/** @type {any} */ (NAMING_DATA).celtic).filter(Array.isArray),
      celtic.CELTIC_POOLS.givens.male, celtic.CELTIC_POOLS.givens.female, celtic.CELTIC_BRITTONIC.givens,
      celtic.CELTIC_KINDREDS, celtic.CELTIC_GREAT_KINDREDS, celtic.CELTIC_CRAFT_KINDREDS,
    ].flat();
    const all = new Set(celticLists);
    for (const apart of [...rows('BRETON_APART'), ...rows('CORNISH_APART')]) {
      if (WIRED.length) expect(all.has(apart), apart).toBe(false);
    }
  });
});
