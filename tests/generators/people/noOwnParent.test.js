/**
 * NO PARENT BEARS THE PERSON'S OWN NAME (the chair's word of 07:23 UTC on 2026-12-22, NAMES WIRE 4): in every row that names a father
 * or a mother, whatever the tongue's form of it, neither the maker nor the editor's offered names give one ("Hwfa ap Hwfa").
 */
import { describe, expect, it } from 'vitest';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { SLAVIC_ENDINGS } from '../../../src/data/people/nameFormPoolsSlavic.js';
import { genitiveOf, makeName, nameIsOffered, peopleOfTown } from '../../../src/generators/people/nameMaker.js';

const PARENT = /^(\S+(?: \S+)?) (?:mac|ingen|ap|ferch|ibn|bint|son of|daughter of) (.+)$/;
const NORSE = NAME_FORM_ROWS.norse.pools.genitive;
const EAST = Object.fromEntries(SLAVIC_ENDINGS.map((r) => [r[0], r.slice(1)]));
/** The person's own name, where a name's parent bears it. @param {string} culture @param {string} name */
const own = (culture, name) => {
  const led = PARENT.exec(name);
  if (led) return led[2] === led[1] || led[2].startsWith(`${led[1]} `);
  const [given, second] = name.split(' ');
  if (culture === 'norse') return [`${genitiveOf(given, 'male', NORSE)}son`, `${genitiveOf(given, 'male', NORSE)}dottir`, `${genitiveOf(given, 'female', NORSE)}dottir`].includes(second);
  if (culture === 'slavic') return !!EAST[given]?.includes(second) || [`${given}ić`, `${given}ović`, `${given}ević`].includes(second);
  return false;
};

describe('no parent bears the person\'s own name', () => {
  for (const culture of Object.keys(NAME_FORM_ROWS)) {
    it(`${culture}: at the making, in a town of each people`, () => {
      const row = NAME_FORM_ROWS[culture]; const lists = /** @type {any} */ (NAMING_DATA)[culture];
      const births = Object.keys(row.blocks || { one: 1 }).map((people) => (row.blocks ? Array.from({ length: 200 }, (_, i) => `parent-${i}`).find((b) => peopleOfTown(row, b) === people) : 'parent-0'));
      /** @type {string[]} */ const wrong = [];
      for (const birth of births) for (let i = 0; i < 12000; i += 1) {
        const gender = i % 2 ? 'female' : 'male'; const givens = gender === 'female' ? lists.femaleNames : lists.maleNames;
        const { name } = makeName({ culture, birth, gender, given: givens[i % givens.length], second: 'Today', value: ((i * 7919) % 10007) / 10007, id: `p${i}`, tier: i % 3 ? 'town' : 'thorp', title: ['the guild master', 'the abbot', 'the potter'][i % 3], houseKey: i % 40 ? null : 'Royal seat' });
        if (own(culture, name)) wrong.push(name);
      }
      expect([...new Set(wrong)].slice(0, 8)).toEqual([]);
    });
  }

  it('the editor offers none, and still offers another parent', () => {
    const welsh = String(Array.from({ length: 200 }, (_, i) => `parent-${i}`).find((b) => peopleOfTown(NAME_FORM_ROWS.celtic, b) === 'brittonic'));
    const offered = (/** @type {string} */ culture, /** @type {string} */ name, /** @type {string} */ birth = 'parent-0') => nameIsOffered(name, { culture, birth, gender: 'male', title: 'the potter', tier: 'town',
      drawn: { male: /** @type {any} */ (NAMING_DATA)[culture].maleNames, female: [], seconds: /** @type {any} */ (NAMING_DATA)[culture].surnames } });
    expect([offered('celtic', 'Hwfa ap Hwfa', welsh), offered('celtic', 'Hwfa ap Owain', welsh)]).toEqual([false, true]);
    const [njal, other] = NAME_FORM_ROWS.norse.pools.givens.male;
    expect([offered('norse', `${njal} ${genitiveOf(njal, 'male', NORSE)}son`), offered('norse', `${njal} ${genitiveOf(other, 'male', NORSE)}son`)]).toEqual([false, true]);
  });
});
