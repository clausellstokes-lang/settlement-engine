/**
 * houseNamesDisplayBatchD.test.js - NAMES BUILD 4, unit 2 (CN-4), batch `src/domain/display` (d): A HOUSE THE RESOURCES
 * TAB'S GAP LINES AND THE ECONOMY DESK'S FULL ROW NAME (`validationOnPage.js`: `houseWords`, the missing houses of a
 * half-way line, `proseHouseName`) READS THE DOOR, handed the record the reader is handed and nothing else (the chair's
 * N-8 point 4 (a) and (b); N-16 point 4 (a)).
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. The failed venture and the export the full row names are planted too (module mocks
 * reading fields of the made record), so each arm is read alone.
 *
 * REDS WHEN: in a town of the five or a blend a line names the house by the seam's display name and not the door's; or a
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
vi.mock('../../../src/domain/facts/houseInputAtHand.js', async (importOriginal) => {
  const real = /** @type {Record<string, unknown>} */ (await importOriginal());
  return { ...real, ventureHouseOf: (/** @type {any} */ record) => (record && record.plantedVenture) || null };
});
vi.mock('../../../src/domain/display/tradeListDisplay.js', async (importOriginal) => {
  const real = /** @type {Record<string, unknown>} */ (await importOriginal());
  return {
    ...real,
    exportsAsPrinted: (/** @type {any} */ s) => (s && s.plantedExports) || [],
    tradeMarkOf: (/** @type {any} */ x) => ({ label: String(x) }),
    houseMakesGoodNamed: () => true,
  };
});

const { resourceGapLines, exploitationForDesk } = await import('../../../src/domain/display/validationOnPage.js');

const CASES = /** @type {const} */ ([['south_asian', true], ['steppe', true], ['mixed', true], ['germanic', false], ['celtic', false], [null, false]]);
const DOOR = /\bzz\b/i;

/** A town of one culture (or none). @param {string | null} culture @param {object} [extra] */
const town = (culture, extra = {}) => ({
  name: 'Ashford', tier: 'town', ...(culture ? { config: { culture } } : { config: {} }), npcs: [],
  institutions: [{ name: 'Mill' }], economicState: { primaryExports: [], activeChains: [] }, ...extra,
});

describe('unit 2, batch src/domain/display (d): the gap lines and the desk\'s full row read the door', () => {
  test('a house a half-way line names as missing (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    const t = town(culture, { resourceAnalysis: { gaps: [{ chain: 'clay', impact: 'partly worked', severity: 'medium', missing: ['Craft guilds (5-15)'] }] } });
    const lines = resourceGapLines(/** @type {any} */ (t)).map((l) => l.impact).filter((l) => /stops half-way/.test(l));
    expect(lines.length, 'the half-way line prints').toBe(1);
    expect(DOOR.test(lines[0])).toBe(door);
  }));

  test('the failed venture\'s house (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    const t = town(culture, { plantedVenture: { name: 'Mill', venture: 'abandoned', family: 'grain', id: 'mill' }, resourceAnalysis: { gaps: [] } });
    const lines = resourceGapLines(/** @type {any} */ (t)).map((l) => l.impact);
    expect(lines.length, 'the venture\'s line prints').toBe(1);
    expect(DOOR.test(lines[0])).toBe(door);
  }));

  test('the desk\'s full row names the house that finishes the good (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    const t = town(culture, {
      plantedExports: ['Flour'],
      resourceAnalysis: { exploitation: { fullyExploited: [{ rawResource: 'grain', processingInstitutions: ['Mill'], finalProducts: ['Flour'] }] } },
    });
    const rows = exploitationForDesk(/** @type {any} */ (t)).exploitation.fullyExploited;
    expect(rows.length, 'the full row is offered').toBe(1);
    expect(DOOR.test(String(rows[0].processingInstitutions[0]))).toBe(door);
  }));
});
