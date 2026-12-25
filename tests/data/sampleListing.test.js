/** @vitest-environment jsdom */
/**
 * tests/data/sampleListing.test.js: WHAT THE GALLERY SHOWS OF EACH EXAMPLE (SAMPLE WORDS I, 2026-12-25; data/samples/listing.js). Every example has a row,
 * and the Gallery keeps each word of it as it stands here: nothing is cut, dropped or changed on the way in or out.
 */
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: null }));
import { SAMPLE_LISTING } from '../../src/data/samples/listing.js';
import { SAMPLE_NAMES } from '../../src/data/samples/names.js';
import { fetchPublicDossier } from '../../src/lib/gallery.js';
import { sanitizeGalleryHtml } from '../../src/lib/sanitizeGalleryHtml.js';
import { buildGalleryMeta, sampleCardFacts } from '../../api/_galleryMeta.js';

const EACH = SAMPLE_NAMES.map(({ slug, name }) => /** @type {[string, string]} */ ([name, slug]));
const plain = (/** @type {string} */ html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

describe('the listing of an example', () => {
  it('there is one for each, and none for a settlement that is no example', () => {
    expect(Object.keys(SAMPLE_LISTING).sort()).toEqual(SAMPLE_NAMES.map(({ slug }) => slug).sort());
  });

  it.each(EACH)('%s: a summary of one line, a description, tags, and a picture of its own or none', (_, slug) => {
    const { summary, description, tags, picture, pictureAlt } = SAMPLE_LISTING[slug];
    expect(summary).toBe(plain(summary));
    expect(summary.length).toBeGreaterThan(20);
    expect(Array.from(summary).length, 'the Gallery cuts a summary at 160 signs').toBeLessThanOrEqual(160);
    expect(sanitizeGalleryHtml(description).trim(), 'the Gallery takes nothing out of it').toBe(description);
    expect(plain(description).length).toBeGreaterThan(20);
    expect(plain(description).length).toBeLessThanOrEqual(4000);
    expect(tags.length).toBeGreaterThan(0);
    expect(picture === '' || /^(https:\/\/|\/)/.test(picture)).toBe(true);
    expect(!!picture, 'a picture says what it shows').toBe(!!pictureAlt);
    for (const words of [summary, description, ...tags, pictureAlt]) expect(words, 'no long dash').not.toMatch(/[\u2013\u2014]/);
  });

  it.each(EACH)('%s: its page without the server\'s row wears it, tag for tag', async (_, slug) => {
    const page = await fetchPublicDossier(slug);
    const { description, tags, picture, pictureAlt } = SAMPLE_LISTING[slug];
    expect(page).toMatchObject({ fromRecord: true, description, tags: [...tags], imageUrl: picture, imageAlt: pictureAlt });
  });

  it.each(EACH)('%s: the card of a link to it says its summary', (name, slug) => {
    expect(buildGalleryMeta(slug, sampleCardFacts(slug))).toMatchObject({ cardTitle: expect.stringContaining(name), description: SAMPLE_LISTING[slug].summary });
  });
});
