// @vitest-environment jsdom
/**
 * SHARE MODEL (migration 222): the share details' write of the two descriptions. The Summary is plain text, at most
 * 160 characters, written only when given; a Description the editor allows (4,000 visible characters, its markup not
 * counted) is written whole. jsdom, so the sanitizer keeps its markup as in a browser.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => {
  const builder = { update: vi.fn().mockReturnThis(), eq: vi.fn().mockResolvedValue({ error: null }) };
  return {
    supabase: { from: vi.fn(() => builder), rpc: vi.fn(() => Promise.resolve({ data: [], error: null })) },
    isConfigured: true,
  };
});

import { updateGalleryMetadata } from '../../src/lib/gallery.js';

afterEach(() => vi.clearAllMocks());

describe('galleryMetadataPatch: the Summary and the Description', () => {
  it('MERGE-PATCH: an omitted summary never touches the column; a given one is trimmed plain text, at most 160', async () => {
    expect('gallery_summary' in await updateGalleryMetadata('id-1', { title: 't' })).toBe(false);
    expect((await updateGalleryMetadata('id-1', { summary: '  A salt town.  ' })).gallery_summary).toBe('A salt town.');
    expect(Array.from((await updateGalleryMetadata('id-1', { summary: 'é'.repeat(300) })).gallery_summary)).toHaveLength(160);
    expect((await updateGalleryMetadata('id-1', { summary: '' })).gallery_summary).toBeNull();
  });

  it('a Description of 4,000 visible characters with its markup is written whole, never cut at 4,000', async () => {
    const html = `<p>${'<strong>ab</strong>'.repeat(2000)}</p>`;
    const patch = await updateGalleryMetadata('id-1', { description: html });
    expect(patch.gallery_description).toContain('<strong>');
    expect(patch.gallery_description.replace(/<[^>]+>/g, '')).toHaveLength(4000);
  });
});
