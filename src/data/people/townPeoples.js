/**
 * data/people/townPeoples.js: THE SECOND HALVES THAT MAY STAND BESIDE A FIRST where no cast says the town's people (a founded
 * steading; NAMES WIRE 4). In a culture of one people a town (`strictHalves` in `nameFormRows.js`) both halves come from one
 * people's lists and the joined whole is no well known real place; in every other culture the list stands whole. Apart from
 * `townNameJoin.js`, which holds no name data. No draw.
 * @enforced-by tests/generators/people/nameRowsEastAsian.test.js
 */
import { WEST_AFRICAN_PEOPLES } from './nameFormPoolsAfrican.js';
import { EAST_ASIAN_PEOPLES } from './nameFormPoolsEastAsian.js';
import { joinTownHalves } from './townNameJoin.js';

/** @type {Readonly<Record<string, Readonly<Record<string, { prefixes: ReadonlyArray<string>, suffixes: ReadonlyArray<string>, refusedTowns?: ReadonlyArray<string> }>>>>} */
const ONE_PEOPLE_TOWNS = Object.freeze({ east_asian: EAST_ASIAN_PEOPLES, west_african: WEST_AFRICAN_PEOPLES });

/** @param {string | undefined} culture @param {string} first @param {ReadonlyArray<string>} seconds @returns {ReadonlyArray<string>} */
export function endsBeside(culture, first, seconds) {
  const peoples = Object.values(ONE_PEOPLE_TOWNS[String(culture)] || {}).filter((p) => p.prefixes.includes(first));
  if (!peoples.length) return seconds;
  return seconds.filter((s) => peoples.some((p) => p.suffixes.includes(s) && !p.refusedTowns?.includes(joinTownHalves(first, s))));
}
