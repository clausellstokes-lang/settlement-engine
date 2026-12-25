/** @vitest-environment jsdom */
/**
 * lookSiteAccount.test.jsx (LOOK SITE 2, unit 2): THE ACCOUNT'S PAGES KEEP THE LOOK'S LAWS.
 *
 * Every section of the account's pages sits on the one card `account/AccountSection.jsx` draws: it stands square,
 * with no shadow, its opaque paper and its hairline kept. The four consent switches of the Data section
 * (`PrivacySettings.jsx`) stand square, and keep their state, their name and their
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
import { flip, isOn } from '../helpers/onOff.js';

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

// RE-AIMED 2026-12-25: the switch, a track and a knob of its own, is the site's two words now (account/OnOff.jsx). The laws held are
// the same: each stands square, with its name, its state and its press.
describe('the consent switches stand square and keep what they do', () => {
  test('every switch: its two words square; its name, state and press kept', () => {
    const { container } = render(<PrivacySettings bare />);
    const sets = [...container.querySelectorAll('[role="group"][data-blot-set]')];
    expect(sets.length).toBe(3); // row 988: "AI-prose research" left; was 4
    for (const set of sets) {
      expect(set.getAttribute('aria-label')).toBeTruthy();
      const words = [...set.querySelectorAll('button')];
      expect(words.map((b) => b.textContent)).toEqual(['On', 'Off']);
      for (const b of words) expect(square(b.style.borderRadius), `a word ${b.style.borderRadius}`).toBe(true);
      expect(typeof isOn(String(set.getAttribute('aria-label')))).toBe('boolean');
    }
    const before = isOn('Forge research');
    flip('Forge research');
    expect(isOn('Forge research')).toBe(!before);
  });
});
