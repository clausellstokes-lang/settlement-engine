/**
 * houseNamesDisplayBatchC.test.js - NAMES BUILD 4, unit 2 (CN-4), batch `src/domain/display` (c): THE HEALER'S HOUSE THE
 * DEFENSE TAB'S MEDICAL READINESS ROW NAMES (`defenseDisplay.js :: healerLabel`; the Defense tab, the print's defence
 * chapter) READS THE DOOR, handed the record the row is composed for and nothing else (the chair's N-8 point 4 (a) and (b);
 * N-16 point 4 (a)).
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. The defence facts are planted too (a healer's house of the made record's own), so the
 * row's healer arm is read alone.
 *
 * REDS WHEN: in a town of the five or a blend the row names the healer's house by the seam's display name and not the
 * door's; or a town of the six, or a record that names no culture, prints a door cell there; or the catalogue's count band
 * reaches the row.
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
vi.mock('../../../src/domain/defense/defenseFacts.js', async (importOriginal) => {
  const real = /** @type {Record<string, any>} */ (await importOriginal());
  return { ...real, defenseFactsOf: (/** @type {any} */ r) => ({ ...real.defenseFactsOf(r), hasHospital: false, hasHealer: true, healerName: r.plantedHealer }) };
});

const { deriveSupportingCapabilities } = await import('../../../src/domain/display/defenseDisplay.js');

const CASES = /** @type {const} */ ([['south_asian', true], ['steppe', true], ['mixed', true], ['germanic', false], ['celtic', false], [null, false]]);
const DOOR = /\bzz\b/i;

/** A town of one culture (or none) whose healer is a house of its roster. @param {string | null} culture */
const town = (culture) => ({
  name: 'Ashford', tier: 'town', ...(culture ? { config: { culture } } : {}), npcs: [],
  institutions: [{ name: 'Major monasteries (5-10)' }], plantedHealer: 'Major monasteries (5-10)',
  defenseProfile: { scores: {}, institutions: {} }, economicState: { compound: { inst: {} } },
});

describe('unit 2, batch src/domain/display (c): the Medical Readiness row names the healer\'s house through the door', () => {
  test('the healer\'s house (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    const row = deriveSupportingCapabilities(/** @type {any} */ (town(culture))).find((c) => c.label === 'Medical Readiness');
    expect(row?.note).toMatch(/Wounds and fevers treated one at a time/);
    // anchored: the line above proves the same note holds the house's line, so the collection is the live print
    expect(row?.note).not.toMatch(/\(5-10\)/);
    expect(DOOR.test(String(row?.note))).toBe(door);
  }));
});
