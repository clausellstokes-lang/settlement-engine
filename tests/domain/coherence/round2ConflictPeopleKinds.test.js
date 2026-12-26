/**
 * round2ConflictPeopleKinds.test.js: ROUND 2, THE SAME CLASS OVER THE OTHER KINDS OF CHANGE that can take a power off the list (see
 * round2ConflictPeople.test.js for the rule): another government, a crisis that comes and one that goes, an institution removed and built again,
 * another size. What stays for its maker's sake stands in round2ConflictPeopleMakers.test.js.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { oneStepOfEach } from '../townEdit/oneStepOfEach.js';
import { born, SIZES, staleQuarrels, staleWants, unlistedOfConflicts, wire } from './round2ConflictPeopleTowns.js';

const EACH = 2;
/** @type {Array<[string, any]>} */
const TOWNS = [];
beforeAll(async () => { for (const size of SIZES) for (let n = 0; n < EACH; n += 1) TOWNS.push([`${size} ${n}`, await born(size, n)]); }, 120_000);

/** @param {any} s @param {any} change */
const through = (s, change) => /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s }, change));
/** @param {any} s @param {string} where */
const holds = (s, where) => {
  expect(staleQuarrels(s), `${where}: a conflict with a party that is no power of the place`).toEqual([]);
  expect(s.powerStructure.conflicts, `${where}: both homes`).toEqual(s.conflicts);
  expect(staleWants(s), `${where}: a want that speaks of a conflict which stands no more`).toEqual([]);
};
const KINDS = ['choose-government', 'add-crisis', 'remove-crisis', 'remove-institution', 'change-place'];

describe('no conflict keeps a power that has left the list, whatever the change', () => {
  test('another government, a crisis in and out, an institution removed, another size; and an occupation in and out', () => {
    let changed = 0;
    for (const [at, s] of TOWNS) {
      for (const change of oneStepOfEach(s).filter((/** @type {any} */ c) => KINDS.includes(c.kind))) {
        const done = through(s, change);
        if (!done.ok) continue;
        expect(unlistedOfConflicts(s, done.town.settlement, done.delta), `${at} ${change.kind}`).toEqual([]);
        holds(wire(done.town.settlement), `${at}, ${change.kind}`);
        changed += 1;
        // an institution that went and is built again brings back what it kept (houseKept.js), and no conflict of a power that is gone
        const again = change.kind === 'remove-institution' && change.name ? through(wire(done.town.settlement), { kind: 'add-institution', name: change.name }) : null;
        if (again?.ok) { holds(wire(again.town.settlement), `${at}, ${change.name} removed and built again`); changed += 1; }
      }
      // the crisis that brings powers of its own and takes them along again
      if (s.stress?.some?.((/** @type {any} */ x) => x.type === 'occupied')) continue;
      const under = through(s, { kind: 'add-crisis', type: 'occupied' });
      if (!under.ok) continue;
      holds(wire(under.town.settlement), `${at}, occupied`);
      const back = through(wire(under.town.settlement), { kind: 'remove-crisis', type: 'occupied' });
      expect(back.ok, `${at}: ${back.code}`).toBe(true);
      holds(wire(back.town.settlement), `${at}, occupied and free again`);
      changed += 2;
    }
    expect(changed).toBeGreaterThanOrEqual(60);
  }, 120_000);
});
