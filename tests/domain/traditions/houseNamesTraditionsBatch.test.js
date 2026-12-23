/**
 * houseNamesTraditionsBatch.test.js - NAMES BUILD 3, unit 2 (CN-4), batch `src/domain/traditions`: A HOUSE A TRADITION'S
 * DESCRIPTION NAMES (the house that keeps the rite, and the rite's owner when a house owns it) READS THE DOOR, handed the
 * record the description is composed for and nothing else (the chair's N-8 point 4 (a) and (b); N-16 point 4 (a)).
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. A town of the six and a record that names no culture print no "ZZ" at all.
 *
 * REDS WHEN: in a town of the five or a blend the description names the house by the seam's label and not the door's; or
 * a town of the six, or a record that names no culture, prints a door cell there.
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

const { describeTradition } = await import('../../../src/domain/traditions/traditionDescription.js');

const CASES = /** @type {const} */ ([['south_asian', true], ['steppe', true], ['mixed', true], ['germanic', false], ['celtic', false], [null, false]]);
const AUDIENCES = /** @type {const} */ (['owner', 'reader']);
const DOOR = /\bzz\b/i;

/** A rite as genesis writes it (the fields the leaf reads). @param {number} i @param {string} element @param {string} act @param {object} [extra] */
const rite = (i, element, act, extra = {}) => ({
  id: `tradition.ashford.${i}`, coreMotif: { element, act }, name: `The ${element} ${act}`, foundedYear: 30,
  ownerKey: null, ownerKind: null, ownerLabel: null, deityRef: null,
  mutationLog: [], lastHeldYear: null, lastOutcome: null, suppressedBy: null, adoptedFrom: null, ...extra,
});
/** A town with one house that keeps a market's rite. @param {string | null} culture @param {object} [extra] */
const town = (culture, extra = {}) => ({
  name: 'Ashford', tier: 'town', ...(culture ? { config: { culture } } : {}),
  institutions: [{ name: 'Multiple market squares', category: 'Economy' }],
  npcs: [], powerStructure: { factions: [] }, ...extra,
});

/** Every description of a dozen rites and two seeds, for one town and audience. @param {object} t @param {string} audience @param {string} element @param {string} act @param {object} [extra] */
const texts = (t, audience, element, act, extra = {}) => {
  const out = [];
  for (let i = 1; i <= 12; i += 1) for (const s of [{}, { _seed: `door-${i}` }]) {
    const d = describeTradition(rite(i, element, act, extra), { ...t, ...s }, { audience });
    if (d && typeof d.text === 'string') out.push(d.text);
  }
  return out;
};

describe('unit 2, batch src/domain/traditions: a house a tradition names reads the door', () => {
  test('the house that keeps the rite (culture %s, door %s, %s)', () => everyRow(CASES.flatMap(([c, door]) => AUDIENCES.map((a) => [c, door, a])), (culture, door, audience) => {
    const all = texts(town(culture), audience, 'market', 'fair');
    const named = all.filter((t) => /market squares/i.test(t));
    expect(named.length, 'the house is named').toBeGreaterThan(0);
    expect(named.filter((t) => DOOR.test(t)).length).toBe(door ? named.length : 0);
  }));

  test('a house that owns the rite (culture %s, door %s, %s)', () => everyRow(CASES.flatMap(([c, door]) => AUDIENCES.map((a) => [c, door, a])), (culture, door, audience) => {
    const owned = { ownerKey: 'k', ownerKind: 'institution', ownerLabel: 'Multiple market squares' };
    const all = texts(town(culture), audience, 'harvest', 'feast', owned);
    const named = all.filter((t) => /market squares/i.test(t));
    expect(named.length, 'the owner is named').toBeGreaterThan(0);
    expect(named.filter((t) => DOOR.test(t)).length).toBe(door ? named.length : 0);
  }));
});
