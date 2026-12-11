/**
 * @vitest-environment jsdom
 *
 * tests/ui/authLinkBackSpellingContract.test.jsx — the sign-in family's ways back to
 * sign in are spelled one way, in sentence case (P23, the sixteenth chair's
 * site-defects lane A, 2026-12-06).
 *
 * Measured on the e2e build, signed out, 1440: /reset-password printed "Back to Sign
 * In" in its footer and "Back to sign in" on the button above it; /verify-email's
 * refusal offered "Go to Sign In" where /confirm-email's offered "Go to sign in". The
 * rest of the site writes an action in sentence case, and the copy file already held
 * the sentence-case form (auth.button.backToSignIn), so every way back reads it.
 *
 * Two halves: the pages as a visitor meets them (rendered), and the family's source
 * and copy, so a hand-typed Title Case way back cannot come back on a state this file
 * does not render (the inline "check your inbox" close after a sign-up).
 */
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), navigatePath: vi.fn() }));

import { useStore } from '../../src/store/index.js';
import AuthModal from '../../src/components/AuthModal.jsx';
import VerifyEmailPage from '../../src/components/auth/VerifyEmailPage.jsx';
import ConfirmEmailPage from '../../src/components/auth/ConfirmEmailPage.jsx';
import { t } from '../../src/copy/index.js';

const ROOT = join(__dirname, '..', '..');
const TITLE_CASE_WAY_BACK = /\b(Back|Go) to Sign In\b/;

afterEach(() => { cleanup(); vi.clearAllMocks(); });
beforeEach(() => {
  // A signed-out visitor whose session check has finished: the refusal state.
  useStore.setState((s) => ({ auth: { ...s.auth, loading: false, tier: 'anon', user: null } }));
});

function waysBack() {
  return [...screen.queryAllByRole('link'), ...screen.queryAllByRole('button')]
    .map((el) => el.textContent.trim())
    .filter((text) => /to sign in$/i.test(text));
}

describe('the ways back to sign in (P23)', () => {
  // Since SITE-PAGE SIGNIN 14's P6 the /reset-password page is gone: its address opens the pop-up in forgot password,
  // and the ways back are read there, as App mounts it at that address.
  test('reset prints its ways back in one spelling, sentence case', () => {
    render(<AuthModal onClose={() => {}} address="reset-password" />);
    const found = waysBack();
    expect(found.length).toBeGreaterThan(0);
    expect(new Set(found)).toEqual(new Set([t('auth.button.backToSignIn')]));
    expect(t('auth.button.backToSignIn')).toBe('Back to sign in');
  });

  test('verify and confirm offer the same words on the same refusal', () => {
    render(<VerifyEmailPage />);
    const verify = waysBack();
    cleanup();
    render(<ConfirmEmailPage />);
    const confirm = waysBack();
    expect(verify).toEqual(['Go to sign in']);
    expect(confirm).toEqual(['Go to sign in']);
  });

  test('no way back in the family source or its copy is in Title Case', () => {
    const dir = join(ROOT, 'src', 'components', 'auth');
    const offenders = readdirSync(dir)
      .filter((f) => f.endsWith('.jsx'))
      .flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n')
        .map((line, i) => ({ where: `src/components/auth/${f}:${i + 1}`, line }))
        // A comment may quote the old words; only code and copy are read.
        .filter(({ line }) => !/^\s*(\*|\/\/|\/\*)/.test(line) && TITLE_CASE_WAY_BACK.test(line)));
    const copy = readFileSync(join(ROOT, 'src', 'copy', 'en.js'), 'utf8').split('\n')
      .map((line, i) => ({ where: `src/copy/en.js:${i + 1}`, line }))
      .filter(({ line }) => !/^\s*\/\//.test(line) && TITLE_CASE_WAY_BACK.test(line));
    expect([...offenders, ...copy].map((o) => o.where)).toEqual([]);
  });
});
