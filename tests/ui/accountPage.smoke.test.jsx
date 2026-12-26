/**
 * @vitest-environment jsdom
 *
 * tests/ui/accountPage.smoke.test.jsx — Decomposition lock-in.
 *
 * AccountPage.jsx was decomposed: its in-file Section + RoleBadge helpers and
 * the Profile / Subscription / Customer-Support sections moved into
 * src/components/account/{AccountSection,AccountProfileSection,
 * AccountSubscriptionSection,AccountSupportSection}.jsx. This is a
 * behavior-preserving move, so the regression net is simply: the page still
 * mounts and renders without throwing, wiring the extracted imports together
 * correctly. A broken relative-path/import in the split would throw on the
 * dynamic import or the render below and fail this test.
 *
 * We mock the store (the page reads ~8 selectors) and analytics (PrivacySettings
 * pulls it on mount). With a signed-in free user the page renders all four
 * sections; we assert the default export is a function and the page produces a
 * non-empty subtree.
 */

import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, within } from '@testing-library/react';

afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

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

describe('AccountPage — decomposition smoke', () => {
  test('default export is a function', async () => {
    const AccountPage = (await import('../../src/components/AccountPage.jsx')).default;
    expect(typeof AccountPage).toBe('function');
  });

  test('mounts without throwing and renders a non-empty subtree', async () => {
    const AccountPage = (await import('../../src/components/AccountPage.jsx')).default;
    const { container } = render(<AccountPage onNavigateAdmin={() => {}} />);

    // Mount succeeded — the DOM exists and the page produced output. A broken
    // extraction (e.g. AccountSubscriptionSection → AccountSection import) would
    // throw above before reaching here.
    expect(document.body).toBeTruthy();
    expect(container.firstChild).not.toBeNull();
  });

  test('honors a Messages section deep link', async () => {
    const AccountPage = (await import('../../src/components/AccountPage.jsx')).default;
    // RE-AIMED (MESSAGES 2): the list is asked for when the page opens, so the calls are answered here
    const OperatorMessagesProvider = (await import('../../src/components/account/OperatorMessagesProvider.jsx')).default;
    const { mailBox } = await import('../helpers/mailBox.js');
    render(<OperatorMessagesProvider mail={mailBox()}><AccountPage routeSection="messages" onNavigateAdmin={() => {}} /></OperatorMessagesProvider>);
    expect(screen.getAllByText('Messages').length).toBeGreaterThan(1);
    expect(await screen.findByText(/^No messages\./)).toBeTruthy();
  });

  // CURES LOOK 3, unit (49) (the chair's order of 07:07 UTC on 2026-12-16): Profile has no "Save profile" (it saved only the AI
  // model choice, which stood on Data since unit (31)). RE-AIMED (the owner's order of 2026-12-26): that choice is made on a settlement's own page
  // "Enhancement", so Data has neither the field nor a Save of it, read with purchases open, when it was drawn.
  test('Profile has no "Save profile"; Data has no model field and no Save of one', async () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
    const AccountPage = (await import('../../src/components/AccountPage.jsx')).default;
    const { unmount } = render(<AccountPage routeSection="profile" onNavigateAdmin={() => {}} />);
    expect(screen.getAllByText('Profile').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Change display name' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /save profile/i })).toBeNull();
    expect(screen.queryByText(/save profile/i)).toBeNull();
    unmount();
    render(<AccountPage routeSection="data" onNavigateAdmin={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Data and privacy' })).toBeTruthy();
    expect(document.getElementById('account-model-preference')).toBeNull();
    expect(screen.queryByRole('button', { name: /^Save$/ })).toBeNull(); // anchored: the part itself is drawn, above
  });

  test('mounts the durable email-category controls; the product defaults block is withheld (RULED-8 PP1 to PP6)', async () => {
    const AccountPage = (await import('../../src/components/AccountPage.jsx')).default;
    render(<AccountPage routeSection="preferences" onNavigateAdmin={() => {}} />);
    expect(screen.queryByText(/^Product preferences$/i)).toBeNull();
    expect(screen.getByRole('heading', { name: 'Preferences' })).toBeTruthy();
    expect(screen.queryByLabelText(/^Email notifications$/i)).toBeNull();
  });

  test('resolves a direct message query into the Support ticket prelink', async () => {
    const AccountPage = (await import('../../src/components/AccountPage.jsx')).default;
    const OperatorMessagesProvider = (await import('../../src/components/account/OperatorMessagesProvider.jsx')).default;
    // RE-AIMED (MESSAGES 2): the one message is read whole by its own id, with no list of messages asked for
    const { mailBox } = await import('../helpers/mailBox.js');
    const mail = mailBox();
    const readSiteMessage = vi.fn().mockResolvedValue({
      id: 'message-route', kind: 'direct', messageClass: 'service', senderRole: 'admin',
      subject: 'Route-linked concern', body: 'Please reply.', createdAt: '2026-08-02T12:00:00.000Z', readAt: null,
    });
    render(
      <OperatorMessagesProvider mail={mail} readSiteMessage={readSiteMessage}>
        <AccountPage routeSection="support" routeMessageId="message-route" onNavigateAdmin={() => {}} />
      </OperatorMessagesProvider>,
    );
    expect((await screen.findByLabelText(/subject/i)).value).toBe('Re: Route-linked concern');
    expect(screen.getByRole('status').textContent).toBe('This ticket is about a message from SettlementForge.');
    expect(readSiteMessage).toHaveBeenCalledWith('message-route');
    expect(mail.listMyMail).not.toHaveBeenCalled();
  });
});

// ── T9 (2026-10-30): THE ROLE BADGE. The badge mapped any role it did not know
//    to the ADMIN badge, so the support desk (admitted to /admin by T9) read
//    "Admin" on its own profile. Support reads "Support"; an unknown role reads
//    no badge at all, never Admin. ──
describe('AccountPage — the profile role badge (T9)', () => {
  async function badgeRowFor(role) {
    const prior = storeState.auth.role;
    storeState.auth.role = role;
    try {
      const AccountPage = (await import('../../src/components/AccountPage.jsx')).default;
      render(<AccountPage onNavigateAdmin={() => {}} />);
      // The name row and the badge row share the identity column. Re-aimed by ACCOUNT SHEET 1 (the address is
      // printed once, in the page's head): the column is found from its name row's "Edit" control.
      const edit = screen.queryByRole('button', { name: 'Change display name' });
      expect(edit, 'the profile identity column rendered').toBeTruthy();
      return edit.parentElement.parentElement;
    } finally {
      storeState.auth.role = prior;
    }
  }

  test('a support account reads "Support", not Admin', async () => {
    const column = await badgeRowFor('support');
    expect(within(column).getByText('Support')).toBeTruthy();
    expect(within(column).queryByText('Admin')).toBeNull();
  });

  test('an unknown role renders no badge, never Admin', async () => {
    const column = await badgeRowFor('owner');
    expect(within(column).getByRole('button', { name: 'Change display name' })).toBeTruthy();
    expect(within(column).queryByText('Admin')).toBeNull();
    expect(within(column).queryByText('Owner')).toBeNull();
  });

  test('an admin still reads Admin and a developer Developer', async () => {
    expect(within(await badgeRowFor('admin')).getByText('Admin')).toBeTruthy();
    cleanup();
    expect(within(await badgeRowFor('developer')).getByText('Developer')).toBeTruthy();
  });
});

// ── T9 (2026-10-30): AccountPage tells the nav when the account is the support
//    desk, so the admin row appears for it. ──
describe('AccountPage — the support desk reaches /admin from the account menu (T9)', () => {
  test('a support account sees the Admin panel row and it opens /admin', async () => {
    const prior = storeState.auth.role;
    storeState.auth.role = 'support';
    try {
      const onNavigateAdmin = vi.fn();
      const AccountPage = (await import('../../src/components/AccountPage.jsx')).default;
      render(<AccountPage onNavigateAdmin={onNavigateAdmin} />);
      screen.getByRole('button', { name: /^Admin panel/ }).click();
      expect(onNavigateAdmin).toHaveBeenCalledTimes(1);
    } finally {
      storeState.auth.role = prior;
    }
  });
});
