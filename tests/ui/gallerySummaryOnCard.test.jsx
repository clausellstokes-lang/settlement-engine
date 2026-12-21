/** @vitest-environment jsdom */
/**
 * gallerySummaryOnCard.test.jsx: THE SUMMARY STANDS ON ITS CARD (MEND 1, unit (B); the twenty-fifth chair's order of 2026-12-21).
 * The Sharing page says the Summary is "Shown whole on its Gallery card.": every read that fills the Gallery's cards asks for
 * the summaries of the listings it was given, in one call, and the card prints it whole, as plain text, in the place of the
 * Description's first lines. With none, or when the call fails, the card stands as before.
 */
import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const H = vi.hoisted(() => ({ calls: [], summaries: null, rows: [] }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: vi.fn(), rpc: vi.fn(async (fn, args) => {
    H.calls.push([fn, args]);
    if (fn === 'get_gallery_summaries') { if (H.summaries instanceof Error) throw H.summaries; return H.summaries; }
    return { data: H.rows, error: null };
  }) },
}));

import { fetchPublicGallery, fetchMyGallery, fetchFeaturedGallery, fetchMoreByCreator, sanitizeTile } from '../../src/lib/gallery.js';
import { fetchFromMakerAfter } from '../../src/lib/galleryFromMaker.js';
import GalleryListCard from '../../src/components/gallery/GalleryListCard.jsx';
import { SHARE_SETTINGS } from '../../src/copy/shareSettings.js';

const row = (i) => ({ id: `id-${i}`, public_slug: `s-${i}`, name: `Zq ${i}`, tier: 'town', gallery_description: `<p>Described ${i}</p>`, published_at: '2026-09-01T00:00:00Z' });
const SUMMARY = `A ford <b>that never freezes</b>, ${'and a toll nobody pays, '.repeat(5)}yet.`;
const READS = {
  'the Gallery and the hubs': async () => (await fetchPublicGallery()).items,
  'my own': async () => (await fetchMyGallery()).items,
  featured: () => fetchFeaturedGallery(),
  'from the maker, the first page': async () => (await fetchMoreByCreator('s-0')).map(sanitizeTile),
  'from the maker, the pages after': () => fetchFromMakerAfter('s-0', { id: 'id-0' }),
};
const asked = () => H.calls.filter(([fn]) => fn === 'get_gallery_summaries');
const card = (item) => render(<GalleryListCard item={item} onOpen={() => {}} onVote={() => {}} voting={false} />).container;

afterEach(() => { cleanup(); H.calls.length = 0; });

describe('the Summary on the Gallery card', () => {
  test.each(Object.keys(READS))('%s: one call for the page, the Summary whole and plain on its card', async (name) => {
    H.rows = [row(1), row(2)];
    H.summaries = { data: [{ public_slug: 's-1', gallery_summary: SUMMARY }], error: null };
    const items = await READS[name]();
    expect(asked()).toEqual([['get_gallery_summaries', { p_slugs: ['s-1', 's-2'] }]]);
    expect(items.map((i) => i.summary)).toEqual([SUMMARY, '']);
    const box = card(items[0]);
    const line = box.querySelector('.gx-summary');
    expect(line.textContent, 'its marks are letters, not markup').toBe(SUMMARY);
    expect(line.children.length).toBe(0);
    expect(box.querySelector('.gx-desc'), 'in the place of the Description').toBeNull();
  });

  test.each([['no summary', { data: [], error: null }], ['a refused call', { data: null, error: { message: 'no' } }], ['a call that throws', new Error('down')]])(
    '%s: the Description\'s first lines, as before, and nothing said', async (_name, answer) => {
      H.rows = [row(1)];
      H.summaries = answer;
      const [item] = (await fetchPublicGallery()).items;
      const box = card(item);
      expect(box.querySelector('.gx-desc').textContent).toBe('Described 1');
      expect(box.querySelector('.gx-summary')).toBeNull();
    });

  test('a page of no listings asks nothing', async () => {
    H.rows = [];
    expect((await fetchPublicGallery()).items).toEqual([]);
    expect(H.calls.length).toBe(1);
  });

  test('"Shown whole": the Summary\'s line is not cut, and it takes the Description\'s own type', () => {
    expect(SHARE_SETTINGS.summaryNote).toBe('Shown whole on its Gallery card.');
    const css = readFileSync(join(process.cwd(), 'src/styles/galleryPage.css'), 'utf8');
    const rules = [...css.matchAll(/([^{}]*\.gx-summary[^{}]*)\{([^}]*)\}/g)];
    expect(rules.length).toBeGreaterThan(0);
    for (const [, , body] of rules) expect(body).not.toMatch(/line-clamp|overflow:|max-height/); // anchored: the rules are counted above
    const type = (body) => ['font-family', 'font-size', 'line-height', 'color'].map((k) => new RegExp(`(?:^|[;\\s])${k}:\\s*([^;]+)`).exec(body)?.[1]);
    expect(type(rules[0][2])).toEqual(type(/\.sg \.gx-desc \{([^}]*)\}/.exec(css)[1]));
  });
});
