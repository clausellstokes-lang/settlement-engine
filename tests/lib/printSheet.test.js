/**
 * printSheet.test.js: the size of a printed settlement follows the region in the browser's language until a person
 * chooses one, and the choice is kept with the device's other display preferences.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { printSheetNow, sheetSizeOfLanguage } from '../../src/lib/printSheet.js';
import { DEFAULT_DISPLAY_PREFS } from '../../src/store/displayPrefsSlice.js';
import { useStore } from '../../src/store/index.js';
import { mergePersistedState } from '../../src/store/persistMerge.js';
import { OPERATIONS } from '../../src/store/operationRegistry.js';

const prefs = () => useStore.getState().displayPrefs;
afterEach(() => { useStore.getState().setPrintSize(null); useStore.getState().setPrintPaper('vellum'); });

describe('the size by region', () => {
  test.each(['en-US', 'en-CA', 'fr-CA', 'es-MX', 'en-Latn-US', 'es-us'])('%s prints on US Letter', (language) => {
    expect(sheetSizeOfLanguage(language)).toBe('LETTER');
  });
  test.each(['en-GB', 'de-AT', 'pt-BR', 'es-419', 'zh-Hans-CN', 'en', 'de', '', 'not a language', null, undefined])('%s prints on A4', (language) => {
    expect(sheetSizeOfLanguage(language)).toBe('A4');
  });
});

describe('the sheet in force', () => {
  test('nothing kept: the region\'s size, on vellum', () => {
    expect(printSheetNow(DEFAULT_DISPLAY_PREFS, 'en-US')).toEqual({ sheetSize: 'LETTER', paper: 'vellum' });
    expect(printSheetNow(DEFAULT_DISPLAY_PREFS, 'en-GB')).toEqual({ sheetSize: 'A4', paper: 'vellum' });
    expect(printSheetNow(undefined, 'en-GB')).toEqual({ sheetSize: 'A4', paper: 'vellum' });
  });
  test('a choice stands against the region; a strange stored value is no choice', () => {
    expect(printSheetNow({ printSize: 'A4', printPaper: 'plain' }, 'en-US')).toEqual({ sheetSize: 'A4', paper: 'plain' });
    expect(printSheetNow({ printSize: 'LETTER' }, 'en-GB')).toEqual({ sheetSize: 'LETTER', paper: 'vellum' });
    expect(printSheetNow({ printSize: 'A3', printPaper: 'silk' }, 'en-US')).toEqual({ sheetSize: 'LETTER', paper: 'vellum' });
  });
});

describe('kept on the device', () => {
  test('the two setters write their own words alone', () => {
    const { setPrintSize, setPrintPaper } = useStore.getState();
    setPrintSize('LETTER'); setPrintPaper('plain');
    expect(prefs()).toMatchObject({ printSize: 'LETTER', printPaper: 'plain' });
    for (const odd of ['letter', 7, null, undefined]) { setPrintSize(odd); expect(prefs().printSize).toBeNull(); }
    for (const odd of ['PLAIN', 7, null, undefined]) { setPrintPaper(odd); expect(prefs().printPaper).toBe('vellum'); }
  });
  test('a device that kept its preferences before this has no choice yet', () => {
    const merged = mergePersistedState({ displayPrefs: { realmMagicChoice: 'no' } }, useStore.getState());
    expect(merged.displayPrefs).toMatchObject({ realmMagicChoice: 'no', printSize: null, printPaper: 'vellum' });
  });
  test('both are registered as the slice\'s others are', () => {
    for (const op of ['setPrintSize', 'setPrintPaper']) {
      expect(OPERATIONS[op]).toMatchObject({ opType: op, slice: 'displayPrefsSlice', targetScope: 'global', klass: 'mechanical' });
    }
  });
});
