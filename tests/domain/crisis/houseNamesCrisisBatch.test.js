/**
 * houseNamesCrisisBatch.test.js - NAMES BUILD 2, unit 2 (CN-4), batch `src/domain/crisis`: A HOUSE A CRISIS HOOK NAMES
 * (the cast hook's holder, the lever hook's house) READS THE DOOR, handed the record the hooks are composed for and
 * nothing else (the chair's N-8 point 4 (a) and (b); N-16 point 4 (a)).
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. A town of the six and a record that names no culture print no "ZZ " at all.
 *
 * REDS WHEN: in a town of the five or a blend a hook names the house by the seam's label and not the door's; or a town
 * of the six, or a record that names no culture, prints a door cell there.
 */
import { describe, expect, test, vi } from 'vitest';
import { everyRow } from '../../helpers/everyRow.js';

const FIVE = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
vi.mock('../../../src/data/houseNamesByCulture.js', () => {
  /** @param {string} key */
  const rowOf = (key) => Object.fromEntries([...FIVE, 'plain'].map((c) => [c, `ZZ ${key}`]));
  const table = new Proxy({}, {
    get: (_, key) => (typeof key === 'string' ? rowOf(key) : undefined),
    getOwnPropertyDescriptor: (_, key) => (typeof key === 'string' ? { value: rowOf(key), enumerable: false, configurable: true, writable: false } : undefined),
    has: (_, key) => typeof key === 'string',
    ownKeys: () => [],
  });
  return { HOUSE_NAMES_BY_CULTURE: table };
});

const { crisisHooksOf, houseInProse } = await import('../../../src/domain/crisis/crisisHooks.js');
const { CAST_REASONS, STAKE_REASONS } = await import('../../../src/domain/crisis/crisisCast.js');

const CASES = /** @type {const} */ ([['south_asian', true], ['mesoamerican', true], ['mixed', true], ['germanic', false], ['slavic', false], [null, false]]);
const cast = (roles, levers = [], stakes = []) => ({
  nature: 'natural', rank: 1, roles, absent: [], stakes, levers,
  ifNothingIsDone: { residualEffects: [] }, playersSeeFirst: [], links: [],
});
/** @param {string | null} culture */
const town = (culture) => ({
  tier: 'town', ...(culture ? { config: { culture } } : {}),
  npcs: [{ id: 'n1', name: 'Mara Vell', role: 'Miller', memberships: [{ power: 'Millers’ Guild', rank: 1 }] }],
});

describe('unit 2, src/domain/crisis: a house a crisis hook names, through the door', () => {
  test('houseInProse, handed a town of culture %s, reads the door (%s)', () => everyRow(CASES, (culture, door) => {
    expect(houseInProse('Town granary', town(culture))).toBe(door ? 'ZZ Town granary' : 'town granary');
  }));

  test('the lever hook\'s house, in a town of culture %s, reads the door (%s)', () => everyRow(CASES, (culture, door) => {
    const entry = { type: 'famine', cast: cast([], [{ institution: 'Town granary', holderId: 'n1', holderName: 'Mara Vell' }],
      [{ factionId: 'Town Council', stake: 'loses', reason: STAKE_REASONS.loses }]) };
    const [hook] = crisisHooksOf(town(culture), entry);
    expect(hook.text).toContain(door ? 'turns on the ZZ Town granary, run by Mara Vell' : 'turns on the town granary, run by Mara Vell');
  }));

  test('the cast hook\'s house, in a town of culture %s, reads the door (%s)', () => everyRow(CASES, (culture, door) => {
    const entry = { type: 'under_siege', cast: cast([{ role: 'defender', kind: 'institution', id: 'Watch house', name: 'Watch house', reason: CAST_REASONS.defenderInstitution, temporary: false }]) };
    const [hook] = crisisHooksOf(town(culture), entry);
    expect(hook.text).toContain(door ? 'the ZZ Watch house' : 'the watch house');
    expect(hook.text.includes('ZZ ')).toBe(door);
  }));
});
