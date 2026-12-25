/** @vitest-environment jsdom */
/**
 * lookSiteAccount.test.jsx (LOOK SITE 2, unit 2): THE ACCOUNT'S PAGES KEEP THE LOOK'S LAWS.
 *
 * Every section of the account's pages sits on the one card `account/AccountSection.jsx` draws: it stands square,
 * with no shadow, its opaque paper and its hairline kept. The four consent switches of the Data section
 * (`PrivacySettings.jsx`) stand square, track and knob, and keep their role, their state, their name and their
 * press. Form alone: no word, condition or call moves.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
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

// RE-AIMED BY ACCOUNT SHEET 1 (unit 2): the card is gone, the section stands on the sheet's paper (the opaque surface)
// under the sheet's hairline; the laws held are the same: square, no shadow, the paper and the hairline kept.
const SHEET_CSS = readFileSync(join(import.meta.dirname, '..', '..', 'src', 'styles', 'accountSheet.css'), 'utf8');
describe('the account\'s section stands square on the paper sheet', () => {
  for (const tone of ['default', 'feature']) {
    test(`${tone}: no rounded corner, no shadow, the paper and the hairline kept`, () => {
      const { container } = render(<Section title="Profile" tone={tone}>body</Section>);
      const card = container.firstChild;
      expect(square(card.style.borderRadius), `corner ${card.style.borderRadius}`).toBe(true);
      expect(card.style.boxShadow).toBe('');
      expect(card.className).toBe('acct-section');
      // the hairline: the sheet's rule above the section; the paper: the sheet's own ground, never a ground of its own
      expect(SHEET_CSS).toMatch(/\.sg\.acct \.acct-section \{ border-top: 1px solid var\(--oc-ink-hairline\)/);
      // anchored: the same sheet is asserted on the line above to draw the section's hairline
      expect(SHEET_CSS).not.toMatch(/border-radius|box-shadow/);
      expect(card.style.background).toBe('');
      expect(screen.getByRole('heading', { name: 'Profile' })).toBeTruthy();
      expect(screen.getByText('body')).toBeTruthy();
    });
  }
});

describe('the consent switches stand square and keep what they do', () => {
  test('every switch: square track and knob; its role, name, state and press kept', () => {
    render(<PrivacySettings bare />);
    const switches = screen.getAllByRole('switch');
    expect(switches.length).toBe(3); // row 988: "AI-prose research" left; was 4
    for (const sw of switches) {
      expect(square(sw.style.borderRadius), `track ${sw.style.borderRadius}`).toBe(true);
      const knob = sw.querySelector('span');
      expect(knob, 'the knob is drawn').toBeTruthy();
      expect(square(knob.style.borderRadius), `knob ${knob.style.borderRadius}`).toBe(true);
      expect(sw.getAttribute('aria-label')).toBeTruthy();
      expect(['true', 'false']).toContain(sw.getAttribute('aria-checked'));
    }
    const research = screen.getByRole('switch', { name: 'Forge research' });
    const before = research.getAttribute('aria-checked');
    fireEvent.click(research);
    expect(screen.getByRole('switch', { name: 'Forge research' }).getAttribute('aria-checked')).not.toBe(before);
  });
});
