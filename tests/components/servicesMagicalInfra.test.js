/**
 * servicesMagicalInfra.test.js: a need met through magical trade infrastructure is met.
 *
 * In an isolated town a need that no road can bring is short, except where the generator has already marked it as met through a teleport or
 * airship channel ("Supplied via magical trade infrastructure: ..."). The page then says nothing of it (`domain/display/supplyShown.js`).
 */
import { describe, test, expect } from 'vitest';

import { rowMarkText, supplyOfHouse } from '../../src/domain/display/supplyShown.js';

const MAGICAL = {
  institution: 'Bakery', resource: 'Grain', severity: 'vulnerable',
  impact: 'Supplied via magical trade infrastructure: teleportation imports replace road access.',
};
const SEVERED = {
  institution: 'Market square', resource: 'Trade access + grain', severity: 'critical',
  impact: 'No trade access. Running on existing stockpiles only.',
};

const settlement = (deps, route = 'isolated') => ({
  config: { tradeRouteAccess: route },
  institutions: [{ name: 'Bakery' }, { name: 'Market square' }],
  economicState: { tradeDependencies: deps },
});

describe('magical infrastructure supplies an isolated town', () => {
  test('a need met by magic leaves no mark and no pill on the institution or its service', () => {
    const s = settlement([MAGICAL]);
    expect(supplyOfHouse(s, 'Bakery')).toBeNull();
    expect(rowMarkText(s, 'house', s.institutions[0])).toBeNull();
    expect(rowMarkText(s, 'service', { name: 'Fresh bread', institution: 'Bakery' })).toBeNull();
  });

  test('a need that nothing meets on an isolated route is short', () => {
    const lack = supplyOfHouse(settlement([SEVERED]), 'Market square');
    expect([lack?.state, lack?.mark]).toEqual(['short', 'Short of grain.']);
  });

  test('the need met by magic decides where an institution has both', () => {
    expect(supplyOfHouse(settlement([MAGICAL, { ...SEVERED, institution: 'Bakery' }]), 'Bakery')).toBeNull();
  });
});
