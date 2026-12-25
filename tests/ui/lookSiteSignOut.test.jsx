/**
 * @vitest-environment jsdom
 *
 * tests/ui/lookSiteSignOut.test.jsx (LOOK SITE 3, find F3 of the seating): THE ACCOUNT'S "Sign out" IS A QUIET CONTROL.
 *
 * The page's single-device "Sign out" (`src/components/AccountPage.jsx`, at the page's foot) stood as a bar as wide as
 * the page in the red of a deletion. Signing out deletes nothing, and the red stays for deleting: it is the shared
 * button's quiet instrument face (`secondary`: the plain ink on its own paper with a hairline, since it stands over the
 * page's painting, where the ground-less form may not), as wide as its words, in its place at the page's foot after the
 * section's panel. Its word, its handler and its place are unchanged. The store is mocked as
 * tests/ui/accountPage.smoke.test.jsx mocks it.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, fireEvent, within } from '@testing-library/react';
import { RED, RED_BG, SECOND } from '../../src/components/theme.js';

afterEach(cleanup);

vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

const storeState = {
  auth: {
    user: { id: 'u1', email: 'tester@example.com' }, session: { access_token: 'session-u1' }, loading: false,
    tier: 'free', role: 'user', displayName: 'Tester', avatarUrl: '', emailNotifications: true, modelPreference: null,
  },
  creditBalance: 0, isElevated: () => false, isDeveloper: () => false, savedSettlements: [], campaigns: [],
  maxSaves: () => 3, canSave: () => true, authSignOut: vi.fn(), removeSavedSettlement: vi.fn(),
  clearSavedSettlements: vi.fn(), deleteCampaign: vi.fn(), importAccountData: vi.fn(), productPrefs: {},
  setProductPref: vi.fn(), setAuth: vi.fn(),
};

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

/** A colour as jsdom serializes it in an inline style. */
const asDrawn = (colour) => { const el = document.createElement('i'); el.style.color = colour; return el.style.color; };

// RE-AIMED BY ACCOUNT SHEET 1 (unit 2; the chair ruled the move: "Sign out" stands at the menu's foot, apart from the
// other links, the same words and the same press). The claims held: no red (signing out deletes nothing), no bar across
// the page, the plain ink, its word and its handler; its place is now the menu's foot, after every section's link,
// apart below the menu's hairline, on the sheet's flat paper (where the shared button's quiet form may stand).
describe('the account\'s "Sign out" is a quiet control at the menu\'s foot', () => {
  test('no red, no bar; the plain ink; at the menu\'s foot, apart, after its links; it signs out', async () => {
    const AccountPage = (await import('../../src/components/AccountPage.jsx')).default;
    render(<AccountPage onNavigateAdmin={() => {}} />);
    const outs = screen.getAllByRole('button', { name: 'Sign out' });
    expect(outs, 'one Sign out on the page').toHaveLength(1);
    const out = outs[0];
    expect(out.textContent.trim()).toBe('Sign out');
    expect(out.style.getPropertyValue('--sf-btn-bg'), 'not the deletion\'s ground').not.toBe(asDrawn(RED_BG));
    expect(out.style.getPropertyValue('--sf-btn-bg'), 'no ground of its own: the sheet\'s paper').toBe('transparent');
    expect(out.style.color, 'not the deletion\'s red').not.toBe(asDrawn(RED));
    expect(out.style.background, 'no bar').not.toBe(asDrawn(RED_BG));
    expect(out.style.color, 'the plain ink: the quiet form\'s, as the menu\'s other quiet line').toBe(asDrawn(SECOND));
    const nav = screen.getByRole('navigation', { name: 'Account settings' });
    expect(nav.contains(out), 'in the menu, not across the page').toBe(true);
    const links = within(nav).getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
    expect(links.at(-1).compareDocumentPosition(out) & Node.DOCUMENT_POSITION_FOLLOWING, 'after every section\'s link').toBeTruthy();
    expect(out.closest('.acct-nav__apart.acct-nav__foot'), 'apart, below the menu\'s hairline').toBeTruthy();
    fireEvent.click(out);
    expect(storeState.authSignOut).toHaveBeenCalledTimes(1);
  });
});
