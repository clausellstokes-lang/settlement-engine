// TOWN FIT 2 (F6): THE WORDS OF A CRISIS'S FIT (src/copy/townFit.js :: crisisReasonSentence, crisisReturnSentence),
// drafted for the chair and the owner's striking. A case for every reason code and every code of what brings a held
// crisis back; and THE GUARANTEE: for every crisis of the catalogue, every size and every code, the sentence holds no
// "undefined", no empty place and no doubled space, and ends with one full stop.
import { describe, it, expect } from 'vitest';
import { crisisReasonSentence, crisisReturnSentence, crisisForceWarning } from '../../src/copy/townFit.js';
import { CRISIS_REASON_CODES, CRISIS_RETURN_CODES } from '../../src/domain/townEdit/crisisFit.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';

const ctx = (over = {}) => ({ townName: 'Eastwick', townSize: 'village', population: 640, crisis: 'famine', ...over });

describe('a sentence for every reason of a crisis', () => {
  const cases = [
    [{ code: 'not-in-catalogue' }, ctx({ crisis: 'dragon_tax' }), 'This crisis is not in the Compendium.'],
    [{ code: 'already-held' }, ctx(), 'Eastwick already faces this crisis.'],
    [{ code: 'needs-size', townSize: 'village', needs: 'town' }, ctx(), 'Needs a town or larger. Eastwick is a village of 640.'],
    [{ code: 'settings-chose', chosen: ['wartime'] }, ctx(), "Eastwick's crises were chosen when it was forged."],
    [{ code: 'count-full', held: 2, most: 2 }, ctx(), 'Eastwick already has two crises, the most a settlement is forged with.'],
    [{ code: 'theme', profile: 'grounded', topics: ['slavery'] }, ctx(), "Outside Eastwick's themes."],
  ];
  it('covers every code', () => {
    expect(new Set(cases.map(([r]) => r.code))).toEqual(new Set(CRISIS_REASON_CODES));
  });
  it.each(cases.map(([r, c, want]) => [r.code, r, c, want]))('%s', (_code, reason, context, want) => {
    expect(crisisReasonSentence(reason, context)).toBe(want);
  });
});

describe('the warning beside "Add anyway" for a crisis (the chair\'s word of 22:06 UTC)', () => {
  it('reads as drafted, the town named', () => {
    expect(crisisForceWarning('Eastwick')).toBe('You can add it anyway. The simulator would not bring this crisis here, so parts of Eastwick may stop adding up.');
  });
});

describe('a sentence for every thing that brings a held crisis back', () => {
  const cases = [
    [{ code: 'chosen-in-settings' }, "Chosen in Eastwick's settings."],
    [{ code: 'authored-event' }, 'Added by an event.'],
    [{ code: 'brought-by-isolation', townSize: 'hamlet', route: 'isolated', byDraw: true }, 'An isolated hamlet can fall into famine.'],
  ];
  it('covers every code', () => {
    expect(new Set(cases.map(([r]) => r.code))).toEqual(new Set(CRISIS_RETURN_CODES));
  });
  it.each(cases.map(([r, want]) => [r.code, r, want]))('%s', (_code, ret, want) => {
    expect(crisisReturnSentence(ret, ctx())).toBe(want);
  });
});

describe('THE GUARANTEE on the sentences', () => {
  it('no "undefined", no empty place, no doubled space, one full stop at the end', () => {
    const sizes = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
    const all = [];
    for (const crisis of Object.keys(STRESS_TYPE_MAP)) {
      for (const townSize of sizes) {
        const c = ctx({ crisis, townSize, population: 12000 });
        for (const code of CRISIS_REASON_CODES) all.push(crisisReasonSentence({ code, townSize, needs: 'town', held: 3, most: 2, chosen: [] }, c));
        for (const code of CRISIS_RETURN_CODES) all.push(crisisReturnSentence({ code, townSize, route: 'isolated' }, c));
      }
    }
    expect(all.length).toBe(15 * 6 * (CRISIS_REASON_CODES.length + CRISIS_RETURN_CODES.length));
    const bad = all.filter((t) => !t || /undefined|null|NaN|\s\s|\s[.,:]|\(\s*\)|^\s|\s$/.test(t) || !/[^.]\.$/.test(t) || /\.\.$/.test(t));
    expect(bad).toEqual([]);
  });
});
