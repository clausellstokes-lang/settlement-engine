/** @vitest-environment jsdom */
/**
 * EVERY SEARCH FIELD SAYS WHAT IT SEARCHES AND ONE EXAMPLE (the owner, AA-9 point 3; the chair's word of 06:05 UTC on 2026-12-20: ONE example, which
 * typed exactly as it stands finds at least one thing by that field's own rule).
 *  (L) the Library's three faces: "Search your 4 settlements, e.g. Ashford" (the count as printed, then the first row's name), the people-and-powers face,
 *      and with none saved "Search your Library" with no example;
 *  (G) the Gallery's settlements search: "Search the Gallery, e.g. village": a shared village carries the word as a tag by default, and the
 *      search's own rule (read from `list_gallery_dossiers`, never run) is a whole-phrase case-blind substring of the name, the description or a tag.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { GalleryFindFields, GALLERY_SEARCH_EXAMPLE } from '../../src/components/gallery/GalleryTopbar.jsx';
import { libraryFieldWords, applyLibraryFilters } from '../../src/components/library/LibraryToolbar.jsx';
import { suggestedTagsFor } from '../../src/lib/galleryListingFacts.js';

afterEach(() => cleanup());

// The search's own rule, as the SQL states it (`ilike '%phrase%'` on the name, the description or any one tag).
const matches = (row, phrase) => [row.name, row.description || '', ...row.tags].some((v) => String(v).toLowerCase().includes(phrase.toLowerCase()));

describe('(G) the Gallery\'s settlements search', () => {
  it('prints "Search the Gallery, e.g. village" as temporary text, with its label and spoken name kept', () => {
    const { container } = render(<GalleryFindFields search="" setSearch={() => {}} sort="newest" setSort={() => {}} />);
    const input = container.querySelector('#gallery-search');
    expect(GALLERY_SEARCH_EXAMPLE).toBe('Search the Gallery, e.g. village');
    expect(input.getAttribute('placeholder')).toBe('Search the Gallery, e.g. village');
    expect(input.getAttribute('aria-label')).toBe('Search settlements');
    expect(container.querySelector('.sg-field-label').textContent).toBe('Search');
  });
  it('the example, typed as it stands, finds a shared village by the search\'s own rule; a made-up word finds none (the plant)', () => {
    const example = GALLERY_SEARCH_EXAMPLE.split('e.g. ')[1];
    const village = { name: 'Ashford', tags: suggestedTagsFor({ tier: 'village', config: { magicLevel: 'low' } }) };
    expect(matches(village, example)).toBe(true);
    expect(matches(village, 'zzqxvkj')).toBe(false);
    const sql = readFileSync('supabase/migrations/147_gallery_tile_chain_aliveness_title_reactions.sql', 'utf8');
    expect(sql).toMatch(/tag ilike '%' \|\| search_query \|\| '%'/);
  });
});

describe('(L) the Library\'s search', () => {
  it('the count as it is printed, then the example; the people face keeps its own words; none saved says only what it searches', () => {
    expect(libraryFieldWords({ totalCount: 4, example: 'Ashford' })).toBe('Search your 4 settlements, e.g. Ashford');
    expect(libraryFieldWords({ totalCount: 1, example: 'Ashford' })).toBe('Search your 1 settlement, e.g. Ashford');
    expect(libraryFieldWords({ totalCount: 5, example: 'Ashford', withPeople: true })).toBe('Search your 5 settlements, NPCs and powers, e.g. Ashford');
    expect(libraryFieldWords({ totalCount: 0 })).toBe('Search your Library');
  });
  it('the example, typed as it stands, finds its row by the field\'s own rule; a made-up word finds none (the plant)', () => {
    const saves = [{ id: 1, name: 'Ashford', tier: 'village', settlement: {} }, { id: 2, name: 'Bram', tier: 'town', settlement: {} }];
    expect(applyLibraryFilters(saves, { query: 'Ashford' }).map((x) => x.id)).toEqual([1]);
    expect(applyLibraryFilters(saves, { query: 'zzqxvkj' })).toEqual([]);
  });
  it('the field\'s ink is the house\'s second ink at full strength (a rule of its own; the browser\'s grey is not it)', () => {
    expect(readFileSync('src/styles/libraryToolbar.css', 'utf8')).toMatch(/\.sf-library-search::placeholder\s*\{\s*color:\s*var\(--oc-ink-secondary\);\s*opacity:\s*1;/);
  });
});
