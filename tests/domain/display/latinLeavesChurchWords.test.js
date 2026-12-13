/**
 * latinLeavesChurchWords.test.js - SOUTH ASIAN BUILD 6, THE LATIN-INSPIRED LEAVES THE CHURCH'S WORDS (the chair's N-12 point
 * 4 (c), N-31 point 2 (e), N-38 point 8 (a); CULTURES MEASURE 4's M4-1, M4-2 and M4-4): the second of the four, one culture a
 * commit.
 *
 * A Latin-inspired town prints the leaf's plain words where a stored line carries the church's, as the five do; its abbot and
 * its abbess print "Head Monk" and "Head Nun" as honorific. M4-2's twins of its own, each a word of the culture's own on a
 * line of the declared set (N-34 point 5 (c), one mechanism: the set's needs and its twin do not change): the temple's tower
 * is its roof (a classical temple had no tower); the churchyard's two lines lie outside the settlement, by the road (the
 * classical dead lay outside the walls). The graveyard's own line is NAMED, NOT BUILT: its words presume a priest and need a
 * twin of their own, which no reader has worded (STATE). The Germanic-, the Celtic-, the Slavic- and the
 * Greek-inspired and a record that names no culture print as stored.
 *
 * REDS WHEN: the Latin-inspired key is held by the church's list; a Latin-inspired line, title, tag, chain need or honorific
 * keeps the church's word; a line of M4-2 prints the five's word in a Latin-inspired town, or the culture's own word anywhere
 * else; or any culture the list still holds, or a record with no culture, moves.
 */
import { describe, expect, test } from 'vitest';
import { churchWordsHeld, CHURCH_WORD_CULTURES } from '../../../src/domain/display/churchWordCultures.js';
import { churchLineShown, titleShownIn, churchTagsShown } from '../../../src/domain/display/churchLinesElsewhere.js';
import { chainServiceShown } from '../../../src/domain/display/chainNeedShown.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { honorificOfTitle } from '../../../src/data/faceHonorifics.js';
import { INSTITUTION_DESC_VARIANTS } from '../../../src/data/institutionDescVariants.js';

const town = (culture) => ({ config: { culture } });
/** A town whose record holds a house of worship (the declared set's `church` need admitted). */
const withTemple = (culture) => ({ config: { culture }, tier: 'village', institutions: [{ name: 'Parish church', category: 'Religious' }] });
const STILL_HELD = ['germanic', 'celtic', 'slavic', 'greek'];
const LINES = [
  ['Tithes are collected.', 'Offerings are received.'],
  ['Every parish served. Religious observance accessible to all.', 'Every quarter served. Religious observance accessible to all.'],
  ['Indulgences and dispensations', 'Absolutions and grants'],
  ['The tithe is split, and nobody agrees how.', 'The offerings are split, and nobody agrees how.'],
  ['Asha is godparent to Ravi\'s eldest child.', 'Asha stood witness at the naming of Ravi\'s eldest child.'],
];
const TOWER = 'The cathedral bell tower is the first thing visible from this direction.';
const [YARD0, YARD1] = INSTITUTION_DESC_VARIANTS['village|Religious|Graveyard'];
const desc = (line, record, audience = 'owner') => institutionDescShown({ desc: line }, record, { audience });

describe('THE LATIN-INSPIRED LEAVES THE CHURCH\'S WORDS (N-31 point 2 (e))', () => {
  test('the church\'s list holds the four that stay; the Latin-inspired is read as not held', () => {
    expect(CHURCH_WORD_CULTURES).toEqual(STILL_HELD);
    expect(churchWordsHeld(town('latin'))).toBe(false);
    for (const c of STILL_HELD) expect(churchWordsHeld(town(c)), c).toBe(true);
    expect(churchWordsHeld({})).toBe(true);
  });

  test('a Latin-inspired town prints the leaf\'s plain words, titles, tags, chain need and honorifics', () => {
    for (const [stored, shown] of LINES) expect(churchLineShown(stored, town('latin')), stored).toBe(shown);
    expect(titleShownIn('the senior abbess', town('latin'), 'female')).toBe('the head nun');
    expect(titleShownIn('the abbot', town('latin'), 'male')).toBe('the head monk');
    expect(churchTagsShown(['religious', 'church'], town('latin'))).toEqual(['religious']);
    expect(chainServiceShown('Cathedral repairs', town('latin'))).toBe('temple repairs');
    for (const t of ['the abbot', 'the senior abbot']) {
      expect(honorificOfTitle(t, 'male', 'seed', { culture: 'latin' }), t).toBe('Head Monk');
      expect(honorificOfTitle(t, 'female', 'seed', { culture: 'latin' }), t).toBe('Head Nun');
    }
  });

  test('M4-2, the twins of its own: the temple\'s roof, and the dead beside the road outside the settlement', () => {
    expect(churchLineShown(TOWER, withTemple('latin'))).toBe('The great temple\'s roof is the first thing visible from this direction.');
    expect(churchLineShown(TOWER, town('latin'))).toBe('A tower is the first thing visible from this direction.'); // the twin stands
    expect(desc(YARD0, withTemple('latin'))).toBe('Hallowed ground beyond the last houses, along the road.');
    expect(desc(YARD1, withTemple('latin'))).toBe('Consecrated earth outside the settlement, beside the road.');
    expect(desc(YARD0, withTemple('latin'), 'reader')).toBe('Hallowed ground at the village\'s edge.'); // the reader's page: the twin
    // the five keep the five's words: the culture's own word is the Latin-inspired's alone
    expect(churchLineShown(TOWER, withTemple('arabic'))).toBe('The great temple\'s tower is the first thing visible from this direction.');
    expect(desc(YARD0, withTemple('arabic'))).toBe('Hallowed ground about the temple.');
    expect(desc(YARD1, withTemple('arabic'))).toBe('Consecrated earth ringing the temple.');
  });

  test('every culture the list still holds, and a record with no culture, print as stored', () => {
    for (const record of [...STILL_HELD.map(town), ...STILL_HELD.map(withTemple), {}]) {
      for (const [stored] of LINES) expect(churchLineShown(stored, record)).toBe(stored);
      expect(churchLineShown(TOWER, record)).toBe(TOWER);
      expect(titleShownIn('the senior abbess', record, 'female')).toBe('the senior abbess');
      expect(churchTagsShown(['religious', 'church'], record)).toEqual(['religious', 'church']);
    }
    for (const c of STILL_HELD) {
      expect(honorificOfTitle('the abbot', 'male', 'seed', { culture: c }), c).toBe('Abbot');
      for (const line of [YARD0, YARD1]) expect(desc(line, withTemple(c)), c).toBe(line);
    }
  });
});
