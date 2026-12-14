/**
 * @vitest-environment jsdom
 *
 * tests/ui/authCrossLinkContract.test.jsx — one link each way between sign in and
 * register, in the body's ink and underlined (P3, the sixteenth chair's site-defects
 * lane A, 2026-12-06).
 *
 * Measured on the e2e build, signed out, 1440 and 390: /signin's "Create an account"
 * and /register's "Sign in" were drawn in GOLD (rgb 201,162,76) with no underline,
 * directly on the painted ground under the card, where they all but vanished; the
 * study read the sign-in page as having no link to register at all. The house law
 * for a link in running text is the body's ink, underlined: the link takes the
 * colour of the sentence it sits in ("New here?", "Already have an account?").
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';

vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), navigatePath: vi.fn() }));

import { FooterLink } from '../../src/components/auth/authUI.jsx';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

function inBodyInk(link) {
  expect(link.style.color, 'the link is not in the ink of the sentence it sits in').toBe('inherit');
  expect(link.style.textDecoration, 'the link is not underlined').toContain('underline');
}

describe('the sign-in family cross-links (P3)', () => {
  test('a footer link takes the body ink and is underlined', () => {
    render(<p>New here? <FooterLink href="/register">Create an account</FooterLink></p>);
    inBodyInk(screen.getByRole('link', { name: 'Create an account' }));
  });

  // The pages' two foot links ("New here? Create an account" on /signin, "Already have an account? Sign in" on
  // /register) left with the pages on 2026-12-11 (SITE-PAGE SIGNIN 14, P6; the owner's pick of 2026-12-09): the
  // pop-up's own "Create Account" and "Sign In" tabs carry the same move, held in the browser by
  // e2e/signin-one-container.spec.js, describe "SIGNIN 14 P5". The footer link itself stays (New password's foot).
});
