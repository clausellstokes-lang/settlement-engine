/** @vitest-environment jsdom */
/**
 * makerCommunity.test.jsx: THE MAKER'S OWN COMMUNITY TAB IN THE LIBRARY (GALLERY VISITOR 1, unit (55); the twenty-first chair's
 * ruling of 08:35 UTC on 2026-12-16, its (e)).
 *
 * What is guaranteed:
 *   • the description's editor and its Save appear only on the maker's own LISTED settlement: never on another person's
 *     settlement, never to a signed-out reader, never on a settlement that is not listed, and never on the visitor's page;
 *   • a Save from Community sends what the share panel's own save sends: the one function (lib/gallery.js ::
 *     updateGalleryMetadata), the one sanitizer, the description alone, and no other column written.
 */
import React, { act } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Every write the page sends to the settlements table. */
const writes = [];
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (table) => {
    const b = { table, patch: null };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'maybeSingle', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.update = (patch) => { writes.push({ table, patch }); return b; };
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (t) => builder(t),
      rpc: () => Promise.resolve({ data: [], error: null }),
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});
vi.mock('../../src/lib/gallery.js', async (orig) => {
  const real = await orig();
  return { ...real, updateGalleryMetadata: vi.fn(real.updateGalleryMetadata), fetchGalleryComments: async () => [] };
});

import { makerCommunityPages, makerCommunityStands } from '../../src/components/gallery/MakerCommunity.jsx';
import * as gallery from '../../src/lib/gallery.js';
import { sanitizeGalleryHtml } from '../../src/lib/sanitizeGalleryHtml.js';

afterEach(() => { cleanup(); writes.length = 0; vi.clearAllMocks(); });

const ME = { user: { id: 'zq-maker' } };
const LISTED = Object.freeze({ id: 'zq-save', user_id: 'zq-maker', is_public: true, public_slug: 'zq-slug', gallery_description: '<p>Zq words</p>' });

describe('(55) the editor and its Save stand only on the maker\'s own listed settlement', () => {
  test('the maker\'s own listed settlement: Description (the editor and Save) and Comments', async () => {
    const pages = makerCommunityPages({ save: LISTED, saveId: 'zq-save', auth: ME });
    expect(pages.map((p) => [p.id, p.label])).toEqual([['community_description', 'Description'], ['community_comments', 'Comments']]);
    let c;
    await act(async () => { c = render(<div>{pages.map((p) => <section key={p.id}>{p.node}</section>)}</div>); });
    expect(c.container.querySelectorAll('[contenteditable="true"]').length).toBe(1);
    expect(screen.getByRole('button', { name: 'Save' })).toBeTruthy();
  });

  test('never on another person\'s settlement, never signed out, never on a settlement that is not listed', () => {
    const cases = [
      ['another person\'s', { save: { ...LISTED, user_id: 'zq-other' }, saveId: 'zq-save', auth: ME }],
      ['signed out', { save: LISTED, saveId: 'zq-save', auth: { user: null } }],
      ['no auth at all', { save: LISTED, saveId: 'zq-save', auth: null }],
      ['not listed', { save: { ...LISTED, is_public: false }, saveId: 'zq-save', auth: ME }],
      ['a private link alone', { save: { ...LISTED, is_public: false, public_slug: null, unlisted_slug: 'zq-link' }, saveId: 'zq-save', auth: ME }],
      ['no listing address', { save: { ...LISTED, public_slug: '' }, saveId: 'zq-save', auth: ME }],
      ['no save', { save: null, saveId: 'zq-save', auth: ME }],
      ['no save id', { save: LISTED, saveId: null, auth: ME }],
    ];
    for (const [why, p] of cases) {
      expect(makerCommunityStands(p), why).toBe(false);
      expect(makerCommunityPages(p), why).toBeNull();
    }
    expect(makerCommunityStands({ save: LISTED, saveId: 'zq-save', auth: ME }), 'anchored: the maker\'s own listed settlement stands').toBe(true);
  });

  test('the visitor\'s page mounts no editor of the description: GalleryDetail never imports MakerCommunity or the editor', () => {
    const src = readFileSync(join(process.cwd(), 'src/components/gallery/GalleryDetail.jsx'), 'utf8');
    expect(src).toContain("import ShareToGallery from '../ShareToGallery.jsx';"); // anchored: the page's imports are read
    expect(src).not.toMatch(/MakerCommunity|GalleryDescriptionEditor/); // anchored: the import list above is read
  });
});

describe('(55) a Save from Community sends what the share panel sends', () => {
  test('the one function, the one sanitizer, the description alone', async () => {
    const dirty = '<p>Zq <b>bold</b><script>alert(1)</script><img src=x onerror=alert(1)></p>';
    const pages = makerCommunityPages({ save: { ...LISTED, gallery_description: dirty }, saveId: 'zq-save', auth: ME });
    await act(async () => { render(<div>{pages[0].node}</div>); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Save' })); });
    expect(gallery.updateGalleryMetadata).toHaveBeenCalledTimes(1);
    const [id, bag] = gallery.updateGalleryMetadata.mock.calls[0];
    expect(id).toBe('zq-save');
    expect(Object.keys(bag)).toEqual(['description']);
    // the editor hands back what it was given (the value the share panel would hold)
    expect(typeof bag.description).toBe('string');
    expect(writes).toHaveLength(1);
    expect(writes[0].table).toBe('settlements');
    expect(Object.keys(writes[0].patch).sort()).toEqual(['gallery_description', 'gallery_updated_at']);
    const expected = sanitizeGalleryHtml(String(bag.description).slice(0, 8000)).trim().slice(0, 4000) || null;
    expect(writes[0].patch.gallery_description).toBe(expected);
    expect(writes[0].patch.gallery_description).not.toMatch(/<script|onerror/i); // anchored: the patch is asserted equal to the sanitizer's output above
    // the share panel's own save is the same function, called the same way
    const panel = readFileSync(join(process.cwd(), 'src/components/ShareToGallery.jsx'), 'utf8');
    expect(panel).toContain('await updateGalleryMetadata(saveId, metadata);');
    const mine = readFileSync(join(process.cwd(), 'src/components/gallery/MakerCommunity.jsx'), 'utf8');
    expect(mine).toContain("import { updateGalleryMetadata, fetchGalleryReactionState } from '../../lib/gallery.js';");
  });
});
