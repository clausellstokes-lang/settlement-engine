/**
 * houseNamesDisplayBatchA.test.js - NAMES BUILD 4, unit 2 (CN-4), batch `src/domain/display` (a): A HOUSE THE CHAIN CARD
 * AND THE SENTENCE NOUN NAME READS THE DOOR, handed the record its page hands it and nothing else (the chair's N-8 point 4
 * (a) and (b); N-16 point 4 (a); N-33 point 3 (d)). The institution profile's heading is NOT moved: its move would change
 * an exact pin (`institutionProfile.test.js`), so it was taken back and waits FOR THE OWNER'S SIGNING (the lane's STATE).
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. A town of the six and a record that names no culture print no "ZZ" at all. The town's
 * failed venture is planted too (`ventureHouseOf` reads a field of the made record), so the card's abandoned arm is read.
 *
 * REDS WHEN: in a town of the five or a blend a site names the house by the seam's label or display name and not the
 * door's; or a town of the six, or a record that names no culture, prints a door cell there; or a site called without a
 * record prints anything but what it printed before.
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

const { chainHousesOf } = await import('../../../src/domain/display/chainHouses.js');
const { institutionSentenceNoun } = await import('../../../src/domain/display/institutionSentenceNoun.js');

const CASES = /** @type {const} */ ([['south_asian', true], ['steppe', true], ['mixed', true], ['germanic', false], ['celtic', false], [null, false]]);
const DOOR = /\bzz\b/i;

/** A town of one culture (or none), with a roster. @param {string | null} culture @param {object} [extra] */
const town = (culture, extra = {}) => ({
  name: 'Ashford', tier: 'town', ...(culture ? { config: { culture } } : {}),
  institutions: [{ name: 'Craft guilds (5-15)', category: 'Economy' }, { name: 'Mill', category: 'Economy' }], ...extra,
});

describe('unit 2, batch src/domain/display (a): the chain card and the sentence noun read the door', () => {
  test('the chain card names its houses (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    const t = town(culture);
    const names = chainHousesOf(['Craft guilds', 'Mill'], t.institutions.map((i) => i.name), { chain: {}, town: t }).map((h) => h.name);
    expect(names.length).toBe(2);
    expect(names.filter((n) => DOOR.test(n)).length).toBe(door ? 2 : 0);
  }));

  test('the chain card names the abandoned venture with its mark (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    const t = town(culture, { plantedVenture: { name: 'Mill', venture: 'abandoned', family: 'grain' } });
    const names = chainHousesOf(['Mill'], ['Mill'], { chain: {}, town: t }).map((h) => h.name);
    expect(names.length).toBe(1);
    expect(DOOR.test(names[0])).toBe(door);
  }));

  test('the sentence noun names the house (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    expect(DOOR.test(institutionSentenceNoun('Craft guilds (5-15)', town(culture)))).toBe(door);
  }));

  test('a site handed no record prints what it printed before', () => {
    expect(chainHousesOf(['Craft guilds'], ['Craft guilds (5-15)']).map((h) => h.name)).toEqual(['Craft guilds']);
    expect(institutionSentenceNoun('Craft guilds (5-15)')).toBe('craft guilds');
    expect(institutionSentenceNoun('Multiple water sources')).toBe('water sources');
  });
});
