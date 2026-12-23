/**
 * houseNamesDailyLifeBatch.test.js - NAMES BUILD 5, unit 2 (CN-4), the daily life batch (the chair's N-35 point 3 (b): the
 * daily life site, handed the record, in a batch of its own): A HOUSE A DAILY LIFE LINE NAMES READS THE DOOR. Each
 * `{house}` of a picked line (`dailyLife.js :: sayDeclared`, the Daily Life tab and the print's daily life page) is said
 * through the sentence noun handed the record the slot is derived for, and nothing else (N-8 point 4 (a); N-16 point 4 (a)).
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. THE LINES ARE PLANTED too: every pool the door of the lines hands a slot
 * (`facts/drawDeclared.js :: filterDeclared`, surface `dailyLife`) is one line naming the town's inn, so every slot that
 * says a line says that house. A town of the six and a record that names no culture print no "zz" at all.
 *
 * REDS WHEN: in a town of the five or a blend a slot names the house by the seam's noun and not the door's; or a town of
 * the six, or a record that names no culture, prints a door cell there.
 */
import { describe, expect, test, vi } from 'vitest';
import { everyRow } from '../helpers/everyRow.js';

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
const PLANTED_LINE = Object.freeze({ id: 'planted-inn', text: 'Folk end the day at {inn}.' });
vi.mock('../../src/domain/facts/drawDeclared.js', async (importOriginal) => {
  const real = /** @type {Record<string, unknown>} */ (await importOriginal());
  const filterDeclared = /** @type {(list: unknown, options: any) => unknown[]} */ (real.filterDeclared);
  // the daily life slots alone (their pools are drawn with `surface: 'dailyLife'`); every other draw is the real door's
  return { ...real, filterDeclared: (/** @type {unknown} */ list, /** @type {any} */ options) => (options?.surface === 'dailyLife' ? [PLANTED_LINE] : filterDeclared(list, options)) };
});

const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
const { deriveDailyLife } = await import('../../src/domain/dailyLife.js');

const BORN = generateSettlementPipeline({ settType: 'town', terrain: 'plains', tradeRouteAccess: 'road' }, null, { seed: 'names-daily-life', customContent: {} });
const CASES = /** @type {const} */ ([['south_asian', true], ['steppe', true], ['mixed', true], ['germanic', false], ['celtic', false], [null, false]]);
const DOOR = /\bzz\b/i;

/** The born town as a town of one culture (or none). @param {string | null} culture */
const town = (culture) => {
  const config = { ...(BORN.config || {}) };
  if (culture) config.culture = culture; else delete config.culture;
  return { ...BORN, config, ...(culture ? {} : { culture: undefined }) };
};

/** Every slot's text that says the planted line. @param {any} s @returns {string[]} */
const saidLines = (s) => Object.values(deriveDailyLife(s, { audience: 'owner' }).slots).map((sl) => String(sl?.text || '')).filter((t) => /end the day/i.test(t));

describe('unit 2, the daily life batch: a house a daily life line names reads the door', () => {
  test('the probe can see: the born town holds an inn the lines can name, and several slots say the planted line', () => {
    expect(BORN.institutions.some((i) => /\btavern|\binns?\b|\bale ?house/i.test(String(i.name)))).toBe(true);
    expect(saidLines(town('germanic')).length).toBeGreaterThan(3);
  });

  test('every slot that says a line names its house through the door (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    const said = saidLines(town(culture));
    expect(said.length).toBeGreaterThan(3);
    expect(said.filter((t) => DOOR.test(t)).length).toBe(door ? said.length : 0);
  }));
});
