/** @vitest-environment jsdom */
/**
 * lookSiteAccount.test.jsx (LOOK SITE 2, unit 2): THE ACCOUNT'S PAGES KEEP THE LOOK'S LAWS.
 *
 * Every section of the account's pages sits on the one card `account/AccountSection.jsx` draws: it stands square,
 * with no shadow, its opaque paper and its hairline kept. The four consent switches of the Data section
 * (`PrivacySettings.jsx`) stand square, track and knob, and keep their role, their state, their name and their
 * press. Form alone: no word, condition or call moves.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const storeState = vi.hoisted(() => ({
  auth: { user: { id: 'user-1' }, session: { session_id: 'login-1', access_token: 'token-1' }, loading: false },
}));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
vi.mock('../../src/lib/consentSync.js', () => ({ pushTelemetryConsent: vi.fn(async () => ({ ok: true })) }));
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.getState = () => storeState;
  return { useStore };
});

import Section from '../../src/components/account/AccountSection.jsx';
import PrivacySettings from '../../src/components/PrivacySettings.jsx';

afterEach(cleanup);

/** A corner reads square when the style sets none or sets it to nought. */
const square = (value) => value === '' || /^0(px)?$/.test(value);

describe('the account\'s section card stands square', () => {
  for (const tone of ['default', 'feature']) {
    test(`${tone}: no rounded corner, no shadow, the paper and the hairline kept`, () => {
      const { container } = render(<Section title="Profile" tone={tone}>body</Section>);
      const card = container.firstChild;
      expect(square(card.style.borderRadius), `corner ${card.style.borderRadius}`).toBe(true);
      expect(card.style.boxShadow).toBe('');
      expect(card.style.border).toContain('1px');
      expect(card.style.background).toBeTruthy();
      expect(screen.getByRole('heading', { name: 'Profile' })).toBeTruthy();
      expect(screen.getByText('body')).toBeTruthy();
    });
  }
});

describe('the consent switches stand square and keep what they do', () => {
  test('every switch: square track and knob; its role, name, state and press kept', () => {
    render(<PrivacySettings bare />);
    const switches = screen.getAllByRole('switch');
    expect(switches.length).toBe(4);
    for (const sw of switches) {
      expect(square(sw.style.borderRadius), `track ${sw.style.borderRadius}`).toBe(true);
      const knob = sw.querySelector('span');
      expect(knob, 'the knob is drawn').toBeTruthy();
      expect(square(knob.style.borderRadius), `knob ${knob.style.borderRadius}`).toBe(true);
      expect(sw.getAttribute('aria-label')).toBeTruthy();
      expect(['true', 'false']).toContain(sw.getAttribute('aria-checked'));
    }
    const research = screen.getByRole('switch', { name: 'Generator research' });
    const before = research.getAttribute('aria-checked');
    fireEvent.click(research);
    expect(screen.getByRole('switch', { name: 'Generator research' }).getAttribute('aria-checked')).not.toBe(before);
  });
});
