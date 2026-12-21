/** @vitest-environment jsdom */
/**
 * LOOK PANELS 7, unit (c): THE SHARE'S PANEL IN THE NEW LOOK (presentation alone).
 *
 * The panel a maker opens from a saved settlement's page (`ShareToGallery.jsx`) stands on the paper: its notes, its
 * details body and its three options carry no fill and no edge box, and its inks are read from the root. Nothing of what
 * a share shows, withholds or says moves: every condition, call, handler and word is the file's own, pinned elsewhere.
 * The fields and the shared buttons keep their own form.
 */
import React from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { choose } from './../helpers/shareChoice.js';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

const { storeRef } = vi.hoisted(() => ({ storeRef: { current: {} } }));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(storeRef.current) }));
vi.mock('../../src/lib/gallery.js', () => ({
  publishSettlement: vi.fn(async () => 'slug'),
  unpublishSettlement: vi.fn(async () => {}),
  updateGalleryMetadata: vi.fn(async (id, metadata) => metadata),
}));

const NO_FILL = ['', 'none', 'transparent'];
const NO_EDGE = ['', 'none', '0', '0px'];
const town = () => ({ name: 'Rivermouth', tier: 'town', npcs: [], narrativeLayer: { prose: { overview: 'x' } } });

async function mount(props) {
  storeRef.current = { auth: { user: { id: 'u1' } }, updateSavedSettlement: vi.fn(), savedSettlements: [], campaigns: [] };
  const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');
  return render(
    <ShareToGallery saveId="sb-1" campaignState={{ phase: 'canon', eventLog: [], locks: {} }} settlement={town()}
      galleryTags={['town']} galleryImportable={false} {...props} />,
  );
}

function plain(el, what) {
  expect(NO_FILL, `no fill (${what})`).toContain(el.style.background);
  expect(NO_FILL, `no fill (${what})`).toContain(el.style.backgroundColor);
  expect(NO_EDGE, `no edge box (${what})`).toContain(el.style.border);
}

describe('the share\'s panel stands on the paper', () => {
  test('private: the details body and its options carry no fill and no edge; their inks the root\'s', async () => {
    await mount({});
    choose('Public'); // SHARE MODEL, S2 (b): the details stand under the choice "Public"
    const dm = document.getElementById('share-to-gallery-dm').closest('label');
    const imp = document.getElementById('share-to-gallery-importable').closest('label');
    plain(dm, 'the DM option');
    plain(imp, 'the import option');
    plain(dm.parentElement, 'the details body');
    for (const strong of [dm.querySelector('strong'), imp.querySelector('strong')]) {
      expect(strong.style.color.startsWith('var(--oc-ink-'), strong.textContent).toBe(true);
    }
  });

  test('public: the "Public" mark is a word on the line, no edge', async () => {
    await mount({ isPublic: true, publicSlug: 'rivermouth' });
    const mark = screen.getByText('Public').closest('span');
    plain(mark, 'the Public mark');
  });
});
