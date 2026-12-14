/**
 * THE MESOAMERICAN-INSPIRED ROW'S POOLS (NAME FORMS D 1, the row's first push: the pools as data with their guard; nothing reads
 * the pools, so no birth moves; the wiring waits for the chair's word, N-142 point 4 (b)). THE GUARD: EACH POOL HOLDS ITS OWN
 * KIND; NO AUTHORED NAME (every name is the count's Nahua entry or the second reading's, written here and not read from the
 * data); NOTHING THE RECORD MARKS STANDS IN A POOL; THE DAY NAME IS A NUMBER OF ONE TO THIRTEEN AND ONE OF THE TWENTY SIGNS.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as P from '../../../src/data/people/nameFormPoolsMesoamerican.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';

const LISTS = NAMING_DATA.mesoamerican;
/** NAMES CHECK 2's Nahua entries that stand (at `998a946cc7e4`). */
const READ_MEN = ['Huitzilihuitl', 'Chimalpopoca', 'Tizoc', 'Cuitlahuac', 'Maxtla', 'Ixtlilxochitl', 'Cocopin', 'Acolmiztli',
  'Tlacateotl', 'Xicotencatl', 'Maxixcatl', 'Citlalpopoca', 'Tlehuexolotl', 'Matlalihuitl', 'Nochhuetl', 'Tototl', 'Zolin',
  'Matlal', 'Cacama', 'Nezahualpilli', 'Coanacoch', 'Techotlala', 'Totoquihuaztli', 'Moquihuix', 'Cuauhtlatoa', 'Tozcuecuex',
  'Tlilpotonqui', 'Tlacahuepan', 'Macuilmalinal', 'Tetlepanquetzal', 'Cuauhpopoca', 'Tlacotzin', 'Motelchiuh', 'Huanitl',
  'Ocelotl', 'Cuetlachtli', 'Coyotl', 'Tecolotl', 'Itzcuauh'];
const READ_WOMEN = ['Ilancueitl', 'Xiuhtomiyauh', 'Ayauhcihuatl', 'Cacamacihuatl', 'Miyahuaxihuitl', 'Matlalcihuatl',
  'Azcalxochitl', 'Tecuichpo', 'Tlaco', 'Teicuh', 'Necahual', 'Xoco', 'Centehua', 'Tlacoehua', 'Tepin', 'Cihuaton', 'Xochitl',
  'Chalchiuhnenetl', 'Matlalxochitl', 'Tlapalizquixochitl', 'Cuetlaxxochitl', 'Papan'];
/** The record's marks: the count's FAITH, the Spanish form, the research's doubtful and its tale's person, the not found. */
const MARKED = ['Xolotl', 'Xipe', 'Ehecatl', 'Tlazolteotl', 'Coatlicue', 'Itzpapalotl', 'Xochiquetzal', 'Metztli', 'Quetzal',
  'Xiuhcoatl', 'Yohualli', 'Malinalxochitl', 'Michin', 'Zuma', 'Citlali', 'Yaretzi'];
const SIGNS = ['Crocodile', 'Wind', 'House', 'Lizard', 'Serpent', 'Death', 'Deer', 'Rabbit', 'Water', 'Dog', 'Monkey', 'Grass',
  'Reed', 'Jaguar', 'Eagle', 'Vulture', 'Movement', 'Flint', 'Rain', 'Flower'];
const MEN = P.NAHUA_MEN; const WOMEN = P.NAHUA_WOMEN;

describe('the Mesoamerican-inspired pools: each pool holds its own kind', () => {
  it('no pool holds a name twice; a name both a man\'s and a woman\'s is the day sign "Xochitl" alone', () => {
    for (const pool of [MEN, WOMEN, P.NAHUA_FAMOUS_ALONE, P.DAY_NUMBERS, P.DAY_SIGNS]) expect(new Set(pool).size).toBe(pool.length);
    expect(MEN.filter((n) => WOMEN.includes(n))).toEqual(['Xochitl']);
  });
  it('no authored name: a man\'s name is the men\'s list\'s or the second reading\'s, a woman\'s the women\'s list\'s or the second reading\'s', () => {
    for (const n of MEN) expect(LISTS.maleNames.includes(n) || READ_MEN.includes(n), n).toBe(true);
    for (const n of WOMEN) expect(LISTS.femaleNames.includes(n) || READ_WOMEN.includes(n), n).toBe(true);
    for (const n of READ_MEN) expect(MEN, n).toContain(n);
    for (const n of READ_WOMEN) expect(WOMEN, n).toContain(n);
  });
  it('nothing the record marks stands in a pool; every name is one word', () => {
    for (const n of MARKED) { expect(MEN, n).not.toContain(n); expect(WOMEN, n).not.toContain(n); }
    for (const n of P.MESOAMERICAN_HELD_OUT) expect(MARKED, n).toContain(n);
    for (const n of [...MEN, ...WOMEN]) expect(n, n).toMatch(/^[A-Z][a-z]+$/);
  });
  it('every name of the second reading is listed as never drawn alone, and each listed name is a pool\'s', () => {
    for (const n of [...READ_MEN, ...READ_WOMEN]) expect(P.NAHUA_FAMOUS_ALONE, n).toContain(n);
    for (const n of P.NAHUA_FAMOUS_ALONE) expect([...MEN, ...WOMEN], n).toContain(n);
  });
  it('a day name is a number of one to thirteen and one of the twenty signs, in plain English; nothing invented', () => {
    expect(P.DAY_NUMBERS).toHaveLength(13);
    expect(P.DAY_SIGNS).toEqual(SIGNS);
    expect(P.MESOAMERICAN_POOLS.zapotec).toEqual({ dayNumbers: P.DAY_NUMBERS, daySigns: P.DAY_SIGNS });
  });
  it('nothing reads the pools: the only importer is this guard (the wiring waits for the chair\'s word)', () => {
    /** @param {string} dir @returns {string[]} */
    const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
    const readers = walk('src').filter((f) => /\.(m?js|jsx|ts|tsx)$/.test(f) && readFileSync(f, 'utf8').includes('nameFormPoolsMesoamerican'));
    expect(readers.filter((f) => !f.endsWith('nameFormPoolsMesoamerican.js'))).toEqual([]);
  });
});
