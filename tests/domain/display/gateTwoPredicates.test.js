/**
 * gateTwoPredicates.test.js - SOUTH ASIAN BUILD 3, THE GATE'S TWO PREDICATES (the chair's N-19 point 6 (a) and (d)): ONE GATE,
 * TWO PREDICATES, the church's words and the druid's words, each phrase and title of the leaf tagged with the one it
 * belongs to; built as structure alone, so no printed line moves.
 *
 * REDS WHEN: a phrase of the leaf is untagged, or a druid's phrase carries the church's tag (or the reverse); the leaf stops
 * reading each phrase or title through its own predicate (shown with a PLANTED druid list by a module mock, never real);
 * or the two predicates disagree today on any culture key or a record with no culture (a printed line would move).
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { CHURCH_PHRASES_ELSEWHERE, DRUID_TITLES } from '../../../src/domain/display/churchLinesElsewhere.js';
import { churchWordsHeld, druidWordsHeld, CHURCH_WORD_CULTURES, DRUID_WORD_CULTURES } from '../../../src/domain/display/churchWordCultures.js';

const town = (culture) => ({ config: { culture } });
const EVERY = [...CHURCH_WORD_CULTURES, 'arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'mixed'];
const GATE = '../../../src/domain/display/churchWordCultures.js';
const LEAF = '../../../src/domain/display/churchLinesElsewhere.js';

afterEach(() => { vi.doUnmock(GATE); vi.resetModules(); });

describe('THE GATE\'S TWO PREDICATES (N-19 point 6)', () => {
  test('every phrase is tagged, and a phrase is the druid\'s exactly when its stored words are', () => {
    const wrong = CHURCH_PHRASES_ELSEWHERE.filter((e) => e.holds !== (/druid/i.test(e.re.source) ? 'druid' : 'church')).map((e) => e.re.source);
    expect(wrong).toEqual([]);
    expect(CHURCH_PHRASES_ELSEWHERE.filter((e) => e.holds === 'druid')).toHaveLength(6);
    expect(DRUID_TITLES).toEqual(['the archdruid']);
  });

  // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6) to what the tip holds: the druid's list narrowed to the Celtic-inspired
  // (signed, N-39 point 3 (c)); the church's list without the Norse-inspired (signed, N-41 point 6 (b)).
  test('the two predicates: the druid\'s list holds the Celtic-inspired alone, the church\'s list the cultures that keep its words; both hold a record with no culture', () => {
    expect(DRUID_WORD_CULTURES).toEqual(['celtic']);
    expect(CHURCH_WORD_CULTURES).toEqual(['germanic', 'celtic', 'slavic', 'greek']); // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6), the Latin-inspired leaving, of the class signed in advance (N-41 point 6 (c))
    for (const c of [...EVERY, 'norse', 'latin']) {
      expect(druidWordsHeld(town(c)), c).toBe(c === 'celtic');
      expect(churchWordsHeld(town(c)), c).toBe(CHURCH_WORD_CULTURES.includes(c));
    }
    expect(druidWordsHeld({})).toBe(true);
    expect(churchWordsHeld({})).toBe(true);
    expect(druidWordsHeld(town('mixed'))).toBe(false);
  });

  test('the leaf reads each phrase and title through its own predicate (a planted druid list, the Celtic-inspired alone)', async () => {
    vi.resetModules();
    const real = await vi.importActual(GATE);
    vi.doMock(GATE, () => ({
      ...real,
      druidWordsHeld: (record) => { const c = record?.config?.culture; return c == null || c === 'celtic'; },
    }));
    const { churchLineShown, titleShownIn } = await import(LEAF);
    const druidLine = 'The druids gather at the stones.';
    const churchLine = 'Every parish served.';
    // a culture of the six that the planted list leaves: the druid's words print their plain word, the church's stand
    expect(churchLineShown(druidLine, town('germanic'))).toBe('The grove keepers gather at the stones.');
    expect(churchLineShown(churchLine, town('germanic'))).toBe(churchLine);
    expect(titleShownIn('the archdruid', town('germanic'))).toBe('the grove keeper');
    expect(titleShownIn('the bishop', town('germanic'))).toBe('the bishop');
    // the culture the planted list holds: both stand
    expect(churchLineShown(druidLine, town('celtic'))).toBe(druidLine);
    expect(churchLineShown(churchLine, town('celtic'))).toBe(churchLine);
    expect(titleShownIn('the archdruid', town('celtic'))).toBe('the archdruid');
    // a culture of the five: both print their plain words, as today
    expect(churchLineShown(druidLine, town('south_asian'))).toBe('The grove keepers gather at the stones.');
    expect(churchLineShown(churchLine, town('south_asian'))).toBe('Every quarter served.');
  });
});
