/**
 * townFitDoor.test.js - CURES AFTER 20, row 8 (the chair's ruling of 2026-12-20): A HOUSE'S NAME THE TOWN EDITOR'S SENTENCES PRINT
 * READS THE DOOR (`src/copy/townFit.js`: the reasons, the "Takes in" line). The door's table is PLANTED (a module mock, never the
 * shipped table): every stored name holds a cell "ZZ <stored name>" in the five and the blend. A town of the five prints the cell in
 * every sentence that names a house; a town of the six, and a context that hands no record, print the seam's name as before.
 *
 * REDS WHEN: a sentence names a house by the seam's noun in a town of the five; or a town of the six or a context with no record
 * prints a door cell.
 */
import { describe, expect, test, vi } from 'vitest';

const FIVE = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
vi.mock('../../src/data/houseNamesByCulture.js', () => {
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

const { reasonSentence, takesInSentence } = await import('../../src/copy/townFit.js');

const CTX = { townName: 'Brindle', townSize: 'town', population: 3200, institution: 'Tavern' };
const REASONS = [
  { code: 'size-below', smallest: 'city' },
  { code: 'needs-institution', anyOf: ['Tavern', 'Market'] },
  { code: 'excluded-by', institutions: ['Tavern'] },
  { code: 'group-seat-held', holder: 'Tavern' },
  { code: 'absorbed-by', larger: ['Tavern'] },
];
const lines = (/** @type {any} */ record) => [
  ...REASONS.map((r) => reasonSentence(r, { ...CTX, record })),
  takesInSentence(['Tavern', 'Market'], record),
].filter(Boolean);

describe('the town editor\'s sentences read the door', () => {
  test('a town of the five prints the door\'s cell in every sentence that names a house', () => {
    for (const culture of FIVE) {
      const said = lines({ config: { culture } });
      expect(said).toHaveLength(REASONS.length + 1);
      for (const l of said) expect(l, culture).toMatch(/\bZZ Tavern\b/);
      expect(said.some((l) => /\bTavern\b/.test(l.replace(/ZZ Tavern/g, ''))), `${culture}: no seam noun beside a cell`).toBe(false);
    }
  });
  test('a town of the six, and a context that hands no record, print the seam\'s name: no cell at all', () => {
    for (const record of [{ config: { culture: 'norse' } }, {}, null, undefined]) {
      expect(lines(record).some((l) => /ZZ/.test(l)), JSON.stringify(record)).toBe(false);
    }
    expect(lines(undefined).some((l) => /Tavern/.test(l))).toBe(true);
  });
});
