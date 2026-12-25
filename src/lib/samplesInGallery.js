/**
 * samplesInGallery.js: THE SITE'S EXAMPLES PUT IN THE GALLERY BY ONE PRESS OF THE STAFF (SAMPLE WORDS I, 2026-12-25; admin/AdminExamplesPanel.jsx). Each
 * example becomes a settlement of the account that presses, saved and shared by the site's own calls, one after the other, as a person would do it by hand:
 * its record saved (lib/saves.js), its listing and its switches written (updateGalleryMetadata, data/samples/listing.js), shared (publishSettlement), the
 * copy readers are served taken (updateSharedPage), and at last its address given (migration 270). Its secrets are shown, and it may be imported.
 *
 * A LATER PRESS LAYS THE NEW RECORD OVER THE SAME SETTLEMENT, so its votes and its comments stay: it is found by its address, or, where an earlier press
 * stopped before that, by the mark the row's settings carry. What the staff hid of it by hand stays hidden.
 *
 * A step that fails ends the press for that example with the step's name; the next press takes the same steps again, and none of them does harm twice.
 *
 * AN ADDRESS THAT SOMEBODY ELSE'S ROW HOLDS is no failure a press can cure: a settlement keeps its address when its sharing stops, and is then in no list.
 * The settlement this press has shared is taken out of the Gallery again (it stays in the Library), and the example counts as another account's.
 */
import { supabase, isConfigured } from './supabase.js';
import { saves } from './saves.js';
import { publishSettlement, unpublishSettlement, updateGalleryMetadata } from './gallery.js';
import { updateSharedPage } from './sharedPage.js';
import { listingFactsFor } from './galleryListingFacts.js';
import { fetchSampleRecord } from './sampleRecord.js';
import { SAMPLE_LISTING } from '../data/samples/listing.js';
import { SAMPLE_NAMES } from '../data/samples/names.js';

/** The mark in the settings of a row that this press made: the example's address. The record itself holds nothing of it. */
const MARK = '_siteExample';

/** The steps of a press, in their order. @typedef {'record' | 'save' | 'listing' | 'share' | 'copy' | 'address'} Step */

/** The addresses of examples that open a shared settlement now; null where the server does not say. @returns {Promise<Set<string> | null>} */
export async function examplesInGallery() {
  if (!isConfigured) return null;
  const { data, error } = await supabase.rpc('get_gallery_summaries', { p_slugs: SAMPLE_NAMES.map((s) => s.slug) });
  return error || !Array.isArray(data) ? null : new Set(data.map((row) => String(row?.public_slug)));
}

/** The caller's own row of an example, or null. @param {string} slug @param {string} owner @returns {Promise<string | null>} */
async function ownRowOf(slug, owner) {
  for (const column of ['public_slug', `config->>${MARK}`]) {
    const { data, error } = await supabase.from('settlements').select('id').eq('user_id', owner).eq(column, slug).order('created_at').limit(1);
    if (error) throw error;
    if (data?.[0]?.id) return String(data[0].id);
  }
  return null;
}

/**
 * Puts one example in the Gallery, or lays its record anew over the settlement an earlier press made.
 * @param {string} slug @param {string} owner the account that presses
 * @returns {Promise<{ ok: true, id: string } | { ok: false, step: Step, elsewhere?: true, id?: string, cause?: unknown }>} `elsewhere`: another account has put it there, or holds its address; `id`: the row this press has saved
 */
export async function putExampleInGallery(slug, owner) {
  /** @type {Step} */ let step = 'record';
  try {
    const record = await fetchSampleRecord(slug);
    const { summary, description, tags, picture, pictureAlt } = SAMPLE_LISTING[slug];
    step = 'save';
    const held = await ownRowOf(slug, owner);
    if (!held) {
      const there = await examplesInGallery();
      if (!there) throw new Error('the Gallery did not answer');
      if (there.has(slug)) return { ok: false, step, elsewhere: true };
    }
    const row = { name: record.name, tier: record.tier, settlement: record, config: { ...record._config, [MARK]: slug } };
    const id = held ? await saves.update(held, row, { expectedOwnerId: owner }) : await saves.save(row, { expectedOwnerId: owner });
    if (!id) throw new Error('no row was written');
    step = 'listing';
    await updateGalleryMetadata(id, { ...listingFactsFor({ settlement: record, saveId: id }), summary, description, tags: [...tags],
      imageUrl: picture, imageAlt: pictureAlt, shareNarrated: false, shareDm: true, importable: true });
    step = 'share';
    await publishSettlement(id);
    step = 'copy';
    await updateSharedPage(id);
    step = 'address';
    const { data, error } = await supabase.rpc('set_example_address', { target_id: id, address: slug });
    if (error?.code === '23505') { // "address taken" (migration 270)
      await unpublishSettlement(id);
      return { ok: false, step, elsewhere: true, id };
    }
    if (error || data !== slug) throw error || new Error('no address was given');
    return { ok: true, id };
  } catch (cause) {
    console.error('[examples]', slug, step, cause);
    return { ok: false, step, cause };
  }
}
