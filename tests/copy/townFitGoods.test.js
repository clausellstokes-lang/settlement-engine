// TOWN FIT 2 (F7): THE WORDS OF A TRADE GOOD'S FIT (src/copy/townFit.js :: goodReasonSentence, goodFactSentence,
// goodForceWarning), drafted for the chair's ruling, built into no page. A case for every reason and every fact; the
// warning and the cap in the chair's form; and THE GUARANTEE: for every resource, every size and every code, the sentence
// holds no "undefined", no empty place and no doubled space, and ends with one full stop.
import { describe, it, expect } from 'vitest';
import { goodReasonSentence, goodFactSentence, goodForceWarning } from '../../src/copy/townFit.js';
import { GOOD_REASON_CODES, GOOD_FACT_CODES } from '../../src/domain/townEdit/goodFit.js';
import { RESOURCE_DATA } from '../../src/data/goods/identity.js';

const ctx = (over = {}) => ({ townName: 'Eastwick', townSize: 'village', population: 640, ...over });

describe('a sentence for every reason of a trade good', () => {
  const cases = [
    [{ code: 'not-in-universe' }, 'No trade makes this good.'],
    [{ code: 'already-held' }, 'Eastwick already sends it out.'],
    [{ code: 'isolated-small', townSize: 'hamlet' }, 'Eastwick is an isolated hamlet: nothing leaves it.'],
    [{ code: 'under-siege' }, 'Eastwick is under siege: nothing leaves it.'],
    [{ code: 'theme' }, "Outside Eastwick's themes."],
    [{ code: 'no-resource', resources: ['iron_deposits', 'fishing_grounds'] }, 'Needs iron ore deposits or fishing grounds nearby.'],
    [{ code: 'resource-spent', resources: ['marshlands'] }, 'Nothing is left of the marshlands near Eastwick.'],
    [{ code: 'no-house-digs', resource: 'iron_deposits' }, 'No institution in Eastwick works the iron ore deposits.'],
    [{ code: 'no-house-finishes' }, 'No institution in Eastwick finishes it.'],
    [{ code: 'eats-what-it-grows' }, 'Eastwick eats all the food it grows.'],
    [{ code: 'chain-not-at-work', chains: ['grain'] }, 'Its trade is not at work in Eastwick.'],
    [{ code: 'chain-sends-two', chain: 'grain' }, 'Its trade in Eastwick sends out two goods, and this is not one of them.'],
  ];
  it('covers every code', () => {
    expect(new Set(cases.map(([r]) => r.code))).toEqual(new Set(GOOD_REASON_CODES));
  });
  it.each(cases.map(([r, want]) => [r.code, r, want]))('%s', (_code, reason, want) => {
    expect(goodReasonSentence(reason, ctx())).toBe(want);
  });
});

describe('a sentence for every fact, none of which stops an add', () => {
  const cases = [
    [{ code: 'cap', count: 12, most: 12 }, 'Eastwick already exports twelve goods, the most the simulator writes.'],
    [{ code: 'folded', under: 'Grain surplus' }, 'Counted under Grain surplus, which Eastwick already sends out.'],
    [{ code: 'by-sea-only', most: 3 }, 'Under siege, Eastwick sends out three goods by sea at most.'],
    [{ code: 'occupied', most: 5 }, 'Under occupation, Eastwick sends out five goods at most, taxed.'],
  ];
  it('covers every code', () => {
    expect(new Set(cases.map(([r]) => r.code))).toEqual(new Set(GOOD_FACT_CODES));
  });
  it.each(cases.map(([r, want]) => [r.code, r, want]))('%s', (_code, fact, want) => {
    expect(goodFactSentence(fact, ctx())).toBe(want);
  });
  it('the warning beside "Add anyway", in the chair\'s form', () => {
    expect(goodForceWarning('Eastwick')).toBe('You can add it anyway. The simulator would not send this out from here, so parts of Eastwick may stop adding up.');
  });
});

describe('THE GUARANTEE on the sentences', () => {
  it('no "undefined", no empty place, no doubled space, one full stop at the end', () => {
    const all = [];
    const sizes = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
    for (const rk of Object.keys(RESOURCE_DATA)) {
      for (const townSize of sizes) {
        const c = ctx({ townSize });
        for (const code of GOOD_REASON_CODES) all.push(goodReasonSentence({ code, townSize, resources: [rk, 'timber'], resource: rk, chains: [], chain: 'x' }, c));
        for (const code of GOOD_FACT_CODES) all.push(goodFactSentence({ code, count: 12, most: 12, under: 'Grain surplus' }, c));
      }
    }
    expect(all.length).toBe(Object.keys(RESOURCE_DATA).length * 6 * (GOOD_REASON_CODES.length + GOOD_FACT_CODES.length));
    const bad = all.filter((t) => !t || /undefined|null|NaN|\s\s|\s[.,:]|\(\s*\)|^\s|\s$/.test(t) || !/[^.]\.$/.test(t) || /\.\.$/.test(t));
    expect(bad).toEqual([]);
  });
});
