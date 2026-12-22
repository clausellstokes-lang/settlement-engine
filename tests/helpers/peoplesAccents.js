/**
 * tests/helpers/peoplesAccents.js: A NAME AS ITS PEOPLE'S LISTS PRINT IT (R92): the maps of the record (`tests/fixtures/peoplesAccents.json`), laid
 * whole word by whole word, so a test that reads the plain rows a list was wired from holds the list to the marked ones, letter for letter.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** @type {Record<string, Record<string, string>>} */
export const PEOPLES_ACCENTS = JSON.parse(fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../fixtures/peoplesAccents.json'), 'utf8')).peoples;

/** The people whose map a culture's own lists take; the Slavic lists are shared with the Russian block and stay plain. */
const OF_CULTURE = /** @type {Record<string, string>} */ ({ germanic: 'germanic', norse: 'norse', celtic: 'gaelic', arabic: 'arabic', east_asian: 'japanese', south_asian: 'south_asian', steppe: 'mongol' });
/** The people of a pool, by its name's beginning. @type {Array<[RegExp, string]>} */
const OF_POOL = [[/^NORSE_/, 'norse'], [/^GERMANIC_/, 'germanic'], [/^(GAELIC_|CELTIC_EPITHETS)/, 'gaelic'], [/^CELTIC_BRITTONIC/, 'brittonic'], [/^SOUTH_ASIAN_/, 'south_asian'],
  [/^ARABIC_/, 'arabic'], [/^STEPPE_/, 'mongol'], [/^YORUBA_/, 'yoruba'], [/^SOUTH_MEN/, 'south']];

/** A word or a name with its people's accents. "Malik", a king in the titles, is marked as a man's name alone (the chair's ruling). @param {string} people @param {string} name @returns {string} */
export const withAccents = (people, name) => name.split(' ').map((w) => (people === 'arabic' && w === 'Malik' ? 'M\u0101lik' : Object.hasOwn(PEOPLES_ACCENTS[people] || {}, w) ? PEOPLES_ACCENTS[people][w] : w)).join(' ');

/** The rows of a list, named as the wire files name it ("NAMING_DATA.norse.maleNames", "NORSE_MEN"), as the list prints them. @param {string} id @param {ReadonlyArray<string>} rows @returns {string[]} */
export function asPrinted(id, rows) {
  const culture = /^NAMING_DATA\.(\w+)\./.exec(id)?.[1];
  const people = culture ? OF_CULTURE[culture] : OF_POOL.find(([re]) => re.test(id))?.[1];
  return people ? rows.map((r) => withAccents(people, r)) : [...rows];
}

/** The letters each people's names are written in: the plain ones and the marks its language takes (the rule of the maps). */
export const LETTERS_OF = /** @type {Record<string, RegExp>} */ (Object.fromEntries(Object.entries(PEOPLES_ACCENTS)
  .map(([p, map]) => [p, new RegExp(`^[A-Za-z' ()${[...new Set(Object.values(map).join('').replace(/[ -~]/g, ''))].join('')}-]*$`)])));
/** The words of `entries` that the people's map marks and the list still prints plain. @param {string} people @param {ReadonlyArray<string>} entries @returns {string[]} */
export const leftPlain = (people, entries) => entries.filter((e) => withAccents(people, e) !== e);
