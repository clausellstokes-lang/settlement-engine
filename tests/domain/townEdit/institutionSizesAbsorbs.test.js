// TOWN FIT 1, units F2 and F3: THE SIZES OF AN INSTITUTION (src/domain/townEdit/institutionSizes.js) and WHAT IT
// WOULD TAKE IN (src/domain/townEdit/institutionAbsorbs.js). The sizes are pinned against the catalogue for every
// row; the ladder on a town with each rung of a ladder. Both draw nothing and change nothing (deep-frozen towns).
import { describe, it, expect } from 'vitest';
import { institutionalCatalog, INSTITUTION_TIERS, institutionRowGuards } from '../../../src/data/institutionalCatalog.js';
import { institutionSizes, allInstitutionSizes, sizeSteps } from '../../../src/domain/townEdit/institutionSizes.js';
import { institutionAbsorbs } from '../../../src/domain/townEdit/institutionAbsorbs.js';

describe('F2: the sizes, against the catalogue for every row', () => {
  const listed = new Map();
  for (const tier of INSTITUTION_TIERS) {
    for (const rows of Object.values(institutionalCatalog[tier])) {
      for (const name of Object.keys(rows)) (listed.get(name) || listed.set(name, []).get(name)).push(tier);
    }
  }
  it('one entry for every catalogue name, and no other', () => {
    expect(allInstitutionSizes().map((s) => s.name).sort()).toEqual([...listed.keys()].sort());
  });
  it.each([...listed.entries()])('%s', (name, tiers) => {
    const sizes = institutionSizes(name);
    expect(sizes.sizes).toEqual(tiers);
    expect(sizes.smallest).toBe(tiers[0]);
    expect(sizes.largest).toBe(tiers[tiers.length - 1]);
    const floor = institutionRowGuards(tiers[0], name)?.minPopulation;
    expect(sizes.population).toBe(typeof floor === 'number' ? floor : null);
  });
  it('steps above and below a town', () => {
    expect(sizeSteps('Town watch', 'town')).toBe(0);
    expect(sizeSteps("Furrier's district", 'town')).toBe(1);
    expect(sizeSteps('Subsistence farming', 'metropolis')).toBeLessThan(0);
    expect(sizeSteps('No such house', 'town')).toBeNull();
    expect(institutionSizes('No such house')).toBeNull();
  });
});

const frozenTown = (names, extra = {}) => Object.freeze({
  tier: 'town',
  institutions: Object.freeze(names.map((name) => Object.freeze({ name, source: 'generated', ...(extra[name] || {}) }))),
});

describe('F3: what an institution would take in, on a town with each rung of a ladder', () => {
  const ladder = ['Citizen militia', 'Town watch', 'Professional city watch'];
  it('the larger form takes in each smaller rung the town holds', () => {
    const t = frozenTown(['Citizen militia', 'Town watch']);
    expect(institutionAbsorbs(t, 'Professional city watch')).toEqual({
      name: 'Professional city watch',
      takesIn: [{ name: 'Citizen militia', protected: false }, { name: 'Town watch', protected: false }],
      takenInBy: [],
    });
  });
  it('the smaller form is taken in by each larger rung the town holds', () => {
    const t = frozenTown(['Town watch', 'Professional city watch']);
    expect(institutionAbsorbs(t, 'Citizen militia').takenInBy.map((e) => e.name)).toEqual(['Town watch', 'Professional city watch']);
    expect(institutionAbsorbs(t, 'Citizen militia').takesIn).toEqual([]);
  });
  it.each(ladder)('the middle and every rung read both ways (%s)', (rung) => {
    const t = frozenTown(ladder.filter((n) => n !== rung));
    const at = ladder.indexOf(rung);
    const got = institutionAbsorbs(t, rung);
    expect(got.takesIn.map((e) => e.name)).toEqual(ladder.slice(0, at));
    expect(got.takenInBy.map((e) => e.name)).toEqual(ladder.slice(at + 1));
  });
  it('the subsumption rules are read too, and a protected house says so', () => {
    const t = frozenTown(['Money changers'], { 'Money changers': { source: 'forced', forcedByToggle: true } });
    expect(institutionAbsorbs(t, 'Banking houses').takesIn).toEqual([{ name: 'Money changers', protected: true }]);
  });
  it('a house of no ladder takes in nothing', () => {
    expect(institutionAbsorbs(frozenTown(['Town watch']), 'Brewer')).toEqual({ name: 'Brewer', takesIn: [], takenInBy: [] });
  });
});
