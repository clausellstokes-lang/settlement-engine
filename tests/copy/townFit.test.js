// TOWN FIT 1 (F4, F5): THE WORDS OF AN INSTITUTION'S FIT (src/copy/townFit.js), as the chair ruled them at 20:19 UTC on
// 2026-12-18. A case for every reason code; the size line in its three forms; the warning in its two; and THE GUARANTEE:
// for every catalogue name and every code, the sentence holds no "undefined", no empty place and no doubled space, and
// ends with one full stop.
import { describe, it, expect } from 'vitest';
import {
  sizeSpan, peopleValue, reasonSentence, sizeNote, takesInSentence, joinWords, ALL_SIZES, ADD_ANYWAY, forceWarning,
} from '../../src/copy/townFit.js';
import { FIT_REASON_CODES } from '../../src/domain/townEdit/institutionFit.js';
import { allInstitutionSizes } from '../../src/domain/townEdit/institutionSizes.js';

const ctx = (over = {}) => ({ townName: 'Eastwick', townSize: 'town', population: 3200, institution: 'Mint', needs: null, ...over });

describe('the size line (as drawn)', () => {
  it('one size alone, a span to the largest, a span between two', () => {
    expect(sizeSpan({ smallest: 'village', largest: 'village' })).toBe('Village');
    expect(sizeSpan({ smallest: 'metropolis', largest: 'metropolis' })).toBe('Metropolis');
    expect(sizeSpan({ smallest: 'town', largest: 'metropolis' })).toBe('Town and larger');
    expect(sizeSpan({ smallest: 'hamlet', largest: 'village' })).toBe('Hamlet to village');
    expect(sizeSpan({ smallest: 'thorp', largest: 'village' })).toBe('Thorpe to village');
  });
  it('the people line, the filter word, the press', () => {
    expect(peopleValue(10000)).toBe('10,000 or more');
    expect(ALL_SIZES).toBe('All sizes');
    expect(ADD_ANYWAY).toBe('Add anyway');
  });
});

