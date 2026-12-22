/**
 * @vitest-environment jsdom
 *
 * tests/ui/confirmEmailHeadingContract.test.jsx — /confirm-email's heading follows the
 * page's state (P7, the sixteenth chair's site-defects lane A, 2026-12-06).
 *
 * Measured on the e2e build, signed out, 1440: the card's heading read "Email
 * confirmed" over the refusal "We could not confirm this link". The heading now says
 * what the page knows: "Email confirmed" only once the confirmation has landed; while
 * it is being checked, and when it fails, the family's own heading for this step,
 * "Confirm your email" (auth.verify.title), which /verify-email already prints.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, fireEvent } from '@testing-library/react';

vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), navigatePath: vi.fn() }));

import { useStore } from '../../src/store/index.js';
import ConfirmEmailPage from '../../src/components/auth/ConfirmEmailPage.jsx';
import VerifyEmailPage from '../../src/components/auth/VerifyEmailPage.jsx';
import { navigatePath } from '../../src/hooks/useRoute.js';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

function at(auth) {
  useStore.setState((s) => ({ auth: { ...s.auth, ...auth } }));
  render(<ConfirmEmailPage />);
  return screen.getByRole('heading', { level: 1 }).textContent;
}

describe('the confirm-email heading follows the page (P7)', () => {
  test('a link that could not be confirmed is not headed "Email confirmed"', () => {
    expect(at({ loading: false, tier: 'anon', user: null })).toBe('Confirm your email');
    expect(screen.getByText(/This link did not confirm your email\. It may have expired or already been used\. Press “Sign in”, then “Email me a sign-in link”\./)).toBeTruthy();
  });

  test('while the link is being checked the heading claims nothing', () => {
    expect(at({ loading: true, tier: 'anon', user: null })).toBe('Confirm your email');
  });

  test('a confirmed link is headed "Email confirmed"', () => {
    expect(at({ loading: false, tier: 'free', user: { id: 'u1', email: 'gm@example.test' } })).toBe('Email confirmed');
  });
});

// THE TAB THAT OPENED THE LINK IS THE ONE SIGNED IN (NEW WORDS 13, rows 883, 884, 895). The page said that another window was
// signing the reader in, and offered to close a tab no page may close; its twin went on asking for what was done.
describe('once the email is confirmed', () => {
  const MEMBER = { loading: false, tier: 'free', user: { id: 'u1', email: 'gm@example.test' } };

  test('the page says that this tab is signed in, and leads on to Forge', () => {
    at(MEMBER);
    expect(screen.getByRole('status').textContent).toBe('You are signed in.');
    fireEvent.click(screen.getByRole('button', { name: 'Go to Forge' }));
    expect(navigatePath).toHaveBeenCalledWith('/forge', { replace: true });
  });

  test('its twin, /verify-email, has the same heading and the same line', () => {
    useStore.setState((s) => ({ auth: { ...s.auth, ...MEMBER } }));
    render(<VerifyEmailPage />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Email confirmed');
    expect(screen.getByRole('status').textContent).toBe('You are signed in.');
  });
});
