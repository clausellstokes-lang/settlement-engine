/** @vitest-environment jsdom */
/**
 * lookSiteIconWords.test.jsx (LOOK SITE 2, unit 2d): AN ICON-ALONE CONTROL PRINTS A WORD (the chair's ruling, T-42
 * point 4 (c)). The word is the shortest plain word its spoken name begins with; the spoken name is not changed by one
 * letter, so the word is always held in it. Each stands in the shared button's quiet form; handler, condition, place
 * and order unchanged.
 *
 * Here: the profile's name ("Edit", "Save", "Cancel"), the password's reveal on the sign-in's sheet and on the auth
 * pages' own field ("Show", "Hide"), and the sign-in's sheet's close ("Close"). The purchase's close is pinned in
 * lookSitePurchaseSheet.test.jsx; a Library row's "More" and the search's "Clear" in lookSiteLibraryList.test.jsx.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

import AccountProfileSection from '../../src/components/account/AccountProfileSection.jsx';
import { SheetInput } from '../../src/components/auth/sheetControls.jsx';
import { Input } from '../../src/components/auth/authUI.jsx';
import AuthModal from '../../src/components/AuthModal.jsx';
import { t } from '../../src/copy/index.js';
import { GOLD } from '../../src/components/theme.js';

afterEach(cleanup);

/** A colour as jsdom serializes it in an inline style. */
const asDrawn = (colour) => { const el = document.createElement('i'); el.style.color = colour; return el.style.color; };

/** A control that prints its word: the word visible, the spoken name the old one, no drawn icon, no glyph. */
function expectWord(button, word, name) {
  expect(button.getAttribute('aria-label') || button.textContent).toBe(name);
  expect(button.textContent.trim()).toBe(word);
  expect(name.startsWith(word), 'the word is held in the spoken name').toBe(true);
  expect(button.querySelector('svg'), 'no drawn icon').toBeNull();
  expect(button.className).toContain('sf-btn');
}

describe('the profile\'s name: Edit, Save, Cancel', () => {
  const props = {
    emailNotifications: false, setEmailNotifications: vi.fn(), modelPreference: '', setModelPreference: vi.fn(),
    nameInput: 'Aldric', setNameInput: vi.fn(), nameSaving: false, profileError: null, profileSaving: false,
    profileSaved: false, handleSaveProfilePreferences: vi.fn(),
  };
  const auth = { displayName: 'Aldric', user: { email: 'aldric@example.com' }, role: 'user' };

  test('at rest: "Edit", and its press opens the editor as before', () => {
    const setEditingName = vi.fn();
    render(<AccountProfileSection {...props} auth={auth} editingName={false} setEditingName={setEditingName} handleSaveName={vi.fn()} />);
    const edit = screen.getByRole('button', { name: 'Change display name' });
    expectWord(edit, 'Change', 'Change display name');
    fireEvent.click(edit);
    expect(setEditingName).toHaveBeenCalledWith(true);
  });

  test('editing: "Save" and "Cancel", each doing what it did', () => {
    const setEditingName = vi.fn();
    const handleSaveName = vi.fn();
    render(<AccountProfileSection {...props} auth={auth} editingName setEditingName={setEditingName} handleSaveName={handleSaveName} />);
    const save = screen.getByRole('button', { name: 'Save name' });
    const cancel = screen.getByRole('button', { name: 'Cancel editing' });
    expectWord(save, 'Save', 'Save name');
    expectWord(cancel, 'Cancel', 'Cancel editing');
    fireEvent.click(save);
    expect(handleSaveName).toHaveBeenCalledTimes(1);
    fireEvent.click(cancel);
    expect(setEditingName).toHaveBeenCalledWith(false);
  });
});

describe('the password\'s reveal: Show, Hide', () => {
  const faces = [
    ['the sign-in\'s sheet', (p) => <SheetInput {...p} />],
    ['the auth pages\' field', (p) => <Input {...p} />],
  ];
  for (const [name, draw] of faces) {
    test(name, () => {
      render(draw({ type: 'password', placeholder: 'Password', label: 'Password', value: 'hunter22', onChange: () => {} }));
      const show = screen.getByRole('button', { name: t('auth.password.show') });
      expectWord(show, 'Show', t('auth.password.show'));
      expect(show.getAttribute('aria-pressed')).toBe('false');
      expect(show.style.minHeight, 'the pressed area keeps the 44px target').toBe('44px');
      const field = screen.getByLabelText('Password', { selector: 'input' });
      expect(field.getAttribute('type')).toBe('password');
      fireEvent.click(show);
      const hide = screen.getByRole('button', { name: t('auth.password.hide') });
      expectWord(hide, 'Hide', t('auth.password.hide'));
      expect(hide.getAttribute('aria-pressed')).toBe('true');
      expect(field.getAttribute('type')).toBe('text');
    });
  }
});

describe('the sign-in\'s sheet: Close', () => {
  test('the close prints its word and closes', () => {
    const onClose = vi.fn();
    render(<AuthModal onClose={onClose} />);
    const dialog = screen.getByRole('dialog');
    const close = within(dialog).getByRole('button', { name: t('common.close') });
    expectWord(close, 'Close', t('common.close'));
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalled();
  });

  // MOVED BY FIXES 5, unit (SG) (the owner's word of about 18:16 UTC on 2026-12-19, "Also revert the sign in back to its boxes and
  // regular buttons. That is the only place it's allowed to be geometric"; the twenty-third chair's word of 18:47 UTC: "Close" in
  // its box): the close is a regular button in its box, in the band's gold, no underline; the target floor kept.
  test('the close is a regular button in its box, in the band\'s gold', () => {
    render(<AuthModal onClose={vi.fn()} />);
    const close = within(screen.getByRole('dialog')).getByRole('button', { name: t('common.close') });
    expect(close.style.border, 'its box: a line of the band\'s gold').toBe(`1px solid ${asDrawn(GOLD)}`);
    expect(close.style.textDecorationLine || close.style.textDecoration || '', 'no underline').not.toContain('underline'); // anchored: the style is read off the found close button, whose border is read above; no decoration at all is a pass
    expect(close.style.color, 'the band\'s own gold').toBe(asDrawn(GOLD));
    expect(Number.parseFloat(close.style.minHeight), 'the target floor kept').toBeGreaterThanOrEqual(40);
  });
});
