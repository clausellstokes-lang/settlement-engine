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
import SignInPage from '../../src/components/auth/SignInPage.jsx';
import RegisterPage from '../../src/components/auth/RegisterPage.jsx';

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

  test('sign in carries one link to register, in the body ink', () => {
    render(<SignInPage />);
    const links = screen.getAllByRole('link').filter((a) => a.getAttribute('href') === '/register');
    expect(links).toHaveLength(1);
    inBodyInk(links[0]);
  });

  test('register carries one link back to sign in, in the body ink', () => {
    render(<RegisterPage />);
    const links = screen.getAllByRole('link').filter((a) => a.getAttribute('href') === '/signin');
    expect(links).toHaveLength(1);
    inBodyInk(links[0]);
  });
});
