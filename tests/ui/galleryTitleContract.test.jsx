/**
 * @vitest-environment jsdom
 *
 * tests/ui/galleryTitleContract.test.jsx: a shared settlement's tab and a collection's tab keep their own names
 * (NEW WORDS 2, row 70).
 *
 * App's per-route head runs after the page's effects, and again on later renders; it wrote "Gallery" over the name the
 * page had set. The harness mounts each page the way App does and runs the head's pass again after it.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { useEffect } from 'react';
import { render, cleanup, waitFor } from '@testing-library/react';

vi.mock('../../src/components/PublicDossierView.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/GalleryComments.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/GalleryMoreByCreator.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/GalleryReportDialog.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/ShareToGallery.jsx', () => ({ default: () => null }));
vi.mock('../../src/lib/gallery.js', async (original) => ({
  ...(await original()),
  fetchPublicGallery: vi.fn(async () => ({ items: [], total: 0, hasMore: false })),
}));
vi.mock('../../src/store/index.js', () => {
  const state = { savedSettlements: [], auth: null };
  function useStore(sel) { return sel(state); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => state;
  return { useStore };
});

import { applyDocumentHead } from '../../src/lib/seo.js';
import GalleryDetail from '../../src/components/gallery/GalleryDetail.jsx';
import GalleryHubPage from '../../src/components/gallery/GalleryHubPage.jsx';

afterEach(cleanup);

const dossier = (name, slug) => ({
  id: slug, slug, name, settlement: { name, population: 500, config: {} },
  tags: [], importable: false, netVotes: 0, viewCount: 0, commentCount: 0, voteState: {}, reactionState: {},
});

/** App: the page's effects first, then the per-route head, on every render (the params are a new object each time). */
function AsApp({ params, children }) {
  useEffect(() => { applyDocumentHead('gallery', params); });
  return children;
}

const shown = (d) => (
  <AsApp params={{ slug: d?.slug || 'x' }}>
    <GalleryDetail dossier={d} auth={null} onNavigate={() => {}} onVote={() => {}} />
  </AsApp>
);
const og = () => document.head.querySelector('meta[property="og:title"]')?.getAttribute('content');

describe('the gallery\'s pages keep their own names (row 70)', () => {
  test('a shared settlement: its name stays after the site\'s own pass runs again, and follows the settlement shown', async () => {
    const view = render(shown(dossier('Ashford', 'ashford')));
    await waitFor(() => expect(document.title).toBe('Ashford · SettlementForge'));
    view.rerender(shown(dossier('Ashford', 'ashford')));
    applyDocumentHead('gallery', { slug: 'ashford' });
    expect(document.title).toBe('Ashford · SettlementForge');
    expect(og()).toBe('Ashford · SettlementForge');
    view.rerender(shown(dossier('Corran', 'corran')));
    applyDocumentHead('gallery', { slug: 'corran' });
    expect(document.title).toBe('Corran · SettlementForge');
  });

  test('a collection: its name stays after the site\'s own pass', async () => {
    const params = { hub: { facet: 'terrain', value: 'forest' } };
    render(<AsApp params={params}><GalleryHubPage routeHub={params.hub} /></AsApp>);
    applyDocumentHead('gallery', params);
    expect(document.title).toBe('Forest settlements · SettlementForge');
    expect(og()).toBe('Forest settlements · SettlementForge');
  });

  test('left for the list, the tab says Gallery again', async () => {
    const view = render(shown(dossier('Ashford', 'ashford')));
    await waitFor(() => expect(document.title).toBe('Ashford · SettlementForge'));
    view.unmount();
    applyDocumentHead('gallery', {});
    expect(document.title).toBe('Gallery · SettlementForge');
  });
});
