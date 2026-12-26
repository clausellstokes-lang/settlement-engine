/**
 * round2ConflictPeople.test.js: ROUND 2, THE CLASS "A CONFLICT KEEPS A POWER THAT HAS LEFT THE LIST" (docs/chair/2026-12-25/round-2). The chair's
 * word on R82: a conflict ends when one of its parties is no longer a power of the place, by whatever change, unless its maker wrote words on
 * it or chose it by hand; where the lost party held the seat it may pass to the new holder, if its matter and its people still fit.
 *
 * THE SWEEP: births of every size, the forge's own settings with every dial left to chance, and each of them changed: another ruler, and
 * another one after that. At a birth and after every change no conflict has a party that is no power of the place, both homes hold the same
 * conflicts, no want speaks of a conflict that stands no more, and the door's own proof holds of the conflicts, of what the record
 * remembers of them and of the wants (every such difference is on the step's list).
 * The other kinds of change that can take a power off the list stand in round2ConflictPeopleKinds.test.js.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { pointPeopleOf } from '../../../src/domain/people/pointPeople.js';
import { born, PER_SIZE, SIZES, staleQuarrels, staleWants, unlistedOfConflicts, wire } from './round2ConflictPeopleTowns.js';

/** @type {Array<[string, any]>} */
const TOWNS = [];
beforeAll(async () => { for (const size of SIZES) for (let n = 0; n < PER_SIZE; n += 1) TOWNS.push([`${size} ${n}`, await born(size, n)]); }, 120_000);

/** One change through the door, held to the door's own proof. @param {any} s @param {any} change @param {string} where */
const step = (s, change, where) => {
  const done = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s }, change));
  expect(done.ok, `${where} ${JSON.stringify(change)}: ${done.code}`).toBe(true);
  expect(unlistedOfConflicts(s, done.town.settlement, done.delta), `${where} ${change.kind}`).toEqual([]);
  return wire(done.town.settlement);
};
/** What must hold of a record, at a birth and after every change. @param {any} s @param {string} where */
const holds = (s, where) => {
  expect(staleQuarrels(s), `${where}: a conflict with a party that is no power of the place`).toEqual([]);
  expect(s.powerStructure.conflicts, `${where}: both homes`).toEqual(s.conflicts);
  expect(staleWants(s), `${where}: a want that speaks of a conflict which stands no more`).toEqual([]);
};

describe('no conflict keeps a power that has left the list', () => {
  test('at a birth, of every size', () => {
    expect(TOWNS.length).toBeGreaterThanOrEqual(60);
    for (const [at, s] of TOWNS) holds(s, at);
  });

  test('after another ruler is chosen, and another one after that', () => {
    let changed = 0, twice = 0, lost = 0, ended = 0, passed = 0;
    for (const [i, [at, s]] of TOWNS.entries()) {
      const other = rulerChoicesOf(s).filter((/** @type {any} */ r) => !r.on).map((/** @type {any} */ r) => r.id);
      if (!other.length) continue;
      const power = other[i % other.length];
      const after = step(s, { kind: 'choose-ruler', power }, at);
      holds(after, `${at}, ${power}`);
      changed += 1;
      const listed = new Set(after.powerStructure.factions.map((/** @type {any} */ f) => f.faction));
      const theirs = s.conflicts.filter((/** @type {any} */ c) => !c.parties.every((/** @type {string} */ name) => listed.has(name)));
      if (theirs.length) { lost += 1; if (after.conflicts.length < s.conflicts.length) ended += 1; }
      // one that passed with the seat: the new holder in the old one's place, the same matter, the same two people
      for (const c of theirs) {
        const now = after.conflicts.find((/** @type {any} */ x) => x.issue === c.issue && x.parties.includes(power) && !s.conflicts.some((/** @type {any} */ y) => JSON.stringify(y) === JSON.stringify(x)));
        if (!now) continue;
        expect([now.parties, now.stakes, now.intensity], `${at}, ${power}`).toEqual([c.parties.map((/** @type {string} */ name) => (listed.has(name) ? name : power)), c.stakes, c.intensity]);
        expect(pointPeopleOf(after, now).people, `${at}, ${power}: the people of the conflict that passed`).toEqual(pointPeopleOf(s, c).people);
        expect(pointPeopleOf(after, now).people.includes(null), `${at}, ${power}`).toBe(false);
        passed += 1;
      }
      const next = rulerChoicesOf(after).filter((/** @type {any} */ r) => !r.on && r.id !== s.powerStructure.governingName).map((/** @type {any} */ r) => r.id).at(-1);
      if (!next) continue;
      holds(step(after, { kind: 'choose-ruler', power: next }, `${at}, ${power}`), `${at}, ${power}, then ${next}`);
      twice += 1;
    }
    // the sweep stood on the class: settlements whose conflict named a power that left with the seat, conflicts that ended for it, and ones that passed
    expect([changed >= 50, twice >= 40, lost > 0, ended > 0, passed > 0], JSON.stringify({ changed, twice, lost, ended, passed })).toEqual([true, true, true, true, true]);
  }, 120_000);
});
