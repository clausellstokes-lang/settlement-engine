/** The facts of price: read off the stored steps; where none are stored a line stands as it did. */
import { describe, expect, it } from 'vitest';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { PRICE_WARE_WORDS, atomHolds, declarationAdmits, declarationOf } from '../../../src/domain/facts/factVocabulary.js';

const at = (steps) => factsOf({ economicState: { priceSteps: Object.entries(steps).map(([ware, step]) => ({ ware, step })) } });
const old = factsOf({ economicState: {} });
const admits = (facts, line) => declarationAdmits(declarationOf(line), facts).admitted;

describe('what costs more or less than usual', () => {
  it('names the goods by their steps', () => {
    const f = at({ bread: 'double', ale: 'half_more', wool: 'quarter_less', tools: 'quarter_more' });
    const held = ['dear: bread', 'very dear: bread', 'dear: ale', 'cheap: wool', 'dear food', 'dear any'];
    const not = ['very dear: ale', 'dear: tools', 'dear: wool', 'dear: salt', 'cheap: bread', 'prices steady'];
    expect(held.filter((a) => atomHolds(a, f) !== true)).toEqual([]);
    expect(not.filter((a) => atomHolds(a, f) !== false)).toEqual([]);
  });
  it('dear food is one of five; steady reaches from a quarter less to a quarter more', () => {
    expect(['grain', 'flour', 'bread', 'meat', 'fish', 'ale', 'cheese'].filter((w) => atomHolds('dear food', at({ [w]: 'triple' })))).toEqual(['grain', 'flour', 'bread', 'meat', 'fish']);
    expect([{}, { ale: 'quarter_less', salt: 'quarter_more' }, { ale: 'half' }, { ale: 'half_more' }].map((s) => atomHolds('prices steady', at(s)))).toEqual([true, true, false, false]);
  });
  it('a ware outside the list is no atom', () => {
    expect(PRICE_WARE_WORDS.length).toBe(new Set(PRICE_WARE_WORDS).size);
    expect(() => atomHolds('dear: gold', old)).not.toThrow();
    expect(admits(old, { needs: ['dear: gold'] })).toBe(false);
  });
});

describe('a settlement that stores no prices', () => {
  it('answers none of them; the line stands as it did and its twin stays out', () => {
    for (const atom of ['dear: bread', 'very dear: bread', 'cheap: ale', 'dear food', 'dear any', 'prices steady']) {
      expect(atomHolds(atom, old), atom).toBeUndefined();
      expect(admits(old, { needs: [atom] }), atom).toBe(true);
      expect(admits(null, { needs: [atom] }), atom).toBe(true);
      expect(admits(old, { excludes: [atom] }), atom).toBe(false);
    }
  });
  it('where prices are stored the line and its twin take turns, and other atoms are refused as before', () => {
    const steady = at({});
    expect([admits(steady, { needs: ['dear any'] }), admits(steady, { excludes: ['dear any'] })]).toEqual([false, true]);
    expect(admits(old, { needs: ['dear any', 'stores: ≥ 3'] })).toBe(false);
  });
});
