/** @vitest-environment jsdom */
/**
 * pageCheckProbe.test.jsx: PAGE CHECK GALLERY, readings 1 and 3, in jsdom on the real components of a tree.
 * Copied into a plant worktree's tests/design/ (never into the checkout) and run there by name:
 *   PROBE_OUT=<file.json> sh scripts/gate-tail.sh npx vitest run tests/design/pageCheckProbe.test.jsx
 * It records, never asserts: (1) the vote, signed out and signed in BY A DOUBLE (a store user, no account):
 * the button's name and state before and after a click and every rpc the click asks; (2) the "Yours" values
 * (signed in only): their role and what a click asks; (3) the words a card prints with tags, reactions and the
 * three marks (the base's GalleryCard, the tip's GalleryListCard when it exists).
 */
import fs from 'node:fs';
import { afterEach, beforeEach, describe, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  supa: { rpc: null }, nav: { navigate: null }, mobile: false,
  storeState: { auth: { user: null }, savedSettlementsLoaded: true, savedSettlementsOwnerId: null,
    savedSettlementsHydrationGeneration: 0, setSavedSettlements: () => {} },
}));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true, supabase: { rpc: (...args) => mocks.supa.rpc(...args), from: () => ({}) },
  setSessionPersistence: () => {}, hasActiveRecoveryFlow: () => false, consumeRecoveryFlow: () => null,
}));
vi.mock('../../src/lib/saves.js', () => ({ saves: { list: () => Promise.resolve([]) } }));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: (...a) => mocks.nav.navigate(...a) }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => mocks.mobile, isMobileNow: () => mocks.mobile }));
vi.mock('../../src/store/index.js', () => ({
  useStore: Object.assign(selector => selector(mocks.storeState), { getState: () => mocks.storeState }),
}));
vi.mock('../../src/components/PublicDossierView.jsx', () => ({ default: () => <div data-testid="public-dossier" /> }));
import GalleryPage from '../../src/components/GalleryPage.jsx';

const OUT = process.env.PROBE_OUT;
const record = {};
const ROWS = [
  { id: 'd1', public_slug: 'dunham', name: 'Dunham', tier: 'town', terrain: 'riverside', population: 141, net_votes: 3, total_count: 2 },
  { id: 'm1', public_slug: 'mossgate', name: 'Mossgate', tier: 'town', terrain: 'coastal', population: 2392, net_votes: 0, total_count: 2 },
];
let calls;
beforeEach(() => {
  calls = [];
  mocks.mobile = false;
  mocks.nav.navigate = vi.fn();
  mocks.supa.rpc = vi.fn(async (name, args) => {
    calls.push([name, args ?? null]);
    if (name === 'list_gallery_dossiers') return { data: ROWS, error: null };
    if (name === 'toggle_gallery_vote') return { data: { voted: true, net_votes: 4 }, error: null };
    return { data: [], error: null };
  });
  window.localStorage.clear();
  window.history.replaceState(null, '', '/gallery');
});
afterEach(() => { cleanup(); fs.writeFileSync(OUT, `${JSON.stringify(record, null, 1)}\n`); });

const settle = () => waitFor(() => screen.getByText(/2 public settlements/));
const voteButtons = () => screen.getAllByRole('button').filter(b => /^(Upvote|Remove upvote|Sign in to vote)/.test(b.getAttribute('aria-label') || ''));
const state = b => ({ name: b.getAttribute('aria-label'), pressed: b.getAttribute('aria-pressed'), disabled: b.disabled, title: b.getAttribute('title'), type: b.getAttribute('type') });

describe('the vote', () => {
  for (const who of ['signedOut', 'signedIn']) {
    test(who, async () => {
      mocks.storeState.auth = { user: who === 'signedIn' ? { id: 'double-user', email: 'double@example.test' } : null };
      render(<GalleryPage onNavigate={() => {}} />);
      await settle();
      const before = voteButtons().map(state);
      const n = calls.length;
      fireEvent.click(voteButtons()[0]);
      await new Promise(r => setTimeout(r, 400));
      const notices = [...document.querySelectorAll('[role=alert],[role=status]')].map(e => e.textContent.trim()).filter(Boolean);
      record[`vote:${who}`] = { before, calls: calls.slice(n), after: voteButtons().map(state), notices, navigated: mocks.nav.navigate.mock.calls };
    });
  }
});

describe('the Yours values (signed in only)', () => {
  for (const label of ['My settlements only', 'My unlisted only']) {
    test(label, async () => {
      mocks.storeState.auth = { user: { id: 'double-user', email: 'double@example.test' } };
      render(<GalleryPage onNavigate={() => {}} />);
      await settle();
      const el = screen.queryAllByRole('checkbox', { name: label, hidden: true })[0]
        || screen.queryAllByRole('switch', { name: label, hidden: true })[0]
        || screen.getAllByText(label)[0].closest('label')?.querySelector('input');
      const n = calls.length;
      fireEvent.click(el);
      await new Promise(r => setTimeout(r, 400));
      record[`yours:${label}`] = { role: el.getAttribute('role') || el.tagName.toLowerCase(), type: el.getAttribute('type'), calls: calls.slice(n) };
    });
  }
});

describe('the words of a card with tags, reactions and marks', () => {
  test('card', async () => {
    const item = { slug: 'dunham', name: 'Dunham', tier: 'town', terrain: 'riverside', population: 141, netVotes: 3,
      viewCount: 12, commentCount: 2, voted: false, curated: true, unlisted: true, aliveness: 72,
      description: '<p>A wetland market town.</p>', governmentType: 'merchant_council', magicLevel: 'low',
      stability: 'stable', primaryResource: 'river_fish', tags: ['old_bridge'],
      reactions: { worth_walking: 3, finely_wrought: 1 }, publishedAt: '2026-11-01T10:00:00Z', imageUrl: '' };
    const out = {};
    for (const file of ['GalleryCard', 'GalleryListCard']) {
      let Card;
      try { Card = (await import(`../../src/components/gallery/${file}.jsx`)).default; } catch { continue; }
      const { container, unmount } = render(<ul><Card item={item} onOpen={() => {}} onVote={() => {}} voting={false} /></ul>);
      out[file] = { text: container.textContent.replace(/\s+/g, ' ').trim(),
        controls: [...container.querySelectorAll('button,a[href],input')].map(b => `${b.tagName.toLowerCase()}|${b.getAttribute('aria-label') || ''}|${b.textContent.trim()}`) };
      unmount();
    }
    record.card = out;
  });
});
