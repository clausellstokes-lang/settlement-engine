/** @vitest-environment jsdom */
/**
 * fromTheMaker.test.jsx: "FROM THE MAKER"'S PAGES ON THE CLIENT (GALLERY VISITOR 1; migration 224; the chair's rulings of 09:25 and
 * 11:34 UTC on 2026-12-16). The first page is the paged read's (lib/gallery.js :: fetchMoreByCreator, the old read no longer
 * called); the next page is asked for by the last tile's keyset (likes x 20 + views, the day published, the id); "Show more" stands
 * at the list's end while a page may follow, and stays when a read fails.
 */
import React, { act } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const calls = [];
let answer = { data: [], error: null };
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: vi.fn(), rpc: vi.fn(async (fn, args) => { calls.push([fn, args]); return answer; }) },
}));

import { fromMakerCursor, FROM_MAKER_PAGE } from '../../src/lib/galleryFromMaker.js';
import FromTheMaker from '../../src/components/gallery/FromTheMaker.jsx';

afterEach(() => { cleanup(); calls.length = 0; answer = { data: [], error: null }; });

const tile = (i) => ({ id: `id-${i}`, slug: `s-${i}`, name: `Zq ${i}`, tier: 'town', netVotes: i % 3, viewCount: i, publishedAt: '2026-10-01T00:00:00Z' });
const row = (i) => ({ id: `id-${i}`, public_slug: `s-${i}`, name: `Zq ${i}`, tier: 'town', net_votes: 0, view_count: 0, published_at: '2026-09-01T00:00:00Z' });

describe('"From the maker": the paged read on the client', () => {
  test('the first page is the paged read\'s; the old read is not called', () => {
    const src = readFileSync(join(process.cwd(), 'src/lib/gallery.js'), 'utf8');
    expect(src).toContain("supabase.rpc('list_gallery_from_maker', {");
    expect(src).not.toContain("'list_gallery_more_by_creator'"); // anchored: the new read's call is asserted on the line above
  });

  test('the keyset after a tile: likes x 20 + views, the day published, the id', () => {
    expect(fromMakerCursor({ id: 'x', netVotes: 3, viewCount: 7, publishedAt: '2026-10-01T00:00:00Z' }))
      .toEqual({ after_score: 67, after_published: '2026-10-01T00:00:00Z', after_id: 'x' });
    expect(FROM_MAKER_PAGE).toBe(20);
  });

  test('a full first page shows "Show more"; pressing it asks for the page after the last tile and adds it', async () => {
    const first = Array.from({ length: 20 }, (_, i) => tile(i));
    answer = { data: [row(20), row(21)], error: null };
    let c;
    await act(async () => { c = render(<FromTheMaker slug="zq-src" first={first} onOpen={vi.fn()} />); });
    expect(c.container.querySelectorAll('li.gx-card').length).toBe(20);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Show more' })); });
    expect(calls.filter(([fn]) => fn === 'list_gallery_from_maker').at(-1)).toEqual(['list_gallery_from_maker', { source_slug: 'zq-src', ...fromMakerCursor(first[19]) }]);
    expect(c.container.querySelectorAll('li.gx-card').length).toBe(22);
    expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull(); // anchored: the two new cards are counted on the line above
  });

  test('a short first page shows no "Show more"; a failed read keeps it', async () => {
    let c;
    await act(async () => { c = render(<FromTheMaker slug="zq-src" first={[tile(1), tile(2)]} />); });
    expect(c.container.querySelectorAll('li.gx-card').length).toBe(2);
    expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull(); // anchored: the cards are counted on the line above
    cleanup();
    answer = { data: null, error: { message: 'down' } };
    await act(async () => { render(<FromTheMaker slug="zq-src" first={Array.from({ length: 20 }, (_, i) => tile(i))} />); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Show more' })); });
    expect(screen.getByRole('button', { name: 'Show more' })).toBeTruthy();
  });
});
