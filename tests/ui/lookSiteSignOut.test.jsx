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
import { render, cleanup, screen, fireEvent } from '@testing-library/react';
import { RED, RED_BG } from '../../src/components/theme.js';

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

describe('the account\'s "Sign out" is a quiet control as wide as its words, in its place', () => {
  test('no red, no bar; the plain ink on its own paper; after the panel; it signs out', async () => {
    const AccountPage = (await import('../../src/components/AccountPage.jsx')).default;
    render(<AccountPage onNavigateAdmin={() => {}} />);
    const out = screen.getByRole('button', { name: 'Sign out' });
    expect(out.textContent.trim()).toBe('Sign out');
    expect(out.style.width, 'as wide as its words, not the page').not.toBe('100%');
    // RE-AIMED (CURES REDS 2, unit 4): LOOK BUTTONS 1 U3 draws the shared Button's quiet face as the sepia ink blot (the
    // owner's words of 2026-12-15, "ink blotches that also act as organic button throughout"); still no red, no bar.
    expect(out.style.getPropertyValue('--sf-btn-bg'), 'the quiet face\'s sepia ink').toBe('var(--oc-btn-blotsepia)');
    expect(out.style.getPropertyValue('--sf-btn-bg'), 'not the deletion\'s ground').not.toBe(asDrawn(RED_BG));
    expect(out.style.color, 'not the deletion\'s red').not.toBe(asDrawn(RED));
    expect(out.style.color, 'the sepia ink\'s words').toBe('var(--oc-btn-blotsepiaink)');
    expect(out.style.border, 'the sepia ink\'s edge, not the red edge').toContain('var(--oc-btn-blotsepia)');
    const panel = screen.getByRole('region', { name: 'Profile' });
    expect(panel.compareDocumentPosition(out) & Node.DOCUMENT_POSITION_FOLLOWING, 'at the page\'s foot, after the panel').toBeTruthy();
    fireEvent.click(out);
    expect(storeState.authSignOut).toHaveBeenCalledTimes(1);
  });
});
