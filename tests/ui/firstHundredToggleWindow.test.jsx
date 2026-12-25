/** @vitest-environment jsdom */
/**
 * firstHundredToggleWindow.test.jsx: THE ACCOUNT PAGE DRAWS NO FIRST HUNDRED SWITCH, INSIDE OR OUTSIDE THE WINDOW (RE-AIMED: MAKERS
 * 1, THE CHAIR'S NAMED CHANGE, the owner's word of 2026-12-21: no show-me switch). Each row is one of this file's cases before
 * the change, with its own setup (inside or outside the six months, the holder's choice as the profile answered, what the
 * setter answered); each asserts that the Account page's Profile section draws no First Hundred switch and none of its words.
 * The steps that pressed the switch went with it.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';

const rpc = vi.fn();
const getUser = vi.fn();
const maybeSingle = vi.fn();

vi.mock('../../src/lib/supabase.js', () => ({
  supabase: {
    rpc: (...a) => rpc(...a),
    auth: { getUser: () => getUser() },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => maybeSingle() }) }) }),
  },
  isConfigured: true,
}));

afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllEnvs(); });

const OVER = '2020-01-01';
const holderRoll = { data: { taken: 3, holder: true, shown: [] }, error: null };
const PROPS = {
  emailNotifications: false, setEmailNotifications: vi.fn(), modelPreference: '', setModelPreference: vi.fn(),
  editingName: false, setEditingName: vi.fn(), nameInput: '', setNameInput: vi.fn(), nameSaving: false, handleSaveName: vi.fn(),
  profileError: null, profileSaving: false, profileSaved: false, handleSaveProfilePreferences: vi.fn(),
  auth: { displayName: 'Aldric', user: { id: 'u1', email: 'aldric@example.com' }, role: 'user', avatarUrl: '' },
};
const WORDS = /Show my name and image on the First Hundred|appear on the First Hundred page|That change was not saved/;
const choice = (on) => maybeSingle.mockResolvedValue({ data: { first_hundred_shown: on }, error: null });
const setterOk = () => rpc.mockImplementation(async (name) => (name === 'first_hundred_roll' ? holderRoll : { error: null }));
const setterRefuses = () => rpc.mockImplementation(async (name) => (name === 'first_hundred_roll' ? holderRoll : { error: { message: 'refused' } }));

/** [the old case, the launch day (or none), the setup] */
const ROWS = [
  ['outside the window: a holder whose choice is off', OVER, () => { setterOk(); choice(false); }],
  ['outside the window: a holder whose choice is on', OVER, () => { setterOk(); choice(true); }],
  ['outside the window: once turned off (the choice on, the setter answering)', OVER, () => { setterOk(); choice(true); }],
  ['inside the window, no value: a holder whose choice is off', undefined, () => { setterOk(); choice(false); }],
  ['inside the window, a launch date whose window is open: a holder whose choice is off', '2999-01-01', () => { setterOk(); choice(false); }],
  ['(c2) outside the window: a refused turn-off (the choice on, the setter refusing)', OVER, () => { setterRefuses(); choice(true); }],
  ['(c2) inside the window: a refused turn-off (the choice on, the setter refusing)', undefined, () => { setterRefuses(); choice(true); }],
  ['(c2) inside the window: a refused turn-off then a successful one (the choice on)', undefined, () => {
    let refuse = true;
    rpc.mockImplementation(async (name) => {
      if (name === 'first_hundred_roll') return holderRoll;
      if (refuse) { refuse = false; return { error: { message: 'refused' } }; }
      return { error: null };
    });
    choice(true);
  }],
];

describe('the Account page draws no First Hundred switch, inside or outside the window', () => {
  for (const [label, launchedOn, setup] of ROWS) {
    test(label, async () => {
      if (launchedOn) vi.stubEnv('VITE_LAUNCHED_ON', launchedOn);
      getUser.mockResolvedValue({ data: { user: { id: 'u1' } } });
      setup();
      const { default: AccountProfileSection } = await import('../../src/components/account/AccountProfileSection.jsx');
      const { container } = render(<AccountProfileSection {...PROPS} />);
      await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
      expect(container.textContent).toContain('Profile');
      expect(screen.queryByRole('checkbox', { name: /First Hundred/ })).toBeNull(); // anchored: the section is drawn above
      expect(screen.queryByRole('group', { name: /First Hundred/ })).toBeNull(); // anchored: the same; a setting is a group of two words since 2026-12-25
      expect(container.textContent).not.toMatch(WORDS); // anchored: as above
    });
  }
});
