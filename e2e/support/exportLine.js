/**
 * e2e/support/exportLine.js: A SPEC'S OWN WAY TO THE BOOKMARK'S "Export dossier" BEFORE LAUNCH. No bookmark draws the line until the
 * build opens purchases, for the staff either (the owner's order of 2026-12-25; src/config/bookmarkLines.js exportLineShown), and the
 * journeys behind it must stay proved until then. So a spec that names it answers ITS OWN BROWSER's request for that one module on
 * the dev server with the rule struck, as openDoors.js does for the closed pages: nothing under src/ changes and no build carries it.
 * Everything else stands: who may export, the staff's own right and the launch teaser. It fails loudly where the rule is not found.
 */
const MODULE = /\/src\/config\/bookmarkLines\.js(?:\?[^#]*)?$/;
const RULE = 'export const exportLineShown = () => purchasesOpen();';

/** @param {string} source the module as the dev server served it @returns {string} the same with the line shown */
export function withExportLine(source) {
  if (source.split(RULE).length !== 2) throw new Error('exportLine: the rule is not in the module in the form this helper reads');
  return source.replace(RULE, 'export const exportLineShown = () => true;');
}

/** The line stands in this page's bookmarks as it will at launch. @param {import('@playwright/test').Page} page */
export async function showExportLine(page) {
  await page.route(MODULE, async (route) => {
    const response = await route.fetch();
    const headers = { ...response.headers() };
    delete headers['content-length'];
    await route.fulfill({ status: response.status(), headers, body: withExportLine(await response.text()) });
  });
}
