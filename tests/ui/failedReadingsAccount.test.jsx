/** @vitest-environment jsdom */
/**
 * failedReadingsAccount.test.jsx (NEW WORDS 13): A FAILED READING IS NEVER PRINTED AS NOUGHT, NONE OR THE FREE PLAN, and a sign-out
 * that failed is never shown as one (rows 949, 950). The readings of the other sections are held beside their own cases.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const signOut = vi.hoisted(() => vi.fn());
const answers = vi.hoisted(() => ({ signIn: vi.fn(), signUp: vi.fn(), getSession: vi.fn(), onAuthChange: vi.fn(() => () => {}) }));
vi.mock('../../src/lib/auth.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { ...real, auth: { ...real.auth, signOut, ...answers } };
});

import { useStore } from '../../src/store/index.js';
import { saves as savesService } from '../../src/lib/saves.js';
import AccountPage from '../../src/components/AccountPage.jsx';
import AccountNav from '../../src/components/account/AccountNav.jsx';
import AccountSubscriptionSection from '../../src/components/account/AccountSubscriptionSection.jsx';
import SaveQuotaMeter from '../../src/components/settlements/SaveQuotaMeter.jsx';
import { everyRow } from '../helpers/everyRow.js';

const afterRow = () => { cleanup(); vi.restoreAllMocks(); };
afterEach(afterRow);

const PLAN = 'Your plan did not load. Reload the page.';
const PERSON = { user: { id: 'u1', email: 'gm@example.test' }, session: { access_token: 't' }, tier: 'premium', loading: false };

describe('signing out (row 949)', () => {
  test('a sign-out that fails leaves the page signed in and answers false; one that works clears it', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    useStore.setState((s) => ({ auth: { ...s.auth, ...PERSON } }));
    signOut.mockRejectedValueOnce(new Error('offline'));
    expect(await useStore.getState().authSignOut()).toBe(false);
    expect(useStore.getState().auth.user?.id).toBe('u1');
    signOut.mockResolvedValueOnce(undefined);
    expect(await useStore.getState().authSignOut()).toBe(true);
    expect(useStore.getState().auth.user).toBeNull();
  });

  test('the line stands beside the press', () => {
    render(<AccountNav section="profile" setSection={() => {}} onSignOut={() => {}} signOutFailed />);
    expect(screen.getByRole('alert').textContent).toBe('You were not signed out. Try again.');
    expect(screen.getByRole('alert').parentElement?.contains(screen.getByRole('button', { name: 'Sign out' }))).toBe(true);
  });
});

describe('Account is told that the sign-out failed (row 949)', () => {
  test('"Sign out" pressed on the page prints the line, and the account stays on the page', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    signOut.mockRejectedValueOnce(new Error('offline'));
    useStore.setState((s) => ({ auth: { ...s.auth, ...PERSON } }));
    render(<AccountPage routeSection="profile" onNavigateAdmin={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByText('You were not signed out. Try again.')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Profile' })).toBeTruthy();
  });
});

describe('the store carries the mark on every road (row 950)', () => {
  const read = { user: { id: 'u1' }, session: { access_token: 't' }, tier: 'free', role: 'user' };
  const mark = () => useStore.getState().auth.planUnread;
  test('every row: %s', () => everyRow([
    ['a sign-in', async (/** @type {any} */ r) => { answers.signIn.mockResolvedValueOnce(r); await useStore.getState().authSignIn('a@b.test', 'x'); }],
    ['an account made', async (/** @type {any} */ r) => { answers.signUp.mockResolvedValueOnce(r); await useStore.getState().authSignUp('a@b.test', 'x'); }],
    ['a page opened', async (/** @type {any} */ r) => { answers.getSession.mockResolvedValueOnce(r); await useStore.getState().initAuth(); }],
    ['a change of the sign-in', async (/** @type {any} */ r) => {
      answers.getSession.mockResolvedValueOnce({ ...read, planUnread: !r.planUnread });
      await useStore.getState().initAuth();
      const told = /** @type {any} */ (answers.onAuthChange.mock.lastCall)?.[0];
      told('TOKEN_REFRESHED', r.user, r.session, r.tier, r.role, 'Ann', false, null, true, null, r.planUnread);
    }],
  ], async (_road, go) => {
    await go({ ...read, planUnread: true });
    expect(mark()).toBe(true);
    await go({ ...read, planUnread: false });
    expect(mark()).toBe(false);
  }, afterRow));
});

describe('the plan that did not load (row 950)', () => {
  test('Subscription names no plan, no limit, and sells nothing', () => {
    useStore.setState({ savedSettlementsLoaded: true });
    render(<AccountSubscriptionSection auth={{ ...PERSON, tier: 'free', planUnread: true }} isElevated={false} creditBalance={5} activeSaves={12} inactiveSaves={0} maxSaves={3} />);
    expect(screen.getByRole('alert').textContent).toBe(PLAN);
    expect(document.body.textContent).toContain('12');
    expect(document.body.textContent).not.toMatch(/Wanderer|12 \/ 3|Library full|See Cartographer/); // anchored: the section printed its own line above
  });

  test('the Library says it beside the count, with no bar and no room', () => {
    render(<SaveQuotaMeter tier="free" used={12} max={3} planUnread />);
    expect(screen.getByTestId('quota-label').textContent).toBe(PLAN);
    expect(screen.queryByTestId('quota-bar')).toBeNull(); // anchored: the label above
  });
});

describe('the count of saved settlements, on a page opened first (row 926)', () => {
  const show = () => render(<AccountSubscriptionSection auth={PERSON} isElevated={false} creditBalance={5} activeSaves={0} inactiveSaves={0} maxSaves={3} />);
  const count = () => [...document.querySelectorAll('.acct-list__row')].at(-1)?.textContent;
  const unread = () => useStore.setState({ savedSettlements: [], savedSettlementsLoaded: false, savedSettlementsOwnerId: 'u1' });

  test('until it is read the row says that it is loading; a reading that fails says so, and prints no nought', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let fail = (/** @type {Error} */ _e) => {};
    vi.spyOn(savesService, 'list').mockReturnValue(new Promise((_r, reject) => { fail = reject; }));
    unread();
    show();
    expect(count()).toBe('Saved settlementsLoading…');
    fail(new Error('down'));
    expect((await screen.findByRole('alert')).textContent).toBe('Your saved settlements did not load. Reload the page.');
    expect(count()).not.toMatch(/0/); // anchored: the row's own line above
  });

  test('once it is read the count stands', async () => {
    vi.spyOn(savesService, 'list').mockResolvedValue([]);
    unread();
    show();
    await waitFor(() => expect(count()).toBe('Saved settlements0 / 3'));
  });
});
