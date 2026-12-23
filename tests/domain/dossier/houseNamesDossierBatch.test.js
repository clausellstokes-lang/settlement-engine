/**
 * houseNamesDossierBatch.test.js - NAMES BUILD 5, unit 2 (CN-4), batch `src/domain/dossier`: THE DOSSIER'S SEARCH FINDS A
 * HOUSE BY THE NAME AS PRINTED. A search MATCHES the printed name (the chair's N-8 point 4 (b)), so where the search lists a
 * house's name it holds the door's name beside the stored one: a service row's host house, and a worked chain's processing
 * houses (`dossierSearch.js :: enumerateDossierObjects`), each read through the door on the record the search is handed and
 * nothing else (N-16 point 4 (a)). A service's OWN name is no house's name, and stays as it is (`entityLinks.js` is NAMED in
 * the scan with why).
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. A town of the six and a record that names no culture hold no "zz" at all.
 *
 * REDS WHEN: in a town of the five or a blend the search holds a service's host house, or a chain's processing house, by
 * its stored or display name alone; or a town of the six, or a record that names no culture, holds a door cell there.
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

const { enumerateDossierObjects, matchScore, foldSearchText } = await import('../../../src/domain/dossier/dossierSearch.js');

const CASES = /** @type {const} */ ([['south_asian', true], ['steppe', true], ['mixed', true], ['germanic', false], ['celtic', false], [null, false]]);
const DOOR = /\bzz\b/i;

/** A town of one culture (or none): two houses, a service each, one worked chain. @param {string | null} culture */
const town = (culture) => ({
  name: 'Ashford', tier: 'town', ...(culture ? { config: { culture } } : {}),
  institutions: [{ name: 'Mill', category: 'Economy' }, { name: 'Craft guilds (5-15)', category: 'Economy' }],
  availableServices: {
    economy: [
      { name: 'Grain milling', institution: 'Mill', desc: 'Grinds the harvest.' },
      { name: 'Apprenticeships', institution: 'Craft guilds (5-15)', desc: 'Trains the young.' },
    ],
  },
  resourceAnalysis: { exploitation: { partiallyExploited: [{ rawResource: 'grain', finalProducts: ['flour'], processingInstitutions: ['Mill', 'Craft guilds'] }] } },
});

/** @param {any} t @param {string} type */
const objectsOf = (t, type) => enumerateDossierObjects(t).objects.filter((o) => o.type === type);

describe('unit 2, batch src/domain/dossier: the search finds a house by the name as printed', () => {
  test('a service row\'s host house is held by its name as printed (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    const rows = objectsOf(town(culture), 'service');
    expect(rows.length).toBe(2);
    for (const row of rows) expect(row.text.some((t) => DOOR.test(String(t)))).toBe(door);
    // a service's own name is no house's, and stays as it is
    for (const row of rows) expect(row.names.some((n) => DOOR.test(String(n)))).toBe(false);
    expect(rows.every((row) => matchScore(row, foldSearchText('zz mill')) > 0 || matchScore(row, foldSearchText('zz craft guilds')) > 0)).toBe(door);
  }));

  test('a worked chain\'s processing houses are held by their names as printed (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    const chains = objectsOf(town(culture), 'resource');
    expect(chains.length).toBe(1);
    expect(chains[0].text.filter((t) => DOOR.test(String(t))).length).toBe(door ? 2 : 0);
    expect(matchScore(chains[0], foldSearchText('zz mill')) > 0).toBe(door);
  }));

  test('the stored name is still found beside it (culture %s)', () => everyRow(CASES, (culture) => {
    const [chain] = objectsOf(town(culture), 'resource');
    expect(matchScore(chain, foldSearchText('mill')) > 0).toBe(true);
    const services = objectsOf(town(culture), 'service');
    expect(services.some((row) => matchScore(row, foldSearchText('craft guilds')) > 0)).toBe(true);
  }));
});
