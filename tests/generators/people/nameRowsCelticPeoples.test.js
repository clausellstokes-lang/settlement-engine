/**
 * THE CELTIC-INSPIRED CULTURE'S TWO PEOPLES (NAMES WIRE 4; the owner's words of 2026-12-20, "subcultures kept together"; the chair's
 * word of 06:21 UTC on 2026-12-22): a town is Gaelic or Welsh throughout, its people, its rulers and nobles, its own name.
 */
import { describe, expect, it } from 'vitest';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import { CELTIC_BRITTONIC, WELSH_REFUSED_TOWNS, WELSH_TOWN_FIRSTS, WELSH_TOWN_SECONDS } from '../../../src/data/people/nameFormPoolsCeltic.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { governingSeatOf, makeName, peopleOfTown, townNameYielding } from '../../../src/generators/people/nameMaker.js';

const ROW = NAME_FORM_ROWS.celtic;
const N = NAMING_DATA.celtic;
const birthsOf = (/** @type {string} */ people, /** @type {number} */ count) => Array.from({ length: 400 }, (_, i) => `celtic-${i}`).filter((b) => peopleOfTown(ROW, b) === people).slice(0, count);
const FACES = /** @type {Array<[string, string | null]>} */ ([['the monarch', 'Royal seat'], ['the lord', 'Noble governor'], ['the steward', "Lord's steward"], ['the abbot', null], ['the smith', null], ['the miller', null], ['the guild master', null]]);
/** @param {string} birth */
const castOf = (birth) => {
  const seat = governingSeatOf('celtic', 'Royal Authority', undefined, birth);
  return Array.from({ length: 35 }, (_, i) => makeName({ culture: 'celtic', gender: i % 2 ? 'female' : 'male', given: 'Brian', second: "O'Kelly", value: (i + 0.5) / 35, id: `npc_${i}`, birth,
    tier: 'town', title: FACES[i % 7][0], houseKey: FACES[i % 7][1], seat, lordSeat: seat }));
};

describe('the Celtic-inspired culture\'s two peoples', () => {
  it('four towns in five Gaelic, one in five Welsh', () => {
    const welsh = Array.from({ length: 1000 }, (_, i) => peopleOfTown(ROW, `share-${i}`)).filter((p) => p === 'brittonic').length;
    expect(welsh).toBeGreaterThan(160); expect(welsh).toBeLessThan(240);
  });

  it('every person of a town is of its one people, the ruler and the noble too', () => {
    for (const people of ['gaelic', 'brittonic']) for (const birth of birthsOf(people, 12)) for (const { name } of castOf(birth)) {
      expect(CELTIC_BRITTONIC.givens.includes(readNameParts(name).given), `${people}: ${name}`).toBe(people === 'brittonic');
      expect(/ (ap|ferch) | Fychan$/.test(name) && people === 'gaelic', name).toBe(false);
      expect(/O'|Mac|Ní |Nic| mac | ingen | Óg$/.test(name) && people === 'brittonic', name).toBe(false);
    }
  });

  it('a town\'s own name takes both halves from its people; a Welsh one is no real place and no word twice', () => {
    expect([WELSH_TOWN_FIRSTS.length, WELSH_TOWN_SECONDS.length]).toEqual([35, 42]);
    const [gaelic, welsh] = [castOf(birthsOf('gaelic', 1)[0]), castOf(birthsOf('brittonic', 1)[0])];
    const wholes = new Set(WELSH_TOWN_FIRSTS.flatMap((a) => WELSH_TOWN_SECONDS.map((b) => `${a} ${b}`)));
    for (let i = 0; i < N.settlementPrefixes.length; i += 1) for (let j = i % 29; j < N.settlementSuffixes.length; j += 29) {
      const w = townNameYielding(N.settlementPrefixes, N.settlementSuffixes, i, j, 'celtic', welsh);
      expect(wholes.has(w), w).toBe(true); expect(WELSH_REFUSED_TOWNS.includes(w), w).toBe(false);
      expect(wholes.has(townNameYielding(N.settlementPrefixes, N.settlementSuffixes, i, j, 'celtic', gaelic)), 'a Gaelic town').toBe(false);
    }
  });
});
