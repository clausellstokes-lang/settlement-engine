/** @vitest-environment jsdom */
/**
 * accountPublicName.test.jsx: A PERSON'S PUBLIC NAME (MEND 2 (M), HELD: who is shown).
 * Everyone goes by the unique public name, and no page showed a person their own or let them change it. It stands in Account,
 * Profile, in the display name's own form; the server's function is the one road a change takes, and its answers are read here in
 * the very words migration 075 raises.
 */
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const H = vi.hoisted(() => ({ row: /** @type {any} */ (null), readError: /** @type {any} */ (null), answer: /** @type {any} */ (null), calls: /** @type {any[]} */ ([]), reads: /** @type {any[]} */ ([]), me: 'me-1', wait: /** @type {Promise<void>|null} */ (null) }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: {
  from: (/** @type {string} */ t) => ({ select: (/** @type {string} */ c) => ({ eq: (/** @type {string} */ k, /** @type {any} */ v) => ({
    maybeSingle: async () => { H.reads.push([t, c, k, v]); await H.wait; return { data: H.row, error: H.readError }; } }) }) }),
  rpc: async (/** @type {string} */ fn, /** @type {any} */ args) => { H.calls.push([fn, args]); await H.wait; return H.answer; },
} }));
vi.mock('../../src/store/index.js', () => {
  const state = { get auth() { return { user: { id: H.me, email: 'me@example.test' }, avatarUrl: '' }; }, setAvatarUrl: () => {} };
  const useStore = (/** @type {any} */ sel) => sel(state);
  useStore.getState = () => state; useStore.subscribe = () => () => {};
  return { useStore };
});
import AccountIdentitySection from '../../src/components/account/AccountIdentitySection.jsx';

const SENTENCE = 'Anyone can see your public name: on your page in the Gallery, on what you share and on your comments. Your image stands beside it on the settlements you share in the Gallery. If yours is one of the first hundred accounts, both also stand on the page “The First Hundred”.';
const RULE = '3 to 24 letters, numbers or underscores. Links to your page under the old name stop leading to you.';
const SQL = readFileSync('supabase/migrations/075_account_identity_columns.sql', 'utf8');
const button = (/** @type {RegExp} */ name) => screen.getByRole('button', { name });
const field = () => screen.getByRole('textbox', { name: 'Public name' });
async function open() {
  render(<AccountIdentitySection />);
  fireEvent.click(await screen.findByRole('button', { name: /^Change/ }));
}
const saveAs = (/** @type {string} */ v) => { fireEvent.change(field(), { target: { value: v } }); fireEvent.click(button(/^Save/)); };

beforeEach(() => { Object.assign(H, { row: { external_name: 'QuietQuill418' }, readError: null, answer: { data: 'New_Name', error: null }, calls: [], reads: [], me: 'me-1', wait: null }); });
afterEach(cleanup);

