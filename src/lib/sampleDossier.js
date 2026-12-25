/**
 * sampleDossier.js: THE PAGE OF A SAMPLE OF THE SITE NEVER FAILS (SAMPLE WORDS I, 2026-12-25). lib/gallery.js asks here at the address of a sample. The
 * server is asked first, as for every settlement; where it has no row at that address, cannot be read, does not answer in time, or the site runs without
 * one, the page is drawn from the sample's own record (lib/sampleRecord.js), along the road "Preview as reader" takes: the record as it is shared with
 * its secrets shown, through the Gallery's one projection, with the words and the picture it is listed with (data/samples/listing.js). The two are the same page, sentence for sentence
 * (tests/security/sampleBothRoads.pglite.test.jsx).
 */
import { galleryPayloadFor, writeShareVeil } from '../domain/display/galleryVeil.js';

/** The longest the server is waited for before a sample's page is drawn without it. */
export const SAMPLE_WAIT_MS = 4000;

/**
 * @param {import('./sampleAddress.js').SampleName} sample
 * @param {{ served: null | (() => Promise<any>), page: (row: any) => Promise<any> }} roads `served`: the server's own page of that address (null where the
 *   site has no server); `page`: a row made into a page, as every row is
 * @returns {Promise<any>} the page; `fromRecord`: it is the settlement alone, with nothing that only a row has
 */
export async function sampleDossier({ id, slug, name, tier }, { served, page }) {
  void import('./sampleWordsLoad.js').then(({ askForWords }) => askForWords(id)).catch(() => {}); // what is written for it comes while the server is asked
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let late;
  const row = !served ? null : await Promise.race([served(), new Promise((resolve) => { late = setTimeout(() => resolve(null), SAMPLE_WAIT_MS); })])
    .catch(() => null).finally(() => clearTimeout(late));
  if (row) return row;
  const [{ fetchSampleRecord }, { SAMPLE_LISTING }] = await Promise.all([import('./sampleRecord.js'), import('../data/samples/listing.js')]);
  const listed = SAMPLE_LISTING[slug]; // the words, the tags and the picture its row would have
  return {
    ...await page({
      id: null, public_slug: slug, name, tier, data: galleryPayloadFor(await fetchSampleRecord(slug), { shareDm: true }), gallery_share_dm: true, pressed: true,
      gallery_member_overrides: writeShareVeil({}, []),
      gallery_description: listed?.description, gallery_tags: listed?.tags, gallery_image_url: listed?.picture, gallery_image_alt: listed?.pictureAlt,
    }),
    fromRecord: true,
  };
}
