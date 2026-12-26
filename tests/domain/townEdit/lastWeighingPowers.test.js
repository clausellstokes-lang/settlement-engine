/**
 * lastWeighingPowers.test.js: THE LAST WEIGHING OF A STEP MAY BRING OR TAKE A POWER (placesAnew.js). The conflicts of the powers that are
 * gone or back are asked before a standing crisis is weighed once more (peaceEnds.js :: endAtPeace), and that weighing can move the list of
 * powers after them. So where it has moved the list, they are asked once more: no conflict is left naming a power that is off the list
 * until the next change.
 *
 * The weighing is stood in for here, through the one door on a forged settlement: no settlement of the searches made it move the list by
 * itself, so the case sets what the weighing leaves.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

const weighing = vi.hoisted(() => ({ lay: /** @type {null | ((before: any, s: any) => void)} */ (null) }));
vi.mock('../../../src/domain/townEdit/crisisWeighed.js', async (original) => {
  const real = /** @type {any} */ (await original());
  return { ...real, weighedInCrisis: (/** @type {any} */ before, /** @type {any} */ s, /** @type {any} */ work) => (weighing.lay ? weighing.lay(before, s) : real.weighedInCrisis(before, s, work)) };
});

import { forged } from '../../helpers/forgedTown.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { goneQuarrelsOf } from '../../../src/domain/townEdit/peaceEnds.js';

/** @type {any[]} */ const TOWNS = [];
beforeAll(async () => { for (const [size, seed] of [['town', 'peace-3'], ['city', 'peace-5'], ['village', 'peace-1']]) TOWNS.push(await forged(size, seed)); }, 120_000);

describe('the last weighing moved the list of powers', () => {
  test('it took a power: the conflict that power stood in ends in the same step, and is kept for its return', () => {
    let seen = 0;
    for (const born of TOWNS) {
      const ruler = born.powerStructure.governingName;
      const quarrel = born.conflicts.find((/** @type {any} */ c) => !c.parties.includes(ruler));
      if (!quarrel) continue;
      // a tie between two people of neither power, so that no peace is made across the conflict by the step itself
      const theirs = new Set(born.npcs.filter((/** @type {any} */ p) => p.memberships?.some((/** @type {any} */ m) => quarrel.parties.includes(m.power))).map((/** @type {any} */ p) => String(p.id)));
      const tie = born.relationships.find((/** @type {any} */ t) => t.id != null && !theirs.has(String(t.from)) && !theirs.has(String(t.to)));
      if (!tie) continue;
      const lost = quarrel.parties[1];
      weighing.lay = (_before, s) => { s.powerStructure = { ...s.powerStructure, factions: s.powerStructure.factions.filter((/** @type {any} */ f) => f.faction !== lost) }; };
      const done = /** @type {any} */ (applyTownChange({ id: 'x', settlement: structuredClone(born) }, { kind: 'remove-tie', id: String(tie.id) }));
      weighing.lay = null;
      if (!done.ok) continue;
      const after = done.town.settlement;
      const listed = new Set(after.powerStructure.factions.map((/** @type {any} */ f) => f.faction));
      if (listed.has(lost)) continue; // the step did not reach the weighing: its places did not move
      expect(after.conflicts.filter((/** @type {any} */ c) => !c.parties.every((/** @type {string} */ name) => listed.has(name))).map((/** @type {any} */ c) => c.parties), `${born.name}: ${lost}`).toEqual([]);
      expect(goneQuarrelsOf(after).map((m) => m.was.issue)).toContain(quarrel.issue);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  });
});
