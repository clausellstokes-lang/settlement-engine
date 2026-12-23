/**
 * houseNamesSummaryBatch.test.js - NAMES BUILD 2, unit 2 (CN-4), batch `src/domain/summary`: THE SEAT OF GOVERNMENT THE
 * QUICK GUIDE NAMES AND THE DEFENCES TONIGHT'S SHEET NAMES READ THE DOOR, handed the record the guide and the sheet are
 * handed and nothing else (the chair's N-8 point 4 (a) and (b); N-16 point 4 (a)).
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. A town of the six and a record that names no culture print no "ZZ " at all.
 *
 * REDS WHEN: in a town of the five or a blend the seat or a defence prints the seam's name and not the door's; or a town
 * of the six, or a record that names no culture, prints a door cell there.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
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

const { ensureLaws, birth } = await import('../../../scripts/audit/soak-review/corpus.mjs');
const { governmentSeatName } = await import('../../../src/domain/summary/settlementQuickGuide.js');
const { composeTonightSheet } = await import('../../../src/domain/summary/tonightSheet.js');

const CASES = /** @type {const} */ ([['south_asian', true], ['arabic', true], ['mixed', true], ['germanic', false], ['norse', false], [null, false]]);
/** @param {Record<string, unknown>} town @param {string | null} culture */
const inCulture = (town, culture) => {
  const { config, culturalIdentity, ...rest } = /** @type {any} */ (town);
  const rest2 = { ...(config || {}) }; delete rest2.culture;
  return { ...rest, config: culture ? { ...rest2, culture } : rest2, ...(culture ? { culturalIdentity } : {}) };
};

/** @type {any} */ let BORN = null;
beforeAll(async () => { await ensureLaws(); BORN = birth(5).settlement; }, 300000);

describe('unit 2, src/domain/summary: a house\'s name through the door', () => {
  test('the quick guide\'s seat of government, in a town of culture %s, reads the door (%s)', () => everyRow(CASES, (culture, door) => {
    const town = { ...(culture ? { config: { culture } } : {}), institutions: [{ name: 'Town hall', category: 'Government' }] };
    expect(governmentSeatName(/** @type {never} */ (town))).toBe(door ? 'ZZ Town hall' : 'Town hall');
  }));

  test('tonight\'s sheet\'s defences, in a town of culture %s, read the door (%s)', () => everyRow(CASES, (culture, door) => {
    const sheet = composeTonightSheet(inCulture(BORN, culture));
    const line = sheet.facts.find((f) => f.id === 'defence')?.text || '';
    expect(line).not.toBe('No walls and no standing force.');
    const names = line.replace(/\.$/, '').split(', ');
    expect(names.length).toBeGreaterThan(0);
    expect(names.every((n) => n.startsWith('ZZ '))).toBe(door);
    expect(names.some((n) => n.startsWith('ZZ '))).toBe(door);
  }));
});
