/**
 * round2ConflictPeopleMakers.test.js: ROUND 2, WHAT STAYS FOR THE MAKER'S SAKE (see round2ConflictPeople.test.js for the rule): a conflict the
 * maker chose by hand, or wrote words on, stands when its power leaves, and no other line of the record calls that power a power of this
 * place: nobody is a member of it, no row and no note between powers names it, and nobody speaks for it in the conflict's own line.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { quarrelChoices } from '../../../src/domain/townEdit/setQuarrel.js';
import { quarrelIdOf } from '../../../src/domain/townEdit/peaceEnds.js';
import { pointLineOf } from '../../../src/domain/display/pointPeopleLine.js';
import { born, powersOf, SIZES, wire } from './round2ConflictPeopleTowns.js';

const EACH = 3;
/** @type {Array<[string, any]>} */
const TOWNS = [];
beforeAll(async () => { for (const size of SIZES) for (let n = 0; n < EACH; n += 1) TOWNS.push([`${size} ${n}`, await born(size, n)]); }, 120_000);

/** @param {any} s @param {any} change @param {any} [row] what else the saved row holds */
const through = (s, change, row = {}) => /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s, ...row }, change));

describe('a conflict that stays for its maker says nothing untrue', () => {
  /** Every place of a value that says the name as whole words. @param {any} value @param {RegExp} re @param {string} [at] @returns {string[]} */
  const saying = (value, re, at = '') => (typeof value === 'string' ? (re.test(value) ? [`${at}: ${value}`] : [])
    : value && typeof value === 'object' ? Object.entries(value).flatMap(([k, v]) => saying(v, re, `${at}.${k}`)) : []);
  /** What of the record still holds a power as one of the place: the conflicts apart, and what the record only remembers. @param {any} s @param {string} power */
  const held = (s, power) => {
    const { history: _h, generationCoherenceReceipt: _g, simulationTrace: _t, config: _c, _config, conflicts: _q, townPlaces: _m, ...rest } = s;
    const { conflicts: _p, seat: _s, ...powers } = rest.powerStructure;
    return saying({ ...rest, powerStructure: powers }, new RegExp(`(?<![\\p{L}\\p{N}])${power.replace(/^The /, '')}(?![\\p{L}\\p{N}])`, 'u'));
  };

  test('chosen by hand, or with words of the maker on it: it stands when its power leaves, and no other line calls that power one of the place', () => {
    let chosen = 0, worded = 0;
    for (const [at, s] of TOWNS) {
      for (const { id: power } of rulerChoicesOf(s).filter((/** @type {any} */ r) => !r.on)) {
        const plain = through(s, { kind: 'choose-ruler', power });
        if (!plain.ok) continue;
        const listed = powersOf(plain.town.settlement);
        const theirs = s.conflicts.find((/** @type {any} */ c) => c.parties.filter((/** @type {string} */ name) => !listed.has(name)).length === 1);
        if (!theirs) continue;
        const gone = theirs.parties.find((/** @type {string} */ name) => !listed.has(name));
        const id = quarrelIdOf(theirs);
        // the maker's words on it
        const kept = through(s, { kind: 'choose-ruler', power }, { dossier_edits: [{ part: `card:conflict:${id}`, field: ['issue'], html: 'In my own words', font: 'lora', size: 'body', ink: 'ink' }] });
        expect(kept.ok, `${at}: ${kept.code}`).toBe(true);
        const after = wire(kept.town.settlement);
        expect([after.conflicts.find((/** @type {any} */ c) => quarrelIdOf(c) === id), after.powerStructure.conflicts], `${at}, ${power}: worded`).toEqual([theirs, after.conflicts]);
        expect(held(after, gone), `${at}, ${power}: ${gone}`).toEqual([]);
        expect((pointLineOf(after, theirs)?.sides ?? []).map((side) => side.power), `${at}, ${power}`).not.toContain(gone);
        worded += 1;
        // the maker's own choice of what it is about
        const may = quarrelChoices(s, id);
        const about = may?.kinds.find((k) => k.fits && k.key !== may.about)?.key;
        if (!may || !about) break;
        const made = through(s, { kind: 'set-quarrel', id, from: may.from, to: may.to, about });
        if (!made.ok) break;
        const mine = wire(made.town.settlement);
        const own = mine.conflicts.find((/** @type {any} */ c) => c.parties.includes(gone));
        const then = through(mine, { kind: 'choose-ruler', power });
        expect(then.ok, `${at}: ${then.code}`).toBe(true);
        const last = wire(then.town.settlement);
        if (powersOf(last).has(gone)) break;
        expect([last.conflicts.find((/** @type {any} */ c) => c.parties.includes(gone)), last.powerStructure.conflicts], `${at}, ${power}: chosen by hand`).toEqual([own, last.conflicts]);
        expect(held(last, gone), `${at}, ${power}: ${gone}`).toEqual([]);
        expect((pointLineOf(last, own)?.sides ?? []).map((side) => side.power), `${at}, ${power}`).not.toContain(gone);
        chosen += 1;
        break;
      }
    }
    expect([worded > 0, chosen > 0], JSON.stringify({ worded, chosen })).toEqual([true, true]);
  }, 120_000);
});
