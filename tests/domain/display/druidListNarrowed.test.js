/**
 * druidListNarrowed.test.js - SOUTH ASIAN BUILD 5, THE DRUID'S LIST NARROWED (the chair's N-19 point 6 (a), N-31 point 2 (d);
 * CULTURES MEASURE 4's M4-4, its last clause).
 *
 * The druid's words are held for the Celtic-inspired and for a record that names no culture. The Germanic-, the Latin-, the
 * Norse-, the Slavic- and the Greek-inspired print the leaf's grove words, as the five do; a blend holds neither. The
 * church's words do not move with them: the church's list stands. The archdruid's and the grove elder's honorifics follow
 * the druid's predicate (the culture overlay of `faceHonorifics.js`).
 *
 * REDS WHEN: the list holds a culture other than the Celtic-inspired; a culture the list leaves prints a druid's word in a
 * line, a title or an honorific; the Celtic-inspired or a record with no culture stops printing them; or the church's
 * words move in a culture of the six.
 */
import { describe, expect, test } from 'vitest';
import { churchWordsHeld, druidWordsHeld, CHURCH_WORD_CULTURES, DRUID_WORD_CULTURES } from '../../../src/domain/display/churchWordCultures.js';
import { churchLineShown, titleShownIn } from '../../../src/domain/display/churchLinesElsewhere.js';
import { honorificOfTitle } from '../../../src/data/faceHonorifics.js';

const town = (culture) => ({ config: { culture } });
const LEFT = ['germanic', 'latin', 'norse', 'slavic', 'greek'];
/** Of those, the cultures that left the church's list too (N-31 point 2 (e)). */
const CHURCH_LEFT = ['norse', 'latin']; // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6), the Latin-inspired leaving, of the class signed in advance (N-41 point 6 (c))
const FIVE = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
const DRUID_LINES = [
  ['Druidic consultation', 'Counsel on the land'],
  ['The druids gather at the stones.', 'The grove keepers gather at the stones.'],
  ['Druids keep the old ways.', 'Grove keepers keep the old ways.'],
  ['Druidic cultivation supplements the depleted ground', 'The grove keepers\' cultivation supplements the depleted ground'],
  ['food (druidic provision)', 'food (grove provision)'],
  ['They answer to the archdruid.', 'They answer to the grove keeper.'],
];

describe('THE DRUID\'S LIST NARROWED (N-19 point 6 (a), N-31 point 2 (d))', () => {
  // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6) to what the tip holds: the Norse-inspired left the church's list (signed,
  // N-41 point 6 (b)).
  test('the list holds the Celtic-inspired alone; the church\'s list holds the cultures that keep its words', () => {
    expect(DRUID_WORD_CULTURES).toEqual(['celtic']);
    expect(CHURCH_WORD_CULTURES).toEqual(['germanic', 'celtic', 'slavic', 'greek']); // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6), the Latin-inspired leaving, of the class signed in advance (N-41 point 6 (c))
    expect(druidWordsHeld(town('celtic'))).toBe(true);
    expect(druidWordsHeld({})).toBe(true);
    for (const c of [...LEFT, ...FIVE, 'mixed']) expect(druidWordsHeld(town(c)), c).toBe(false);
  });

  // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6) to what the tip prints: the Norse-inspired left the church's list (signed,
  // N-41 point 6 (b)) and prints the leaf's words for the church's too.
  test('the five cultures the list leaves print the leaf\'s grove words in a line and a title; those still on the church\'s list keep the church\'s', () => {
    for (const c of LEFT) {
      for (const [stored, shown] of DRUID_LINES) expect(churchLineShown(stored, town(c)), `${c}: ${stored}`).toBe(shown);
      expect(titleShownIn('the archdruid', town(c)), c).toBe('the grove keeper');
      const kept = !CHURCH_LEFT.includes(c);
      expect(churchWordsHeld(town(c)), c).toBe(kept);
      expect(churchLineShown('Tithes are collected.', town(c)), c).toBe(kept ? 'Tithes are collected.' : 'Offerings are received.');
      expect(titleShownIn('the abbot', town(c), 'male'), c).toBe(kept ? 'the abbot' : 'the head monk');
    }
  });

  test('the Celtic-inspired and a record with no culture print the druid\'s words as stored', () => {
    for (const record of [town('celtic'), {}]) {
      for (const [stored] of DRUID_LINES) expect(churchLineShown(stored, record)).toBe(stored);
      expect(titleShownIn('the archdruid', record)).toBe('the archdruid');
    }
  });

  test('the honorific follows the druid\'s predicate in every culture', () => {
    for (const c of [...CHURCH_WORD_CULTURES, ...FIVE]) {
      const held = druidWordsHeld(town(c));
      for (const g of ['male', 'female']) {
        expect(honorificOfTitle('the archdruid', g, 'seed', { culture: c }), c).toBe(held ? 'Archdruid' : 'Grove Keeper');
        for (const seed of ['a', 'b', 'c', 'd']) {
          const elder = honorificOfTitle('the grove elder', g, seed, { culture: c });
          if (held) expect(['Elder', 'Grove-Warden'], c).toContain(elder); else expect(elder, c).toBe('Elder');
        }
      }
    }
  });
});
