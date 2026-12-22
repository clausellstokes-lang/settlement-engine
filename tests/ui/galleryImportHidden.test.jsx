/** @vitest-environment jsdom */
/**
 * galleryImportHidden.test.jsx: IMPORT HIDDEN ON A GALLERY SETTLEMENT'S PAGE (EDIT PAGE 3, U5 (A); EDIT PAGE 1's start file, P4;
 * the chair's ruling of 00:37 UTC on 2026-12-19). The page's Import line in Actions, IN EVERY FORM (a plan's Import, the free
 * reader's "Import" with the plan's name beside it, the signed-out reader's Import), is not drawn while purchases are closed, and comes back by itself
 * when they open; it is read from `purchasesOpen()` (src/lib/launchGate.js) alone. The Gallery's Maps tab keeps its own.
 */
import { act } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const state = {};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector ? selector(state) : state; }
  useStore.getState = () => state;
  useStore.setState = (p) => Object.assign(state, typeof p === 'function' ? p(state) : p);
  useStore.subscribe = () => () => {};
  return { useStore, default: useStore };
});
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/lib/seoDossier.js', () => ({ setSharedDossierMeta: vi.fn() }));
// the public view stands in: it draws the words of the actions the page hands its box (rail.visit.acts), as the box does
vi.mock('../../src/components/PublicDossierView.jsx', () => ({ default: ({ rail }) => <ul data-acts="">{(rail?.visit?.acts || []).map((a) => <li key={a.id}>{typeof a.words === 'string' ? a.words : a.id}</li>)}</ul> }));
vi.mock('../../src/components/gallery/GalleryComments.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/GalleryMoreByCreator.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/GalleryImage.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/GalleryReactionChips.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/GalleryReportDialog.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/VoteButton.jsx', () => ({ default: () => null }));

import GalleryDetail from '../../src/components/gallery/GalleryDetail.jsx';
import { purchasesOpen } from '../../src/lib/launchGate.js';

window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
window.HTMLElement.prototype.scrollIntoView = function () {};
afterEach(() => { cleanup(); vi.unstubAllEnvs(); for (const k of Object.keys(state)) delete state[k]; });

const DOSSIER = { id: 'd1', slug: 'x', name: 'Xtown', settlement: { name: 'Xtown', population: 500, config: { terrain: 'forest' } },
  tags: [], importable: true, netVotes: 0, viewCount: 0, commentCount: 0, voteState: {}, reactionState: {} };
const FORMS = {
  'a plan\'s Import': { user: { id: 'u1' }, tier: 'premium' },
  'the free reader\'s "Import", the plan named beside it': { user: { id: 'u1' }, tier: 'free' },
  'the signed-out reader\'s Import': { user: null, tier: 'anon' },
};
async function actions(auth) {
  Object.assign(state, { savedSettlements: [], setAuthModalOpen: vi.fn() });
  let v;
  await act(async () => { v = render(<GalleryDetail dossier={DOSSIER} auth={auth} onNavigate={vi.fn()} onVote={vi.fn()} onImport={vi.fn()} />); });
  await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
  const words = [...v.container.querySelectorAll('[data-acts] li')].map((el) => el.textContent);
  expect(words, 'anchored: the Actions stand').toContain('Share');
  return words;
}

describe('U5 (A): the Import line, in every form, follows purchasesOpen()', () => {
  for (const [form, auth] of Object.entries(FORMS)) {
    test(`${form}: not drawn while purchases are closed; back by itself when they open`, async () => {
      vi.stubEnv('VITE_PURCHASES_OPEN', 'false');
      expect(purchasesOpen()).toBe(false);
      expect((await actions(auth)).filter((w) => /^Import/.test(w)), 'closed: no Import line').toEqual([]);
      cleanup();
      vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
      expect(purchasesOpen()).toBe(true);
      expect((await actions(auth)).filter((w) => /^Import/.test(w)).length, 'open: the line is back').toBe(1);
    });
  }
});
