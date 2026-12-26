/**
 * lordOfASmallPlace.test.js: THE LORD OF A HAMLET IS NO GREAT LORD (round 1, people 6). The word for "the lord" in a thorp, a hamlet or a
 * village is the small word of the same people's own ladder of seats (`cultureSeatTitles.js`, '*.crown'), and only where the word it
 * takes the place of is that ladder's word for a town.
 */
import { describe, expect, test } from 'vitest';
import { FACE_HONORIFICS_BY_CULTURE, LORD_OF_A_SMALL_PLACE, honorificOfTitle } from '../../src/data/faceHonorifics.js';
import { CULTURE_SEAT_TITLES } from '../../src/data/cultureSeatTitles.js';

/** The people of a culture whose words its table of faces speaks. */
const LADDER = { arabic: 'arabic', mesoamerican: 'nahua', south_asian: 'south_asian', east_asian: 'japanese' };

describe('the lord of a small place', () => {
  test('each word is the small word of the ladder, and the one it stands for is the word of a town', () => {
    expect(Object.keys(LORD_OF_A_SMALL_PLACE).sort()).toEqual(Object.keys(LADDER).sort());
    for (const [culture, people] of Object.entries(LADDER)) {
      const crown = CULTURE_SEAT_TITLES[people]['*.crown'];
      expect(LORD_OF_A_SMALL_PLACE[culture]).toEqual(crown.small);
      const man = (/** @type {any} */ cell) => (typeof cell === 'string' ? cell : cell.male);
      expect(man(FACE_HONORIFICS_BY_CULTURE[culture]['the lord'][0])).toBe(man(crown.town));
    }
  });
  test('a village reads it, a town does not, and a culture without a row reads as before', () => {
    expect(honorificOfTitle('the lord', 'male', 'x', { culture: 'east_asian', tier: 'village' })).toBe('Ryōshu');
    expect(honorificOfTitle('the lord', 'male', 'x', { culture: 'east_asian', tier: 'town' })).toBe('Daimyō');
    for (const tier of ['thorp', 'village', 'city']) expect(honorificOfTitle('the lord', 'male', 'x', { culture: 'norse', tier })).toBe('Jarl'); // the owner's own word, at every size
    expect(honorificOfTitle('the lord', 'female', 'x', { culture: 'arabic', tier: 'hamlet' })).toBe('Sheikha');
    expect(honorificOfTitle('the lord', 'male', 'x', { culture: 'slavic', tier: 'thorp' })).toBe('Boyar');
    expect(honorificOfTitle('the headman', 'male', 'x', { culture: 'norse', tier: 'hamlet' })).toBe('Jarl'); // the owner's own word for a Norse headman
  });
});
