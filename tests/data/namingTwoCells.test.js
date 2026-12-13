/**
 * namingTwoCells.test.js - SOUTH ASIAN BUILD 3, THE CELLS OF N-17 POINT 9 AND N-18 POINT 6 (N-12 point 5 (h): a slur does not wait).
 *
 * REDS WHEN: the South-Asian-inspired smuggler's title (`NAMING_DATA.south_asian.titles.smuggler`) is anything but the plain
 * title "Smuggler" (the eighteenth chair's U4); or the Arabic-inspired surname at `NAMING_DATA.arabic.surnames` index 28 is
 * anything but "al-Warraq", a trade's name (the stationer), or the list's length moves (the cell is replaced IN PLACE, so
 * no other draw of that list moves); or the Celtic-inspired men's name at `NAMING_DATA.celtic.maleNames` index 51 is
 * anything but "Tuathal" (N-18 point 6), in place, or that list's length moves. Each old cell is named here by its file,
 * key and index alone.
 */
import { describe, expect, test } from 'vitest';
import { NAMING_DATA } from '../../src/data/namingData.js';

describe('THE CELLS (N-17 point 9; N-18 point 6)', () => {
  test('the South-Asian-inspired smuggler\'s title is the plain title', () => {
    expect(NAMING_DATA.south_asian.titles.smuggler).toBe('Smuggler');
  });
  test('the Arabic-inspired surname at index 28 is replaced in place by a trade\'s name', () => {
    expect(NAMING_DATA.arabic.surnames[28]).toBe('al-Warraq');
    expect(NAMING_DATA.arabic.surnames).toHaveLength(68);
    expect(NAMING_DATA.arabic.surnames[27]).toBe('al-Tusi');
    expect(NAMING_DATA.arabic.surnames[29]).toBe('al-Yamani');
  });
  test('the third cell (N-18 point 6): the Celtic-inspired men\'s name at index 51 is replaced in place by "Tuathal"', () => {
    expect(NAMING_DATA.celtic.maleNames[51]).toBe('Tuathal');
    expect(NAMING_DATA.celtic.maleNames).toHaveLength(94);
    expect(NAMING_DATA.celtic.maleNames[50]).toBe('Seosamh');
    expect(NAMING_DATA.celtic.maleNames[52]).toBe('Ultan');
  });
});
