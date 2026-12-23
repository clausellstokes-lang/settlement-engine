/**
 * @vitest-environment jsdom
 *
 * tests/lib/humanCheckSwitch.test.jsx: the check that a person is signing in has one switch, the widget's public key
 * in the build (lib/humanCheck.js), and it stands on the sign-in roads alone.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { humanCheckOn, paymentCheckOn } from '../../src/lib/humanCheck.js';
import CaptchaGate from '../../src/components/perimeter/CaptchaGate.jsx';

const script = () => document.querySelector('script[src^="https://challenges.cloudflare.com"]');

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  window.localStorage.clear();
  window.history.replaceState({}, '', '/');
  script()?.remove();
});

describe('the one switch', () => {
  it('is off with no key: nothing is drawn and nothing is asked for', async () => {
    expect(humanCheckOn()).toBe(false);
    const { container } = render(<CaptchaGate action="signin" onToken={vi.fn()} />);
    await new Promise((r) => { setTimeout(r, 50); });
    expect(container.innerHTML).toBe('');
    expect(script()).toBeNull(); // anchored: the same reading finds the tag in the next case
  });

  it('is on with the key, whatever the address or this browser\'s store says', async () => {
    vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'a-key');
    window.localStorage.setItem('flag.perimeterCaptcha', 'false');
    window.history.replaceState({}, '', '/?flag.perimeterCaptcha=false');
    expect(humanCheckOn()).toBe(true);
    render(<CaptchaGate action="signin" onToken={vi.fn()} />);
    await waitFor(() => expect(script()).toBeTruthy());
  });

  it('stays off on the pages that take money, with the key or without it', () => {
    expect(paymentCheckOn()).toBe(false);
    vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'a-key');
    expect(paymentCheckOn()).toBe(false);
  });
});
