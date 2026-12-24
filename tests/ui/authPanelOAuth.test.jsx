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
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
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

// THE TWO COMPANIES' MARKS (the owner's word of 2026-12-24): "add the google logo and discord logo next to their sign in
// option". They were handed to the shared button as its icon, which it draws on the Realm map alone, so neither ever showed.
// Held on both drawings of the form: the pop-up's (`sheet`) and the panel's.
describe('AuthPanel: each company\'s mark stands beside the words', () => {
  const openForm = async (sheet) => {
    const AuthPanel = (await import('../../src/components/auth/AuthPanel.jsx')).default;
    return render(<AuthPanel onAuthed={vi.fn()} sheet={sheet} />);
  };
  const buttons = () => [...document.querySelectorAll('[data-testid="oauth-section"] button')];

  it.each([['the pop-up', true], ['the panel', false]])('%s draws both marks, before the words, and says nothing twice', async (_, sheet) => {
    await openForm(sheet);
    const [discord, google] = buttons();
    expect(discord.textContent).toMatch(/ with Discord$/);
    expect(google.textContent).toMatch(/ with Google$/);
    for (const [button, provider, drawn] of [[discord, 'discord', 'svg'], [google, 'google', 'img']]) {
      const mark = button.querySelector(`[data-provider-mark="${provider}"]`);
      expect(mark, `${provider}: its mark is drawn`).not.toBeNull();
      expect(mark.querySelector(drawn), `${provider}: the company's own drawing`).not.toBeNull();
      expect(mark.getAttribute('aria-hidden'), `${provider}: silent, the words say the name`).toBe('true');
      expect(button.firstElementChild, `${provider}: before the words`).toBe(mark);
      expect(button.style.getPropertyValue('--sf-btn-bg'), `${provider}: the colour every other button here has`).toBe(buttons().at(-1).style.getPropertyValue('--sf-btn-bg'));
    }
  });

  it('no other button of the pop-up carries a mark', async () => {
    await openForm(true);
    expect(document.querySelectorAll('[data-provider-mark]')).toHaveLength(2);
    expect(buttons().at(-1).querySelector('[data-provider-mark]'), 'the email link').toBeNull(); // anchored: the two marks are counted above
  });

  it('Google\'s mark is a file of the site at its own proportions, and Discord\'s is in its own blue', async () => {
    await openForm(true);
    const img = document.querySelector('[data-provider-mark="google"] img');
    expect(img.getAttribute('src')).toBe('/signin/google-g.webp');
    expect(img.style.objectFit).toBe('contain');
    const bytes = readFileSync(join(process.cwd(), 'public/signin/google-g.webp'));
    expect(bytes.subarray(0, 4).toString('latin1') + bytes.subarray(8, 12).toString('latin1')).toBe('RIFFWEBP');
    expect(document.querySelector('[data-provider-mark="discord"] path').getAttribute('fill')).toBe('#5865F2');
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
