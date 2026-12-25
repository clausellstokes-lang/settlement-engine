/** @vitest-environment jsdom */
/**
 * firstHundredToggle.test.jsx: THE ACCOUNT PAGE DRAWS NO FIRST HUNDRED SWITCH (RE-AIMED: MAKERS 1, THE CHAIR'S NAMED CHANGE, the
 * owner's word of 2026-12-21: no show-me switch; the roll draws every active holder with a public name). Each row is one of
 * this file's cases before the change, with its own setup (the holder or not, what the read and the profile answer); each
 * asserts that the Account page's Profile section draws no First Hundred switch and none of its words. The steps that pressed
 * the switch went with it.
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

afterEach(() => { cleanup(); vi.clearAllMocks(); });

const roll = (holder) => ({ data: { taken: 3, holder, shown: [] }, error: null });
const PROPS = {
  emailNotifications: false, setEmailNotifications: vi.fn(), modelPreference: '', setModelPreference: vi.fn(),
  editingName: false, setEditingName: vi.fn(), nameInput: '', setNameInput: vi.fn(), nameSaving: false, handleSaveName: vi.fn(),
  profileError: null, profileSaving: false, profileSaved: false, handleSaveProfilePreferences: vi.fn(),
  auth: { displayName: 'Aldric', user: { id: 'u1', email: 'aldric@example.com' }, role: 'user', avatarUrl: '' },
};
const WORDS = /Show my name and image on the First Hundred|appear on the First Hundred page|That change was not saved/;

const ROWS = [
  ['an account that holds no place', () => { rpc.mockResolvedValue(roll(false)); maybeSingle.mockResolvedValue({ data: { first_hundred_shown: false }, error: null }); }],
  ['a holder, its choice off', () => { rpc.mockImplementation(async (name) => (name === 'first_hundred_roll' ? roll(true) : { error: null })); maybeSingle.mockResolvedValue({ data: { first_hundred_shown: false }, error: null }); }],
  ['the read undeployed', () => { rpc.mockResolvedValue({ data: null, error: { message: 'function first_hundred_roll does not exist' } }); }],
  ['the column undeployed', () => { rpc.mockResolvedValue(roll(true)); maybeSingle.mockResolvedValue({ data: null, error: { message: 'column "first_hundred_shown" does not exist' } }); }],
  ['the setter undeployed', () => { rpc.mockImplementation(async (name) => (name === 'first_hundred_roll' ? roll(true) : { error: { message: 'function does not exist' } })); maybeSingle.mockResolvedValue({ data: { first_hundred_shown: false }, error: null }); }],
];

describe('the Account page draws no First Hundred switch', () => {
  for (const [label, setup] of ROWS) {
    test(label, async () => {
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
