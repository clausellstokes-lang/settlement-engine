/** @vitest-environment jsdom */
/**
 * makerCommunity.test.jsx: THE MAKER'S OWN COMMUNITY TAB IN THE LIBRARY (GALLERY VISITOR 1, unit (55); the twenty-first chair's
 * ruling of 08:35 UTC on 2026-12-16, its (e)). RE-AIMED by EDIT PAGE 1, unit U2 (the owner's design, EDIT MODE 1's start file,
 * point (6)): the tab stands from the first save with "Sharing" and "Comments"; the Description is edited in Sharing.
 *
 * What is guaranteed:
 *   • the Sharing form appears only on the maker's own saved settlement: never on another person's settlement, never to a
 *     signed-out reader, never on a settlement not saved, and never on the visitor's page;
 *   • what Sharing keeps of the Description goes through the share panel's own function (lib/gallery.js ::
 *     updateGalleryMetadata), the one sanitizer, and no column beyond the Sharing fields.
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
import { InRail, pressOf } from '../security/editTabsInRail.jsx';
// RE-AIMED (EDIT TABS 6, unit (a); the chair's word of 11:44 UTC on 2026-12-19): the page's presses are the bookmark's lines
// now; the page is mounted inside the bookmark (InRail) and each press found by its words there first (pressOf); every
// assertion letter for letter but where a line below says otherwise.

afterEach(() => { cleanup(); writes.length = 0; vi.clearAllMocks(); });

const ME = { user: { id: 'zq-maker' } };
const LISTED = Object.freeze({ id: 'zq-save', user_id: 'zq-maker', is_public: true, public_slug: 'zq-slug', gallery_description: '<p>Zq words</p>' });

describe('(55, U2) the Sharing form stands only on the maker\'s own saved settlement', () => {
  test('the maker\'s own saved settlement: Sharing (one Description editor) and Comments', async () => {
    const pages = makerCommunityPages({ save: LISTED, saveId: 'zq-save', auth: ME });
    expect(pages.map((p) => [p.id, p.label])).toEqual([['community_sharing', 'Sharing'], ['community_comments', 'Comments']]);
    let c;
    await act(async () => { c = render(<InRail><div>{pages.map((p) => <section key={p.id}>{p.node}</section>)}</div></InRail>); });
    expect(c.container.querySelectorAll('[contenteditable="true"]').length).toBe(1);
    expect(pressOf('Update shared page')).toBeTruthy();
  });

  test('never on another person\'s settlement, never signed out, never on a settlement not saved', () => {
    const cases = [
      ['another person\'s', { save: { ...LISTED, user_id: 'zq-other' }, saveId: 'zq-save', auth: ME }],
      ['signed out', { save: LISTED, saveId: 'zq-save', auth: { user: null } }],
      ['no auth at all', { save: LISTED, saveId: 'zq-save', auth: null }],
      ['no save', { save: null, saveId: 'zq-save', auth: ME }],
      ['no save id', { save: LISTED, saveId: null, auth: ME }],
    ];
    for (const [why, p] of cases) {
      expect(makerCommunityStands(p), why).toBe(false);
      expect(makerCommunityPages(p), why).toBeNull();
    }
    expect(makerCommunityStands({ save: LISTED, saveId: 'zq-save', auth: ME }), 'anchored: the maker\'s own listed settlement stands').toBe(true);
    // RE-AIMED (U2): a settlement not listed, or shared by a private link alone, now stands (Sharing from the first save)
    expect(makerCommunityStands({ save: { ...LISTED, is_public: false, public_slug: null }, saveId: 'zq-save', auth: ME })).toBe(true);
  });

  test('the visitor\'s page mounts no editor of the description: GalleryDetail never imports MakerCommunity or the editor', () => {
    const src = readFileSync(join(process.cwd(), 'src/components/gallery/GalleryDetail.jsx'), 'utf8');
    // RE-AIMED (U2b): the old panel is no longer mounted there; the anchor is the one press that leads to Sharing
    expect(src).toContain("import SharingPress from './SharingPress.jsx';"); // anchored: the page's imports are read
    expect(src).not.toMatch(/MakerCommunity|MakerSharing|GalleryDescriptionEditor/); // anchored: the import list above is read
  });
});

describe('(55, U2) what Sharing keeps of the Description goes through the share panel\'s own function', () => {
  test('the one function, the one sanitizer, the Sharing fields alone', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const dirty = '<p>Zq <b>bold</b><script>alert(1)</script><img src=x onerror=alert(1)></p>';
      const pages = makerCommunityPages({ save: LISTED, saveId: 'zq-save', auth: ME });
      await act(async () => { render(<div>{pages[0].node}</div>); });
      const box = document.querySelector('[contenteditable="true"]');
      box.innerHTML = dirty;
      await act(async () => { fireEvent.input(box); });
      await act(async () => { vi.advanceTimersByTime(1000); });
      expect(gallery.updateGalleryMetadata).toHaveBeenCalledTimes(1);
      const [id, bag] = gallery.updateGalleryMetadata.mock.calls[0];
      expect(id).toBe('zq-save');
      expect(Object.keys(bag).sort()).toEqual(['description', 'imageUrl', 'summary', 'title']);
      expect(typeof bag.description).toBe('string');
      const w = writes.filter((x) => x.table === 'settlements');
      expect(w).toHaveLength(1);
      expect(Object.keys(w[0].patch).sort()).toEqual(['gallery_description', 'gallery_image_url', 'gallery_summary', 'gallery_title', 'gallery_updated_at']);
      const expected = sanitizeGalleryHtml(String(bag.description).slice(0, 64000)).trim() || null;
      expect(w[0].patch.gallery_description).toBe(expected);
      expect(w[0].patch.gallery_description).not.toMatch(/<script|onerror/i); // anchored: the patch is asserted equal to the sanitizer's output above
      const mine = readFileSync(join(process.cwd(), 'src/components/gallery/MakerSharing.jsx'), 'utf8');
      expect(mine).toContain("import { publishSettlement, updateGalleryMetadata, shareSettlementUnlisted, stopSharingSettlement } from '../../lib/gallery.js';");
    } finally { vi.useRealTimers(); }
  });
});
