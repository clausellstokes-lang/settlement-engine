/**
 * @vitest-environment jsdom
 *
 * tests/components/shareToGalleryPublicWords.test.jsx: THE PROOF THE CHAIR ASKED FOR P1 (SITE-PAGE GALLERY 9).
 *
 * The empty Gallery's sentence "A shared dossier gets its own page that anyone can find." says what a share shows. It
 * may leave the empty Gallery only if the place where a DM shares a dossier to the Gallery says, in its own words, that
 * the page is public. This file reads that place as a DM meets it (the dialog, never yet published), in both of its
 * states: the settlement made canon (the share can be made) and not yet (the share waits on canon).
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

const { storeRef } = vi.hoisted(() => ({ storeRef: { current: {} } }));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(storeRef.current) }));
vi.mock('../../src/lib/gallery.js', () => ({
  publishSettlement: vi.fn(async () => 'slug'),
  unpublishSettlement: vi.fn(async () => {}),
  updateGalleryMetadata: vi.fn(async (id, metadata) => metadata),
}));

import ShareToGallery from '../../src/components/ShareToGallery.jsx';
import { choose } from '../helpers/shareChoice.js';

const SETTLEMENT = { name: 'Rivermouth', tier: 'town', npcs: [] };

function renderDialog(phase) {
  storeRef.current = { auth: { user: { id: 'u1' } }, updateSavedSettlement: vi.fn(), savedSettlements: [], campaigns: [] };
  // SHARE MODEL, S2 (b): the line of what a public page shows stands under the choice "Public".
  const out = renderWithin(phase);
  choose('Public');
  return out;
}

function renderWithin(phase) {
  return render(
    <ShareToGallery
      saveId="save-1"
      isPublic={false}
      publicSlug={null}
      campaignState={{ phase, eventLog: [], locks: {} }}
      settlement={SETTLEMENT}
      galleryImportable={false}
      galleryMemberOverrides={{}}
    />,
  );
}

describe('the place where a DM shares a dossier to the Gallery says the page is public', () => {
  test('canon: the dialog says the email stays private, and speaks of no chronicle', () => {
    const { container } = renderDialog('canon');
    const text = container.textContent;
    // SHARE MODEL, the words (row 10, ruled at 13:18 UTC on 2026-12-16): the first sentence gone, the second shortened.
    expect(text).toContain('Your email stays private.');
    expect(text).not.toContain('Public dossiers appear in the gallery.'); // anchored: the same text is found to hold the privacy line on the line above
    // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23): no chronicle is public, so no line says that one is
    expect(text).not.toMatch(/event chronicle|visible on the Gallery page/i); // anchored: the same text is found to hold the privacy line above
  });

  test('not yet canon: the dialog says the dossier is shared publicly', () => {
    const { container } = renderDialog('draft');
    expect(container.textContent).toContain('before sharing the dossier publicly.');
  });
});
