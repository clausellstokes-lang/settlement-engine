/** @vitest-environment jsdom */
/**
 * tests/ui/authModalAskedForm.test.jsx (SITE-PAGE SIGNIN 15, P7 G14; the chair's ruling E-24 point 4): THE FORM AN OPENER
 * ASKS THE SIGN-IN POP-UP FOR. The Guide's "Create a free account" opens the pop-up in create account in place; the
 * browser arms are in `e2e/signin-one-container.spec.js` (describe `SIGNIN 15 P7 G14`). Here, where a browser cannot
 * read it: (b) the form asked for does not stick (the store forgets it with any close, and an opening that asks for none
 * holds none); (c) an address still shows its own form, whatever was asked for; (d) nothing is stored (the persist's
 * allowlist carries neither the flag nor the form). Red at the base (the store holds no form); (c) red under the plant
 * `over` (the form asked for put before the address's own).
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';

vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), navigatePath: vi.fn() }));

import { useStore } from '../../src/store/index.js';
import { partializeStoreState } from '../../src/store/persistProjection.js';
import AuthModal from '../../src/components/AuthModal.jsx';

afterEach(() => { cleanup(); useStore.getState().setAuthModalOpen(false); });

const heading = () => screen.getByRole('dialog').querySelector('#auth-modal-title').textContent;

describe('SIGNIN 15 P7 G14: the form asked for, held beside the open flag', () => {
  test('(b) an opening holds the form it asks for; any close forgets it; an opening that asks for none holds none', () => {
    const s = () => useStore.getState();
    s().setAuthModalOpen(true, 'signup');
    expect([s().authModalOpen, s().authModalForm]).toEqual([true, 'signup']);
    s().setAuthModalOpen(false);
    expect([s().authModalOpen, s().authModalForm], 'a close forgets it').toEqual([false, null]);
    s().setAuthModalOpen(true);
    expect([s().authModalOpen, s().authModalForm], 'an opening that asks for none').toEqual([true, null]);
  });

  test('the pop-up opened with the form asked for shows it; with none it shows sign in', () => {
    useStore.getState().setAuthModalOpen(true, 'signup');
    render(<AuthModal onClose={() => {}} />);
    expect(heading()).toBe('Create your account');
    cleanup();
    useStore.getState().setAuthModalOpen(false);
    useStore.getState().setAuthModalOpen(true);
    render(<AuthModal onClose={() => {}} />);
    expect(heading()).toBe('Welcome back');
  });

  test('(c) an address still shows its own form, whatever was asked for', () => {
    useStore.getState().setAuthModalOpen(true, 'signup');
    render(<AuthModal onClose={() => {}} address="reset-password" />);
    expect(heading()).toBe('Reset your password');
    cleanup();
    render(<AuthModal onClose={() => {}} address="signin" />);
    expect(heading()).toBe('Welcome back');
  });

  test('E-32 (i): while a person is signed in an opening sets nothing (no flag, no form); a close still clears', () => {
    const s = () => useStore.getState();
    const before = s().auth;
    useStore.setState((st) => ({ auth: { ...st.auth, tier: 'free', user: { id: 'u1' } } }));
    try {
      s().setAuthModalOpen(true, 'signup');
      expect([s().authModalOpen, s().authModalForm], 'nothing set').toEqual([false, null]);
      s().setAuthModalOpen(true);
      expect([s().authModalOpen, s().authModalForm], 'nothing set').toEqual([false, null]);
    } finally { useStore.setState({ auth: before }); }
    s().setAuthModalOpen(true);
    expect(s().authModalOpen, 'signed out, an opening sets the flag').toBe(true);
  });

  test('(d) nothing is stored: the persist\'s allowlist carries neither the open flag nor the form', () => {
    useStore.getState().setAuthModalOpen(true, 'signup');
    const persisted = partializeStoreState(useStore.getState());
    expect(Object.keys(persisted).length, 'anti-vacuity: the allowlist carries keys').toBeGreaterThan(0);
    expect(Object.keys(persisted)).not.toContain('authModalForm'); // anchored: the line above proves the subject is there to be searched
    expect(Object.keys(persisted)).not.toContain('authModalOpen'); // anchored: the keys are asserted present two lines above
    expect(JSON.stringify(persisted)).not.toContain('signup'); // anchored: the keys are asserted present three lines above
  });
});
