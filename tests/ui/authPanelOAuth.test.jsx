/**
 * @vitest-environment jsdom
 *
 * tests/ui/authPanelOAuth.test.jsx — Phase A1 OAuth button placement + wiring.
 *
 * The constraint: password stays PRIMARY. OAuth buttons are alternatives,
 * rendered BELOW the email/password form (with a divider), never above it.
 * This test pins:
 *   • both "Continue with Google" and "Continue with Discord" render,
 *   • they sit AFTER the email field and the primary submit CTA in DOM order
 *     (compareDocumentPosition — the layout-order contract),
 *   • clicking each invokes authOAuth with the matching provider,
 *   • Discord is interactive now (not the old hard-disabled "Soon" stub).
 *
 * Flags default-on (googleOauth/discordOauth) so the section renders without
 * an override. The store is mocked so no Supabase wiring loads.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { setFlagOverride } from '../../src/lib/flags.js';

// The OAuth buttons are flag-gated and DEFAULT-OFF (they stay hidden until the
// operator enables the providers in Supabase and flips the flags). Enable them
// explicitly here so this test exercises the rendered-button contract.
beforeEach(() => {
  setFlagOverride('googleOauth', true);
  setFlagOverride('discordOauth', true);
});
afterEach(() => {
  setFlagOverride('googleOauth', null);
  setFlagOverride('discordOauth', null);
  cleanup();
});

const authOAuth = vi.fn().mockResolvedValue({ mock: true });

const storeState = {
  authSignUp: vi.fn(),
  authSignIn: vi.fn(),
  authResetPassword: vi.fn(),
  authMagicLink: vi.fn(),
  authOAuth,
};

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

// Treat the app as "not configured" (local mode) so the test never depends on
// real Supabase env — the buttons still render and still call authOAuth.
// LINEAGE NOTE (master merge W6): supabase mock set isConfigured:true. RF added a
// deliberate guard that DISABLES the OAuth provider buttons when supabase isn't
// configured (AuthPanel.jsx:297,305 — `disabled={loading || !isConfigured}`). These
// tests exercise the OAuth interaction/layout, so the environment must be
// "configured". OAuth itself stays flag-gated OFF in prod per the owner ruling.
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true }));

async function renderPanel(initialMode = 'signin') {
  const AuthPanel = (await import('../../src/components/auth/AuthPanel.jsx')).default;
  return render(<AuthPanel initialMode={initialMode} onAuthed={vi.fn()} />);
}

describe('AuthPanel — OAuth buttons', () => {
  it('renders Google and Discord buttons', async () => {
    await renderPanel();
    expect(screen.getByRole('button', { name: /continue with google/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /continue with discord/i })).toBeTruthy();
  });

  it('places the OAuth section BELOW the email field (layout-order contract)', async () => {
    // Section g (2026-12-06): the field was found by its placeholder, which only
    // repeated its label and is gone; it is found by that label now.
    const { getByLabelText } = await renderPanel();
    const emailInput = getByLabelText('Email', { selector: 'input' });
    const oauthSection = document.querySelector('[data-testid="oauth-section"]');
    expect(oauthSection).toBeTruthy();

    // DOCUMENT_POSITION_FOLLOWING (4) means oauthSection comes AFTER emailInput.
    const pos = emailInput.compareDocumentPosition(oauthSection);
    expect(pos & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('clicking Google invokes authOAuth("google")', async () => {
    await renderPanel();
    fireEvent.click(screen.getByRole('button', { name: /continue with google/i }));
    expect(authOAuth).toHaveBeenCalledWith('google', true); // the box "Stay signed in on this device" goes with the press
  });

  it('clicking Discord invokes authOAuth("discord") (interactive, not a stub)', async () => {
    await renderPanel();
    const discord = screen.getByRole('button', { name: /continue with discord/i });
    expect(discord.disabled).toBe(false);
    fireEvent.click(discord);
    expect(authOAuth).toHaveBeenCalledWith('discord', true);
  });
});

describe('AuthPanel — OAuth withheld on sign-up', () => {
  it('omits Google and Discord on sign-up, even with the flags enabled', async () => {
    await renderPanel('signup');
    expect(screen.queryByRole('button', { name: /continue with google/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /continue with discord/i })).toBeNull();
    expect(document.querySelector('[data-testid="oauth-section"]')).toBeNull();
  });

  it('keeps OAuth available on sign-in (regression guard for the sign-up withhold)', async () => {
    await renderPanel('signin');
    expect(screen.getByRole('button', { name: /continue with google/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /continue with discord/i })).toBeTruthy();
  });

  it('withholds the email sign-in link on sign-up (account creation is password-only)', async () => {
    await renderPanel('signup');
    expect(screen.queryByRole('button', { name: /email/i })).toBeNull();
  });

  it('keeps the email sign-in link available on sign-in', async () => {
    await renderPanel('signin');
    expect(screen.getByRole('button', { name: /email/i })).toBeTruthy();
  });
});
