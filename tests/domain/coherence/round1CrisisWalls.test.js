/**
 * round1CrisisWalls.test.js: R1 CRISIS, the chair's round 2, class 1: a line that praises the works or the force asks whether the works are kept up and the
 * force has its arms, at a birth and after a change. What the pages print is read here, and the two facts beside it: the upkeep the
 * Defence page prints and the want that an institution's own entry prints.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birth, changed, ready, SIZES } from '../../helpers/round2Changes.js';
import { defenseForcesProse, defenseMilitaryStatusProse, defensePostureProse, defenseStateProse, defenseSupportingProse, defenseThreatProse, defenseWallRationaleProse } from '../../../src/domain/display/stateProse/defenseStateProse.js';
import { deriveDefenseReadiness, deriveGuardAssessment } from '../../../src/domain/display/defenseDisplay.js';
import { standingDefenseForces } from '../../../src/domain/institutions/defenseInstitutionBuckets.js';
import { supplyOfHouse } from '../../../src/domain/display/supplyShown.js';

/** Every sentence of the Defence page that the desks draw. @param {any} s @returns {string} */
const drawn = (s) => JSON.stringify([defenseForcesProse, defenseMilitaryStatusProse, defensePostureProse, defenseStateProse, defenseSupportingProse, defenseThreatProse, defenseWallRationaleProse].map((desk) => desk(s, { seed: s.name })), (key, value) => (key === 'field' ? undefined : value)); // `field`: the stored line a maker may edit, printed through deriveGuardAssessment alone
const KEPT_UP = /keeps? (?:its [^.]*|the line around it) in repair|does keep its [^.]* in repair|still mends its|the works are kept up|and its works are both in good order|its defences are in good order|both in good order|keeps the equipment maintained|Fresh repairs show/;
const WELL_ARMED = /well equipped|properly equipped|its defences are in good order|both in good order|keeps the equipment maintained|strongly defended|looks well enough defended|There is enough here to turn away raiders|the watch is (?:far stronger|too strong)|any attacker would think again|an army would pay dearly/;
/** @param {any} s @returns {string[]} */
function faults(s) {
  const forces = standingDefenseForces(s);
  const page = `${drawn(s)} ${deriveGuardAssessment(s, { audience: 'owner' })} ${deriveDefenseReadiness(s).map((r) => r.assess).join(' ')}`;
  const gate = s.defenseProfile?.economicGates?.military;
  const unkept = forces.walls.present && (gate < 1 || [].concat(s.stress || []).some((e) => e?.type === 'politically_fractured'));
  const unarmed = ['garrison', 'watch', 'militia', 'mercenary'].some((k) => forces[k].names.some((n) => { const lack = supplyOfHouse(s, n); return lack && lack.state !== 'bought' && /iron|weapons/i.test(lack.words); }));
  const at = (re) => page.slice(Math.max(0, re.exec(page)?.index - 60), re.exec(page)?.index + 60);
  return [unkept && KEPT_UP.exec(page) && `the works want repair: ${at(KEPT_UP)}`, unarmed && WELL_ARMED.exec(page) && `the force is short of arms: ${at(WELL_ARMED)}`].filter(Boolean);
}

beforeAll(ready, 60000);
describe('the works and the force are praised only as they stand', () => {
  it.each(SIZES)('at a birth, and after an import of iron, arms or horses is taken off: %s', (size) => {
    const wrong = []; let after = 0;
    for (let i = 0; i < 60; i += 1) {
      const s = birth(size, `r2-walls-${size}-${i}`, i % 6 === 0 ? 'politically_fractured' : undefined);
      wrong.push(...faults(s));
      const next = i % 4 === 0 ? changed(s, 'an import of iron, arms or horses taken off') : null;
      if (next) { after += 1; wrong.push(...faults(next)); }
    }
    expect(size === 'thorp' || after > 0, 'imports were taken off').toBe(true);
    expect([...new Set(wrong)]).toEqual([]);
  }, 60000);
});
