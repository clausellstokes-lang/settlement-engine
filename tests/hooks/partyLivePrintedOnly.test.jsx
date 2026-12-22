/**
 * @vitest-environment jsdom
 *
 * tests/hooks/partyLivePrintedOnly.test.jsx — LIVE, amendment I (2026-12-05): THE PAGE'S VISIBLE BEHAVIOUR
 * KEYS ON THE PRINTED PROJECTION, NEVER ON THE STAMP. A moved stamp makes the players' page re-read
 * silently; the page changes and says "Updated just now." only when what it prints from (the party link's
 * projection, gallery.js :: sanitizeDossier) differs from what is on screen.
 *
 * Real gallery.js, the real page hook and the real poll; the database answers are stubbed. The rendered link
 * page's DOM is compared before and after.
 */
import React from 'react';
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, cleanup, act, waitFor } from '@testing-library/react';

const SLUG = 'u'.repeat(42);
const db = vi.hoisted(() => ({ served: [], versions: [], calls: [] }));
vi.mock('../../src/lib/supabase.js', () => ({
  supabase: {
    from: vi.fn(),
    rpc: vi.fn((name) => {
      db.calls.push(name);
      if (name === 'get_gallery_dossier') return Promise.resolve({ data: [], error: null });
      if (name === 'get_unlisted_dossier') return Promise.resolve({ data: db.served.length > 1 ? db.served.shift() : db.served[0], error: null });
      if (name === 'get_unlisted_dossier_version') return Promise.resolve({ data: db.versions.length > 1 ? db.versions.shift() : db.versions[0], error: null });
      return Promise.resolve({ data: null, error: null });
    }),
  },
  isConfigured: true,
}));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/lib/seoDossier.js', () => ({ setSharedDossierMeta: vi.fn() }));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn() }));
vi.mock('../../src/lib/saves.js', () => ({ saves: { list: vi.fn() } }));
vi.mock('../../src/components/gallery/GalleryReportDialog.jsx', () => ({ default: () => <button type="button">Report</button> }));
// The dossier body prints what it is handed: its DOM is the printed projection.
vi.mock('../../src/components/PublicDossierView.jsx', () => ({
  // the line on the paper is handed to its bar (NEW WORDS 4, row 265), so the stand-in prints it too
  default: ({ dossier, barVisit }) => <><pre data-testid="dossier-body">{JSON.stringify(dossier?.settlement)}</pre>{barVisit?.line}</>,
}));
const storeState = vi.hoisted(() => ({}));
vi.mock('../../src/store/index.js', () => ({
  useStore: Object.assign((sel) => sel(storeState), { getState: () => storeState, subscribe: () => () => {} }),
}));

import { useGalleryPageState, LIVE_UPDATED_NOTICE } from '../../src/hooks/useGalleryPageState.js';
import { fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import GalleryDetail from '../../src/components/gallery/GalleryDetail.jsx';

/** The party link's read, as the server answers it, for two saves of one town. */
const served = (desc, live = true) => ({
  id: 'set-1', name: 'Saltmoor', tier: 'town', slug: SLUG, unlisted: true, author_name: 'The Owner', is_owner: false,
  gallery_share_dm: false, live, gallery_member_overrides: {},
  dossier: {
    name: 'Saltmoor', tier: 'town',
    npcs: [{ id: 'n1', name: 'Ada Thorne', role: 'Smith' }],
    institutions: [{ name: 'Night market', category: 'Criminal', desc, tags: ['criminal'] }],
  },
});

function Page() {
  const st = useGalleryPageState(SLUG);
  return (
    <GalleryDetail dossier={st.dossier} loading={st.dossierLoading} error={st.dossierError}
      actionError={st.actionError} actionNotice={st.actionNotice} auth={{ user: null }}
      onBack={vi.fn()} onOpen={vi.fn()} onReport={vi.fn()} onVote={vi.fn()} onNavigate={vi.fn()} />
  );
}

beforeEach(() => {
  for (const k of Object.keys(storeState)) delete storeState[k];
  Object.assign(storeState, {
    auth: { user: null }, savedSettlements: [], savedSettlementsLoaded: true,
    savedSettlementsOwnerId: null, savedSettlementsHydrationGeneration: 0, setSavedSettlements: vi.fn(),
  });
  db.served = []; db.versions = []; db.calls = [];
  vi.useFakeTimers({ shouldAdvanceTime: true });
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

async function openPage() {
  const view = render(<Page />);
  await waitFor(() => expect(view.container.querySelector('[data-testid="dossier-body"]')).toBeTruthy());
  await act(async () => { await vi.advanceTimersByTimeAsync(0); });
  return view;
}
const reads = () => db.calls.filter((c) => c === 'get_unlisted_dossier').length;

describe('a moved stamp and the page a player sees', () => {
  test('the case is live: the two saves print the same page', async () => {
    db.served = [served('Stalls at dusk.')];
    const one = await fetchPartyLinkDossier(SLUG);
    db.served = [served('Stalls at midnight.')];
    const two = await fetchPartyLinkDossier(SLUG);
    expect(JSON.stringify(served('Stalls at dusk.'))).not.toBe(JSON.stringify(served('Stalls at midnight.'))); // anchored: the two answers are built from different words
    expect(two).toEqual(one);
  });

  test('a re-read that prints the same page: no DOM change and no notice', async () => {
    db.served = [served('Stalls at dusk.'), served('Stalls at midnight.')];
    db.versions = ['v1', 'v2'];
    const view = await openPage();
    const before = view.container.innerHTML;
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    await waitFor(() => expect(reads()).toBe(2));
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(view.container.innerHTML).toBe(before);
    expect(view.container.textContent.includes(LIVE_UPDATED_NOTICE)).toBe(false);
  });

  test('a re-read that says only that the switch is now off: no DOM change, no notice, and the poll ends', async () => {
    db.served = [served('Stalls at dusk.'), served('Stalls at dusk.', false)];
    db.versions = ['v1', null];
    const view = await openPage();
    const before = view.container.innerHTML;
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    await waitFor(() => expect(reads()).toBe(2));
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(view.container.innerHTML).toBe(before);
    expect(view.container.textContent.includes(LIVE_UPDATED_NOTICE)).toBe(false);
    const asked = db.calls.filter((c) => c === 'get_unlisted_dossier_version').length;
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(db.calls.filter((c) => c === 'get_unlisted_dossier_version').length).toBe(asked);
  });

  test('a re-read that prints something new changes the page and says so', async () => {
    db.served = [served('Stalls at dusk.'), { ...served('Stalls at dusk.'), dossier: { ...served('x').dossier, npcs: [{ id: 'n1', name: 'Ada the Bold', role: 'Smith' }], institutions: served('Stalls at dusk.').dossier.institutions } }];
    db.versions = ['v1', 'v2'];
    const view = await openPage();
    const before = view.container.innerHTML;
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    await waitFor(() => expect(view.container.textContent).toContain('Ada the Bold'));
    expect(view.container.innerHTML).not.toBe(before);
    expect(view.container.textContent).toContain(LIVE_UPDATED_NOTICE);
  });
});
