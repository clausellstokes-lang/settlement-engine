/**
 * houseNamesDisplayBatchB.test.js - NAMES BUILD 4, unit 2 (CN-4), batch `src/domain/display` (b): THE MAGIC TAB'S SUPPLIER
 * ("Reliance on magic: ... supplied by <house>", `MagicTab.jsx`, the scan's row beyond the seam; N-31 point 3 (c), N-33 point
 * 3 (b)) NAMES ITS HOUSE THROUGH THE DOOR where its name is composed (`dossierViewModel.js :: proseHouseName`), handed the
 * record the tab is handed and nothing else (the chair's N-8 point 4 (a) and (b); N-16 point 4 (a)).
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. The reliance (relied upon), the supplying houses and a house's crisis mark are planted
 * too, by module mocks reading fields of the made record, so the supplier's two arms (houses named; every house stopped)
 * are read alone.
 *
 * REDS WHEN: in a town of the five or a blend the supplier is named by the seam's display name and not the door's; or a
 * town of the six, or a record that names no culture, prints a door cell there.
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
vi.mock('../../../src/domain/magicReliance.js', async (importOriginal) => {
  const real = /** @type {Record<string, unknown>} */ (await importOriginal());
  return { ...real, deriveMagicReliance: () => ({ reading: 'integral', word: 'Integral', practitioners: [], dependents: [] }) };
});
vi.mock('../../../src/domain/display/magicProvisionShown.js', async (importOriginal) => {
  const real = /** @type {Record<string, unknown>} */ (await importOriginal());
  return { ...real, relianceReadingShown: (/** @type {any} */ _s, /** @type {any} */ r) => r.reading, magicDependentsShown: () => [] };
});
vi.mock('../../../src/domain/facts/magicSource.js', async (importOriginal) => {
  const real = /** @type {Record<string, unknown>} */ (await importOriginal());
  return { ...real, magicSourceOf: (/** @type {any} */ s) => ({ houses: (s && s.plantedHouses) || [], people: [] }) };
});
vi.mock('../../../src/domain/display/crisisStoppedRow.js', async (importOriginal) => {
  const real = /** @type {Record<string, unknown>} */ (await importOriginal());
  return { ...real, rowMarkText: (/** @type {any} */ s) => (s && s.plantedStop ? 'Stopped by the siege.' : null) };
});

const { deriveMagicSupplyView } = await import('../../../src/domain/display/dossierViewModel.js');

const CASES = /** @type {const} */ ([['south_asian', true], ['steppe', true], ['mixed', true], ['germanic', false], ['celtic', false], [null, false]]);
const DOOR = /\bzz\b/i;
const WORLD = { magicExists: true, priorityMagic: 66, magicLevel: 'high' };

/** A town that relies on magic, one culture (or none). @param {string | null} culture @param {object} [extra] */
const town = (culture, extra = {}) => ({
  name: 'Ashford', tier: 'city', config: { ...WORLD, ...(culture ? { culture } : {}) }, npcs: [],
  institutions: [{ name: 'Craft guilds (5-15)' }, { name: 'Mages\' guild' }],
  plantedHouses: ['Craft guilds (5-15)', 'Mages\' guild'], ...extra,
});

describe('unit 2, batch src/domain/display (b): the Magic tab\'s supplier reads the door', () => {
  test('the houses that supply the magic (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    const { supply } = deriveMagicSupplyView(/** @type {any} */ (town(culture)));
    expect(supply, 'the supplier is named').toBeTruthy();
    // anchored: the line above proves the supplier is named, so the collection is the live print
    expect(String(supply)).not.toMatch(/\(/);
    expect(String(supply).split(/, | and /).filter((n) => DOOR.test(n)).length).toBe(door ? 2 : 0);
  }));

  test('every supplying house stopped: named with its stop (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    const { supply } = deriveMagicSupplyView(/** @type {any} */ (town(culture, { plantedStop: true })));
    expect(String(supply)).toMatch(/ · Stopped by the siege\.$/);
    expect(DOOR.test(String(supply))).toBe(door);
  }));
});
