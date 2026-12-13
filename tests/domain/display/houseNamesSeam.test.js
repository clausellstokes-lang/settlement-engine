/**
 * houseNamesSeam.test.js - SOUTH ASIAN BUILD 3, THE NAMES' SEAM (the chair's N-17 point 8 (b)): THE DOOR'S TABLE, THE LINES A
 * RENAMED HOUSE NEEDS AND A FACE'S ROLE WORD THAT FOLLOWS IT EACH LIVE IN A DATA FILE OF THEIR OWN, AND THE LEAF READS THEM.
 *
 * REDS WHEN: the door stops reading its table from `src/data/houseNamesByCulture.js`; the leaf's `churchLineShown` stops
 * reading `src/data/houseNameLinesByCulture.js` for the town's culture (the blend's `plain`), before its own church phrases,
 * in any culture with a key; or `titleShownIn` stops reading `src/data/houseRoleWordsByCulture.js` first, by the same keys.
 *
 * The rows here are PLANTED by a module mock and never real: the three files' rows are the names' seat's, and this test
 * pins only that the leaf reads them.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';

const town = (culture) => ({ config: { culture } });
const LEAF = '../../../src/domain/display/churchLinesElsewhere.js';
const TABLE = '../../../src/data/houseNamesByCulture.js';
const LINES = '../../../src/data/houseNameLinesByCulture.js';
const ROLES = '../../../src/data/houseRoleWordsByCulture.js';

/** The leaf, read fresh with the given data file planted. @param {string} path @param {Record<string, unknown>} planted */
async function leafWith(path, planted) {
  vi.resetModules();
  vi.doMock(path, () => planted);
  return import(LEAF);
}

afterEach(() => { vi.doUnmock(TABLE); vi.doUnmock(LINES); vi.doUnmock(ROLES); vi.resetModules(); });

describe('THE NAMES\' SEAM (N-17 point 8 (b))', () => {
  test('(a) the door\'s table lives in its own data file, and the door reads it from there', async () => {
    vi.resetModules();
    const leaf = await import(LEAF);
    const data = await import(TABLE);
    expect(leaf.HOUSE_NAMES_BY_CULTURE).toBe(data.HOUSE_NAMES_BY_CULTURE);
    const planted = await leafWith(TABLE, { HOUSE_NAMES_BY_CULTURE: Object.freeze({ 'Druid Circle': Object.freeze({ plain: 'Planted Plain', south_asian: 'Planted Name' }) }) });
    expect(planted.houseNameShownIn('Druid Circle', town('south_asian'))).toBe('Planted Name');
    expect(planted.houseNameShownIn('Druid Circle', town('mixed'))).toBe('Planted Plain');
    expect(planted.houseNameShownIn('Druid Circle', town('arabic'))).toBe('Druid Circle');
  });

  test('(b) the lines a renamed house needs: read for the town\'s culture, before the church\'s phrases, in any culture with a key', async () => {
    const one = (text) => Object.freeze([Object.freeze({ re: /\bthe druids of the Planted Hall\b/g, lines: Object.freeze([Object.freeze({ text })]) })]);
    const { churchLineShown } = await leafWith(LINES, { HOUSE_NAME_LINES_BY_CULTURE: Object.freeze({
      south_asian: one('the keepers of the South Hall'), germanic: one('the brothers of the North Hall'), plain: one('the keepers of the Plain Hall'),
    }) });
    const stored = 'Gifts reach the druids of the Planted Hall each spring.';
    expect(churchLineShown(stored, town('south_asian'))).toBe('Gifts reach the keepers of the South Hall each spring.');
    expect(churchLineShown(stored, town('germanic'))).toBe('Gifts reach the brothers of the North Hall each spring.');
    expect(churchLineShown(stored, town('mixed'))).toBe('Gifts reach the keepers of the Plain Hall each spring.');
    // a culture with no key: the church's own phrases alone, as today
    expect(churchLineShown(stored, town('arabic'))).toBe('Gifts reach the grove keepers of the Planted Hall each spring.');
    // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6) to the line the tip prints: the Latin-inspired left the druid's list
    // (signed, N-39 point 3 (c)), so the planted druid's word prints the grove word; the Celtic-inspired keeps it.
    expect(churchLineShown(stored, town('latin'))).toBe('Gifts reach the grove keepers of the Planted Hall each spring.');
    expect(churchLineShown(stored, town('celtic'))).toBe(stored);
    expect(churchLineShown(stored, {})).toBe(stored);
  });

  test('(c) a face\'s role word that follows a renamed house: read first, for the town\'s culture, in any culture with a key', async () => {
    const { titleShownIn } = await leafWith(ROLES, { HOUSE_ROLE_WORDS_BY_CULTURE: Object.freeze({
      south_asian: Object.freeze({ 'the planted master': 'the planted keeper', 'the abbot': Object.freeze({ male: 'the planted elder', female: 'the planted mother' }) }),
      germanic: Object.freeze({ 'the planted master': 'the planted warden' }),
      plain: Object.freeze({ 'the planted master': 'the planted head' }),
    }) });
    expect(titleShownIn('The planted master', town('south_asian'))).toBe('The planted keeper');
    expect(titleShownIn('the planted master', town('germanic'))).toBe('the planted warden');
    expect(titleShownIn('the planted master', town('mixed'))).toBe('the planted head');
    expect(titleShownIn('the abbot', town('south_asian'), 'female')).toBe('the planted mother');
    // a culture with no key, or a title with no cell: the church's titles, as today
    expect(titleShownIn('the planted master', town('arabic'))).toBe('the planted master');
    expect(titleShownIn('the abbot', town('arabic'), 'male')).toBe('the head monk');
    expect(titleShownIn('the abbess', town('germanic'))).toBe('the abbess');
    expect(titleShownIn('the planted master', {})).toBe('the planted master');
  });
});
