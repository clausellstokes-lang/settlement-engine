/** @vitest-environment jsdom */
/**
 * accountOnOff.test.jsx: "ON" AND "OFF", THE ACCOUNT'S FORM OF A SETTING (components/account/OnOff.jsx; the chair's rule of 2026-12-25):
 * a group with the setting's name, two words that are presses, the chosen one the site's black blot. Its name, its state, the keyboard,
 * a save that is refused, and "Do Not Track", each on the part of the page that has it.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { useState } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const h = vi.hoisted(() => ({
  store: { auth: { user: { id: 'u1' }, session: { session_id: 's1', access_token: 't1' }, loading: false } },
  save: vi.fn(async () => {}),
  push: vi.fn(async () => ({ ok: true })),
}));
vi.mock('../../src/store/index.js', () => {
  const useStore = (pick) => pick(h.store);
  useStore.getState = () => h.store;
  return { useStore };
});
vi.mock('../../src/lib/usage.js', () => ({ usedTool: vi.fn() }));
vi.mock('../../src/lib/consentSync.js', () => ({ pushTelemetryConsent: h.push }));
vi.mock('../../src/lib/emailPreferences.js', () => ({
  EMAIL_CATEGORIES: [{ id: 'product_updates', label: 'Product updates', description: 'What is new.' }],
  getMyEmailPreferences: async () => ({ product_updates: true }),
  setMyEmailPreference: h.save,
}));

import { OnOff } from '../../src/components/account/OnOff.jsx';
import AccountEmailPreferencesSection from '../../src/components/account/AccountEmailPreferencesSection.jsx';
import PrivacySettings from '../../src/components/PrivacySettings.jsx';
import { setConsentAccount } from '../../src/lib/consent.js';

const dnt = (on) => Object.defineProperty(navigator, 'doNotTrack', { value: on ? '1' : null, configurable: true });
const word = (title, which) => screen.getByRole('button', { name: `${title}: ${which}` });
const state = (title) => ['on', 'off'].map((which) => word(title, which).getAttribute('aria-pressed'));

beforeEach(() => { localStorage.clear(); dnt(false); setConsentAccount(() => 'u1'); h.save.mockReset().mockResolvedValue(undefined); h.push.mockClear(); });
afterEach(() => { cleanup(); setConsentAccount(null); dnt(false); });

function Held({ onChange = () => {}, ...rest }) {
  const [on, setOn] = useState(true);
  return <OnOff title="Market research" on={on} onChange={(next) => { onChange(next); setOn(next); }} {...rest} />;
}

describe('the two words', () => {
  test('stand in a group with the setting\'s name, each with its full name, the chosen one the black blot', () => {
    render(<Held />);
    const group = screen.getByRole('group', { name: 'Market research' });
    expect(group.hasAttribute('data-blot-set')).toBe(true);
    expect(within(group).getAllByRole('button').map((b) => [b.textContent, b.getAttribute('aria-label')])).toEqual([
      ['On', 'Market research: on'], ['Off', 'Market research: off'],
    ]);
    expect(state('Market research')).toEqual(['true', 'false']);
    expect(word('Market research', 'on').classList.contains('sf-blot')).toBe(true);
    expect(word('Market research', 'off').classList.contains('sf-blot')).toBe(false);
  });

  test('a press on the other word chooses it, and one on the chosen word does nothing', () => {
    const onChange = vi.fn();
    render(<Held onChange={onChange} />);
    fireEvent.click(word('Market research', 'on'));
    expect(onChange).not.toHaveBeenCalled(); // anchored: the other word answers in the next line
    fireEvent.click(word('Market research', 'off'));
    expect(onChange.mock.calls).toEqual([[false]]);
    expect(state('Market research')).toEqual(['false', 'true']);
  });

  test('both are reached and pressed by the keyboard, being buttons of the page', () => {
    render(<Held />);
    for (const which of ['on', 'off']) {
      const press = word('Market research', which);
      expect([press.tagName, press.type, press.tabIndex]).toEqual(['BUTTON', 'button', 0]);
      press.focus();
      expect(document.activeElement).toBe(press);
    }
  });

  test('neither can be pressed while the setting cannot be changed, and what is chosen still shows', () => {
    const onChange = vi.fn();
    render(<Held onChange={onChange} disabled />);
    for (const which of ['on', 'off']) { expect(word('Market research', which).disabled).toBe(true); fireEvent.click(word('Market research', which)); }
    expect(onChange).not.toHaveBeenCalled();
    expect(state('Market research')).toEqual(['true', 'false']);
  });
});

test('a save that is refused puts the word back, and says so', async () => {
  h.save.mockRejectedValueOnce(new Error('refused'));
  render(<AccountEmailPreferencesSection />);
  await screen.findByRole('group', { name: 'Product updates' });
  fireEvent.click(word('Product updates', 'off'));
  expect(state('Product updates')).toEqual(['false', 'true']); // at once, as before
  expect((await screen.findByRole('alert')).textContent).not.toBe('');
  await waitFor(() => expect(state('Product updates')).toEqual(['true', 'false']));
});

test('"Do Not Track" has all three off, none of the six words can be pressed, and the note stands', async () => {
  dnt(true);
  render(<PrivacySettings />);
  for (const title of ['Product analytics', 'Forge research', 'Market research']) {
    expect(state(title), title).toEqual(['false', 'true']);
    expect([word(title, 'on').disabled, word(title, 'off').disabled], title).toEqual([true, true]);
  }
  expect(screen.getByText(/Your browser sends “Do Not Track”/)).toBeTruthy();
  await act(async () => { fireEvent.click(word('Market research', 'on')); });
  expect(h.push).not.toHaveBeenCalled();
});
