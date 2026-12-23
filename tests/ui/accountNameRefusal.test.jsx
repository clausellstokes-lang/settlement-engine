/**
 * @vitest-environment jsdom
 *
 * accountNameRefusal.test.jsx: a refused public name is answered with the page's own line,
 * never the server's words.
 */

import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, fireEvent, waitFor } from '@testing-library/react';
import { everyRow } from '../helpers/everyRow.js';

afterEach(cleanup);

const rename = vi.hoisted(() => vi.fn());
vi.mock('../../src/lib/auth.js', async (original) => {
  const real = await original();
  return { ...real, auth: { ...real.auth, updateDisplayName: rename } };
});

// Analytics is fire-and-forget; stub it so the mount path stays quiet and
// doesn't pull Supabase/network wiring into the test (PrivacySettings imports it).
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

// Store mock. A mutable singleton drives every selector; useStore.subscribe
// returns a no-op unsubscribe. Defaults mirror a signed-in free user so all
// four sections render.
const storeState = {
  auth: {
    user: { id: 'u1', email: 'tester@example.com' },
    session: { access_token: 'session-u1' },
    loading: false,
    tier: 'free',
    role: 'user',
    displayName: 'Tester',
    avatarUrl: '',
    emailNotifications: true,
    modelPreference: null,
  },
  creditBalance: 0,
  isElevated: () => false,
  isDeveloper: () => false,
  savedSettlements: [],
  campaigns: [],
  maxSaves: () => 3,
  canSave: () => true,
  authSignOut: vi.fn(),
  removeSavedSettlement: vi.fn(),
  clearSavedSettlements: vi.fn(),
  deleteCampaign: vi.fn(),
  importAccountData: vi.fn(),
  productPrefs: {},
  setProductPref: vi.fn(),
  setAuth: vi.fn(),
};

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) {
    return selector(storeState);
  }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

async function save() {
  const AccountPage = (await import('../../src/components/AccountPage.jsx')).default;
  render(<AccountPage routeSection="profile" onNavigateAdmin={() => {}} />);
  fireEvent.click(screen.getByRole('button', { name: 'Change display name' })); // RE-AIMED 2026-12-22 (RUN 2, row 980): was "Edit name"
  fireEvent.change(screen.getByLabelText('Display name'), { target: { value: 'Aldo' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save name' }));
}

// RE-AIMED 2026-12-22 (RUN 2, row 1044): the line for any other failure says what was not done
describe('the name row prints its own line for a refusal', () => {
  test('the server says %s', () => everyRow([
    ["That name can't be used here. Think this is wrong? Feedback & support.", 'That name cannot be used. If this is wrong, write to Support.'],
    ['display name too long (max 64 chars)', 'That name was not saved. Try again.'],
    ['Failed to fetch', 'That name was not saved. Try again.'],
  ], async (server, line) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    rename.mockRejectedValueOnce(new Error(server));
    await save();
    await waitFor(() => expect(screen.getByText(line)).toBeTruthy());
    expect(screen.queryByText(server)).toBeNull();
  }, cleanup));
});
