/**
 * norseLeavesChurchWords.test.js - SOUTH ASIAN BUILD 5, THE NORSE-INSPIRED LEAVES THE CHURCH'S WORDS (the chair's N-12 point 4
 * (c), N-31 point 2 (e); CULTURES MEASURE 3's M3-1): the first of the four, one culture a commit.
 *
 * A Norse-inspired town prints the leaf's plain words where a stored line carries the church's (the offerings, the temple,
 * the priests, the head monk and the head nun), as the five do; its abbot and its abbess print "Head Monk" and "Head Nun" as
 * honorific. The Germanic- and the Slavic-inspired, the Latin-, the Greek- and the Celtic-inspired (not yet left) and a
 * record that names no culture print as stored.
 *
 * REDS WHEN: the Norse-inspired key is held by the church's list; a Norse-inspired line, title, tag, chain need or honorific
 * keeps the church's word; or any culture the list still holds, or a record with no culture, moves.
 */
import { describe, expect, test } from 'vitest';
import { churchWordsHeld, CHURCH_WORD_CULTURES } from '../../../src/domain/display/churchWordCultures.js';
import { churchLineShown, titleShownIn, churchTagsShown } from '../../../src/domain/display/churchLinesElsewhere.js';
import { chainServiceShown } from '../../../src/domain/display/chainNeedShown.js';
import { honorificOfTitle } from '../../../src/data/faceHonorifics.js';

const town = (culture) => ({ config: { culture } });
const STILL_HELD = ['germanic', 'celtic', 'slavic', 'greek']; // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6), the Latin-inspired leaving, of the class signed in advance (N-41 point 6 (c)): the Latin-inspired left too
const LINES = [
  ['Tithes are collected.', 'Offerings are received.'],
  ['Every parish served. Religious observance accessible to all.', 'Every quarter served. Religious observance accessible to all.'],
  ['Indulgences and dispensations', 'Absolutions and grants'],
  ['The tithe is split, and nobody agrees how.', 'The offerings are split, and nobody agrees how.'],
  ['Asha is godparent to Ravi\'s eldest child.', 'Asha stood witness at the naming of Ravi\'s eldest child.'],
];

describe('THE NORSE-INSPIRED LEAVES THE CHURCH\'S WORDS (N-31 point 2 (e))', () => {
  test('the church\'s list holds the five that stay; the Norse-inspired is read as not held', () => {
    expect(CHURCH_WORD_CULTURES).toEqual(STILL_HELD);
    expect(churchWordsHeld(town('norse'))).toBe(false);
    for (const c of STILL_HELD) expect(churchWordsHeld(town(c)), c).toBe(true);
    expect(churchWordsHeld({})).toBe(true);
  });

  test('a Norse-inspired town prints the leaf\'s plain words, titles, tags, chain need and honorifics', () => {
    for (const [stored, shown] of LINES) expect(churchLineShown(stored, town('norse')), stored).toBe(shown);
    expect(titleShownIn('the senior abbess', town('norse'), 'female')).toBe('the head nun');
    expect(titleShownIn('the abbot', town('norse'), 'male')).toBe('the head monk');
    expect(churchTagsShown(['religious', 'church'], town('norse'))).toEqual(['religious']);
    expect(chainServiceShown('Cathedral repairs', town('norse'))).toBe('temple repairs');
    for (const t of ['the abbot', 'the senior abbot']) {
      expect(honorificOfTitle(t, 'male', 'seed', { culture: 'norse' }), t).toBe('Head Monk');
      expect(honorificOfTitle(t, 'female', 'seed', { culture: 'norse' }), t).toBe('Head Nun');
    }
  });

  test('every culture the list still holds, and a record with no culture, print as stored', () => {
    for (const record of [...STILL_HELD.map(town), {}]) {
      for (const [stored] of LINES) expect(churchLineShown(stored, record)).toBe(stored);
      expect(titleShownIn('the senior abbess', record, 'female')).toBe('the senior abbess');
      expect(churchTagsShown(['religious', 'church'], record)).toEqual(['religious', 'church']);
    }
    for (const c of STILL_HELD) expect(honorificOfTitle('the abbot', 'male', 'seed', { culture: c }), c).toBe('Abbot');
  });
});
