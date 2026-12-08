// lib/backend.mjs: THE GALLERY'S FIXED BACKEND for the measure (SITE-PAGE GALLERY, part 0).
//
// The proof tool's own answer (e2e/support/pageProof.js :: stubGalleryBackend: six listings built on
// the saved village, every request to mock.supabase.co answered) with ONE layer on top, because that
// answer ignores the search: list_gallery_dossiers with a non-empty search_query that names none of
// the six is answered with no rows (the FILTERED-NOTHING state). Every other request falls through to
// the proof tool's answer unchanged. Playwright runs the last-registered route first.
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MOCK_HOST, makeSettlement, stubGalleryBackend } from '../../../../../../../../e2e/support/pageProof.js';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../../../..');
export const NAMES = ['Dunham', 'Cnocby', 'Mossgate', 'Black Crag', 'Harrowmere', 'Ashford'];
export { MOCK_HOST, makeSettlement };

/** @param {import('playwright').Page} page @param {object} st the saved village (makeSettlement) */
export async function answerGallery(page, st) {
  await stubGalleryBackend(page, st);
  await page.route(`https://${MOCK_HOST}/**/rpc/list_gallery_dossiers*`, async (r) => {
    let pd = {};
    try { pd = r.request().postDataJSON() || {}; } catch { pd = {}; }
    const q = String(pd.search_query || '').trim().toLowerCase();
    if (q && !NAMES.some((n) => n.toLowerCase().includes(q))) {
      await r.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
      return;
    }
    await r.fallback();
  });
}
