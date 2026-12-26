/**
 * lib/printSheet.js: THE SHEET A SETTLEMENT'S PDF IS PRINTED ON, its size and its paper (2026-12-26).
 *
 * The choice is made on the panel "Export dossier" and kept on this device with the other display preferences
 * (`store/displayPrefsSlice.js :: printSize`, `printPaper`). Where no size was chosen it follows the region in the
 * browser's language: US Letter in the United States, Canada and Mexico, A4 everywhere else, and A4 where the language
 * names no region. The panel and the export both ask here, so what the panel shows chosen is what is printed.
 *
 * Pure but for `printSheetNow`'s default, the browser's own language. Reached late, never by the first page.
 */

/** @typedef {'A4' | 'LETTER'} SheetSize */
/** @typedef {'vellum' | 'plain'} SheetPaper */

/** The regions whose offices and shops keep US Letter. */
const LETTER_REGIONS = ['US', 'CA', 'MX'];

/**
 * The size a region prints on, read off a language as the browser gives it ("en-US", "fr-CA", "de").
 * @param {unknown} language @returns {SheetSize}
 */
export function sheetSizeOfLanguage(language) {
  try {
    return LETTER_REGIONS.includes(new Intl.Locale(String(language)).region ?? '') ? 'LETTER' : 'A4';
  } catch {
    return 'A4'; // no language, or one that is not a tag
  }
}

/**
 * The sheet in force on this device: what was chosen, else the region's size on vellum.
 * @param {{ printSize?: unknown, printPaper?: unknown } | null | undefined} prefs the store's `displayPrefs`
 * @param {unknown} [language] the browser's language
 * @returns {{ sheetSize: SheetSize, paper: SheetPaper }}
 */
export function printSheetNow(prefs, language = globalThis.navigator?.language) {
  const kept = prefs?.printSize;
  return {
    sheetSize: kept === 'A4' || kept === 'LETTER' ? kept : sheetSizeOfLanguage(language),
    paper: prefs?.printPaper === 'plain' ? 'plain' : 'vellum',
  };
}
