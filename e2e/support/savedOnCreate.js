/**
 * e2e/support/savedOnCreate.js: A SAVE ON CREATE, FOR THE CASES (SAVED ON CREATE, the owner's words of 2026-12-25). From the save on Create draws
 * the saved settlement's own page in the made draft's place, so a case that only needs a saved settlement waits for that page (`standsOnCreate`).
 * A case that measures the draft's own lines after a save ("Saved to Library", "Share") reads the one state in which they stay: the settlement is
 * saved and the Library's list could not be read again (`holdTheList`, called before the page is opened).
 */
/** The saved settlement's own page, standing on Create. @param {import('@playwright/test').Page} page */
export const standsOnCreate = (page) => page.locator('[data-saved-on-create]');

/** The list's read after a save answers that nothing was read. @param {import('@playwright/test').Page} page */
export const holdTheList = (page) => page.route(/\/src\/store\/freshSaveListRead\.js(\?|$)/, (route) => route.fulfill({
  contentType: 'text/javascript', body: 'export const readListAfterFreshSave = () => Promise.resolve(false);' }));