describe('a sentence for every reason code', () => {
  const cases = [
    [{ code: 'size-above', smallest: 'metropolis', largest: 'metropolis' }, ctx({ institution: 'Gambling district' }), 'Gambling district is for a metropolis: 15,000 people or more. Eastwick is a town of 3,200.'],
    [{ code: 'size-above', smallest: 'city', largest: 'metropolis' }, ctx({ institution: "Thieves' guild chapter", needs: 10000 }), "Thieves' guild chapter is for a city or larger: 10,000 people or more. Eastwick is a town of 3,200."],
    [{ code: 'size-below', smallest: 'hamlet', largest: 'village' }, ctx({ townSize: 'city', population: 12000, institution: 'Communal root cellar' }), 'Communal root cellar is for a hamlet up to a village. Eastwick is a city of 12,000.'],
    [{ code: 'population', population: 9088, needs: 10000 }, ctx({ institution: 'Bardic college' }), 'Bardic college needs 10,000 people. Eastwick has 9,088.'],
    [{ code: 'needs-institution', anyOf: ['Coaching inn'] }, ctx(), 'Needs Coaching inn in Eastwick.'],
    [{ code: 'needs-institution', anyOf: ['Coaching inn', 'Hostelry'] }, ctx(), 'Needs Coaching inn or Hostelry in Eastwick.'],
    [{ code: 'route-needed', anyOf: ['port', 'river'], orTerrain: [] }, ctx(), 'Needs a port or river route.'],
    [{ code: 'route-needed', anyOf: ['port', 'river'], orTerrain: ['coastal'] }, ctx(), 'Needs a port or river route, or coastal land.'],
    [{ code: 'route-forbidden', route: 'isolated' }, ctx(), 'Not found on an isolated route.'],
    [{ code: 'terrain-needed', anyOf: ['forest', 'mountain'] }, ctx(), 'Needs forest or mountain land.'],
    [{ code: 'resource-forbidden', resources: ['marshlands'] }, ctx(), 'Marshlands nearby rules it out.'],
    [{ code: 'excluded-by', institutions: ['Town watch'] }, ctx(), 'Cannot stand beside Town watch.'],
    [{ code: 'group-seat-held', group: 'tanneryScale', holder: 'Tanners' }, ctx(), 'Only one of its kind stands in a settlement, and Eastwick has Tanners.'],
    [{ code: 'magic-absent', forgeRefuses: true }, ctx(), 'Magic does not work in this world.'],
    [{ code: 'sea-needed', forgeRefuses: true }, ctx(), 'Needs the sea.'],
    [{ code: 'theme', profile: 'grounded' }, ctx(), "Outside Eastwick's themes."],
    [{ code: 'never-offered', cause: 'route' }, ctx(), 'Not forged on this route.'],
    [{ code: 'never-offered', cause: 'magic-level' }, ctx(), 'Needs stronger magic.'],
    [{ code: 'never-offered', cause: 'settings' }, ctx(), 'Not forged with these settings.'],
    [{ code: 'land-withholds' }, ctx(), 'The land here cannot support it.'],
    [{ code: 'deposit-withholds' }, ctx(), 'Needs a deposit the land lacks.'],
    [{ code: 'planar-needs-circle' }, ctx(), 'Needs a teleportation circle.'],
    [{ code: 'absorbed-by', larger: ['Mint (official)'] }, ctx(), 'Eastwick already has its larger form, Mint (official).'],
    [{ code: 'not-in-catalogue' }, ctx({ institution: 'Moon well' }), 'Moon well is not in the Compendium.'],
  ];
  it('covers every code', () => {
    expect(new Set(cases.map(([r]) => r.code))).toEqual(new Set(FIT_REASON_CODES));
  });
  it.each(cases.map(([r, c, want]) => [r.code, r, c, want]))('%s', (_code, reason, context, want) => {
    expect(reasonSentence(reason, context)).toBe(want);
  });
  it('the short note, what it takes in, the joins', () => {
    expect(sizeNote(1, 'town')).toBe('Larger than a town.');
    expect(sizeNote(-2, 'city')).toBe('Smaller than a city.');
    expect(sizeNote(0, 'town')).toBeNull();
    expect(takesInSentence(['Mint'])).toBe('Takes in Mint.');
    expect(takesInSentence(['Town watch', 'Citizen militia'])).toBe('Takes in Town watch and Citizen militia.');
    expect(takesInSentence([])).toBeNull();
    expect(joinWords(['A', 'B', 'C'])).toBe('A, B and C');
    expect(joinWords(['A', 'B'], 'or')).toBe('A or B');
  });

  it('the warning (as drawn), and its hard form where the forge itself refuses', () => {
    expect(forceWarning('Eastwick', false)).toBe('You can add it anyway. The simulator would not place it here, so parts of Eastwick may stop adding up.');
    expect(forceWarning('Eastwick', true)).toBe('You can add it anyway. The simulator never places it here, even when forced, so parts of Eastwick may stop adding up.');
  });
});

/** Every catalogue name under every code, with the facts that code carries. */
export function everySentence() {
  const names = allInstitutionSizes();
  const out = [];
  for (const s of names) {
    const other = names[(names.indexOf(s) + 1) % names.length].name;
    const facts = {
      'size-above': { smallest: s.smallest, largest: s.largest },
      'size-below': { smallest: s.smallest, largest: s.largest },
      population: { population: 999, needs: s.population ?? 1000 },
      'needs-institution': { anyOf: [other, s.name] },
      'route-needed': { anyOf: ['port', 'river', 'mountain_pass'], orTerrain: ['coastal', 'riverside'] },
      'route-forbidden': { route: 'mountain_pass' },
      'terrain-needed': { anyOf: ['forest', 'hills', 'mountain'] },
      'resource-forbidden': { resources: ['marshlands', 'fertile_floodplain'] },
      'excluded-by': { institutions: [other] },
      'group-seat-held': { group: 'g', holder: other },
      'never-offered': { cause: 'settings' },
      'absorbed-by': { larger: [other, s.name] },
    };
    for (const code of FIT_REASON_CODES) {
      out.push(reasonSentence({ code, ...(facts[code] || {}) }, ctx({ institution: s.name, needs: s.population })));
    }
    out.push(takesInSentence([s.name, other]));
  }
  return out;
}

describe('THE GUARANTEE on the sentences', () => {
  it('no "undefined", no empty place, no doubled space, one full stop at the end', () => {
    const all = everySentence();
    expect(all.length).toBe(allInstitutionSizes().length * (FIT_REASON_CODES.length + 1));
    const bad = all.filter((t) => !t || /undefined|null|NaN|\s\s|\s[.,:]|\(\s*\)|^\s|\s$/.test(t) || !/[^.]\.$/.test(t) || /\.\.$/.test(t));
    expect(bad).toEqual([]);
  });
});