describe('the public name in Account, Profile', () => {
  test('its label, the name and "Change", read from the person\'s own row, the sentence about it under it', async () => {
    const { container } = render(<AccountIdentitySection />);
    expect((await screen.findByText('QuietQuill418')).textContent).toBe('QuietQuill418');
    expect(H.reads).toEqual([['profiles', 'external_name', 'id', 'me-1']]);
    expect(button(/^Change/).textContent).toBe('Change');
    const text = container.textContent || '';
    expect(text.indexOf('Public name')).toBeGreaterThan(-1);
    expect(text.indexOf(SENTENCE)).toBeGreaterThan(text.indexOf('QuietQuill418'));
    expect(text).not.toContain(RULE); // anchored: the same text is found to hold "Public name" and its sentence above
  });

  test('"Change": the field, "Save", "Cancel" and the line; "Cancel" leaves everything as it was', async () => {
    await open();
    expect(/** @type {HTMLInputElement} */ (field()).value).toBe('QuietQuill418');
    expect(screen.getByText(RULE)).toBeTruthy();
    expect([button(/^Save/).textContent, button(/^Cancel/).textContent]).toEqual(['Save', 'Cancel']);
    fireEvent.change(field(), { target: { value: 'Other_One' } });
    fireEvent.click(button(/^Cancel/));
    expect(screen.getByText('QuietQuill418')).toBeTruthy();
    expect(H.calls).toEqual([]);
  });

  test('"Save" goes by the server\'s own function, and the page shows the name the server kept', async () => {
    await open();
    saveAs('  New_Name ');
    expect((await screen.findByText('New_Name')).textContent).toBe('New_Name');
    expect(H.calls).toEqual([['update_external_name', { new_name: 'New_Name' }]]);
    expect(screen.queryByText('QuietQuill418')).toBeNull(); // anchored: the new name is shown just above
    expect(screen.queryByRole('alert')).toBeNull(); // anchored: the same
  });

  for (const [raised, line] of [
    ['That name is taken', 'That name is taken. Choose another.'],
    ['That name is reserved', 'That name cannot be used. Choose another.'],
    ['Display author name may use only letters, numbers, and underscores', 'Use 3 to 24 letters, numbers or underscores.'],
    ['Display author name must be 3 to 24 characters', 'Use 3 to 24 letters, numbers or underscores.'],
    ['not authenticated', 'The name was not changed. Try again.'],
  ]) {
    test(`the server raises "${raised}": "${line}", and the old name stands`, async () => {
      expect(SQL, 'the server\'s own words').toContain(`raise exception '${raised}'`);
      H.answer = { data: null, error: { message: raised } };
      await open();
      saveAs('Some_Name');
      await waitFor(() => expect(screen.getByRole('alert').textContent).toBe(line));
      fireEvent.click(button(/^Cancel/));
      expect(screen.getByText('QuietQuill418')).toBeTruthy();
    });
  }

  for (const [typed, line] of [['ab', 'Use 3 to 24 letters, numbers or underscores.'], ['two words', 'Use 3 to 24 letters, numbers or underscores.'],
    ['x'.repeat(25), 'Use 3 to 24 letters, numbers or underscores.'], ['', 'Use 3 to 24 letters, numbers or underscores.'], ['big_shit', 'That name cannot be used. Choose another.']]) {
    test(`typed "${typed.slice(0, 9)}" (${typed.length}): refused before the server is asked`, async () => {
      await open();
      saveAs(typed);
      await waitFor(() => expect(screen.getByRole('alert').textContent).toBe(line));
      expect(H.calls).toEqual([]);
    });
  }

  test('another account signed in with the page left open never sees the former name', async () => {
    const { rerender, container } = render(<AccountIdentitySection />);
    await screen.findByText('QuietQuill418');
    let go = () => {};
    H.wait = new Promise((r) => { go = () => r(undefined); });
    H.me = 'me-2'; H.row = { external_name: 'AmberCairn900' };
    rerender(<AccountIdentitySection />);
    expect(container.textContent).not.toContain('QuietQuill418'); // anchored: it stood on the page just above
    expect(container.textContent).toContain(SENTENCE);
    go();
    expect(await screen.findByText('AmberCairn900')).toBeTruthy();
  });

  test('"Cancel" while a save is on its way: a refusal is not left under the closed form; a name that was changed is shown', async () => {
    for (const [answer, name] of /** @type {[any, string][]} */ ([[{ data: null, error: { message: 'That name is taken' } }, 'QuietQuill418'], [{ data: 'Some_Name', error: null }, 'Some_Name']])) {
      H.wait = null; H.answer = answer;
      await open();
      let go = () => {};
      H.wait = new Promise((r) => { go = () => r(undefined); });
      saveAs('Some_Name');
      fireEvent.click(button(/^Cancel/));
      go();
      await waitFor(() => expect(screen.getByText(name)).toBeTruthy());
      await new Promise((r) => { setTimeout(r, 20); });
      expect(screen.queryByRole('alert'), name).toBeNull(); // anchored: the name stands on the page just above
      cleanup();
    }
  });

  test('where the name cannot be read nothing of it is drawn, and the rest of the block stands', async () => {
    H.row = null; H.readError = { message: 'no' };
    const { container } = render(<AccountIdentitySection />);
    await waitFor(() => expect(H.reads).toHaveLength(1));
    expect(container.textContent).toContain(SENTENCE);
    expect(screen.queryByRole('button', { name: /^Change/ })).toBeNull(); // anchored: the block's sentence is drawn just above
  });
});
