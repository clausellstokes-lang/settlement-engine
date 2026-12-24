/** @vitest-environment jsdom */
/**
 * firstHundredPage.test.jsx: the First Hundred drawn from the server's roll (HUNDRED 1, the owner's order of 2026-12-21:
 * "For the first 100 it requires them to sign in." and "And it shows the avatars and names.").
 *
 * The read (migration 230, first_hundred_roll) is mocked at the supabase client; the page's own reader
 * (src/lib/firstHundredRoll.js) and the avatar primitive run as they are. What is held:
 *   - signed out and no one shown: the one way onward is "Sign in", and it opens the sign-in (the top bar's way,
 *     setAuthModalOpen(true));
 *   - signed in and no one shown: "Forge your first settlement" stays, to Create;
 *   - shown holders are drawn by public name with their image, the letter circle for a holder with none;
 *   - a holder the server does not serve as shown is never drawn;
 *   - a failed read draws neither the roll nor the count, and says "The roll did not load. Reload the page.";
 *   - the count of places held is the server's.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const rpc = vi.fn();
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    rpc: (...args) => rpc(...args),
    storage: { from: () => ({ getPublicUrl: (p) => ({ data: { publicUrl: `https://p.test/avatars/${p}` } }) }) },
  },
}));

// The store, as the page reads it: the caller's tier and the top bar's way of opening the sign-in.
const setAuthModalOpen = vi.fn();
const storeState = { auth: { tier: 'anon' }, setAuthModalOpen: (...a) => setAuthModalOpen(...a) };
vi.mock('../../src/store/index.js', () => ({ useStore: (sel) => sel(storeState) }));

const KEY = '0f0f0f0f-1111-2222-3333-444455556666';
const PICTURE = `${KEY}/0123456789abcdef.webp`;
const ROLL = {
  taken: 4,
  holder: false,
  shown: [
    { name: 'Ada of the Marches', avatar: PICTURE, mine: false },
    { name: 'Brannoc', avatar: null, mine: false },
    { name: 'Cerys Vale', avatar: PICTURE, mine: false },
  ],
};

afterEach(() => { cleanup(); rpc.mockReset(); setAuthModalOpen.mockReset(); });
beforeEach(() => { rpc.mockResolvedValue({ data: ROLL, error: null }); });

async function renderPage({ signedIn = false } = {}) {
  const { default: FirstHundredPage } = await import('../../src/components/founders/FirstHundredPage.jsx');
  storeState.auth = { tier: signedIn ? 'free' : 'anon' };
  const onNavigate = vi.fn();
  const view = render(<FirstHundredPage onNavigate={onNavigate} />);
  await waitFor(() => expect(rpc).toHaveBeenCalledWith('first_hundred_roll'));
  await waitFor(() => expect(view.container.textContent).toMatch(/places held|No one is named yet\.|did not load/));
  return { ...view, onNavigate };
}

describe('the First Hundred page, from the server\'s roll', () => {
  test('the dedication is the order\'s sentence', async () => {
    const { container } = await renderPage();
    expect(container.textContent).toContain('A place here is a thank-you to the first hundred people to sign in to SettlementForge. It grants no chair and no plan. When the roll is full, it closes.');
  });

  test('signed out, no one shown: the one way onward is Sign in, and it opens the sign-in', async () => {
    rpc.mockResolvedValue({ data: { taken: 2, holder: false, shown: [] }, error: null });
    const { container, onNavigate } = await renderPage({ signedIn: false });
    const notice = container.querySelector('.sg .sg-notice');
    expect(notice?.textContent).toContain('No one is named yet.');
    const buttons = notice.querySelectorAll('.sg-actions button');
    expect(buttons.length).toBe(1);
    expect(buttons[0].textContent).toBe('Sign in');
    fireEvent.click(buttons[0]);
    expect(setAuthModalOpen).toHaveBeenCalledTimes(1);
    expect(setAuthModalOpen).toHaveBeenCalledWith(true);
    expect(onNavigate).not.toHaveBeenCalled();
  });

  test('signed in, no one shown: the one way onward is Go to Forge', async () => {
    rpc.mockResolvedValue({ data: { taken: 2, holder: true, shown: [] }, error: null });
    const { container, onNavigate } = await renderPage({ signedIn: true });
    const buttons = container.querySelectorAll('.sg .sg-notice .sg-actions button');
    expect(buttons.length).toBe(1);
    expect(buttons[0].textContent).toBe('Go to Forge');
    fireEvent.click(buttons[0]);
    expect(onNavigate).toHaveBeenCalledWith('generate');
    expect(setAuthModalOpen).not.toHaveBeenCalled();
  });

  test('shown holders are drawn in order, by public name, with the image beside it (the letter circle when none)', async () => {
    const { container } = await renderPage();
    expect(container.querySelector('.sg .sg-roll-group')?.textContent).toBe('4 of 100 places held');
    const rows = [...container.querySelectorAll('.sg ul.sg-roll > li')];
    expect(rows.map((li) => li.textContent)).toEqual(['Ada of the Marches', 'BrannocB', 'Cerys Vale']);
    const img = rows[0].querySelector('img[data-testid="public-avatar-image"]');
    expect(img?.getAttribute('src')).toBe(`https://p.test/avatars/${KEY}/0123456789abcdef-128.webp`);
    expect(img?.getAttribute('alt')).toBe('Ada of the Marches');
    expect(rows[1].querySelector('img')).toBeNull();
    expect(rows[1].querySelector('[data-testid="public-avatar-letter"]')?.textContent).toBe('B');
    expect(container.querySelectorAll('.sg-notice').length).toBe(0);
  });

  test('a holder not served as shown is never drawn, and a served row with no public name is not drawn', async () => {
    rpc.mockResolvedValue({ data: { ...ROLL, shown: [...ROLL.shown, { name: '   ', avatar: PICTURE, mine: true }] }, error: null });
    const { container } = await renderPage();
    const rows = container.querySelectorAll('.sg ul.sg-roll > li');
    expect(rows.length).toBe(3);
    expect(container.querySelector('.sg .sg-roll-group')?.textContent).toBe('4 of 100 places held');
  });

  test('the count of places held is the server\'s, said once', async () => {
    const { container } = await renderPage();
    // RE-AIMED (MAKERS 1, (Q), the chair's word: the closing line's sentence, the owner's no-switch roll)
    expect(container.textContent).toContain('The roll shows each person’s public name and picture, and nothing else of their account.');
    // RE-AIMED (NEW WORDS 2, rows 32, 33): the places are counted over the roll, by the server's count, and nowhere again
    expect(container.querySelector('.sg .sg-roll-group')?.textContent).toBe('4 of 100 places held');
    // anchored: the closing line and the count are asserted on the same page just above
    expect(container.textContent).not.toContain('remaining');
  });

  test('a failed read: neither the roll nor the count, and the page says the roll did not load', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'function does not exist' } });
    const { container } = await renderPage();
    expect(container.textContent).toContain('The roll did not load. Reload the page.');
    expect(container.querySelectorAll('.sg-roll').length).toBe(0);
    expect(container.querySelectorAll('.sg-roll-group').length).toBe(0);
    expect(container.textContent).not.toContain('Places remaining'); // anchored: the same text is found to hold the failed-roll line above
    expect(container.textContent).not.toContain('No one is named yet.'); // anchored: the same text is found to hold the failed-roll line above
    expect(container.querySelectorAll('.sg button').length).toBe(0);
  });
});
