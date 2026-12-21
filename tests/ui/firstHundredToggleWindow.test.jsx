/** @vitest-environment jsdom */
/**
 * firstHundredToggleWindow.test.jsx: the Account page's First Hundred switch once the window is over (the owner,
 * 2026-12-21: "First 100 will only show for the first six months"; HUNDRED 2 of the twenty-fifth chair, unit (c)).
 *
 * Outside the window the roll is never read and the switch is:
 *   - not drawn for a holder whose choice is off;
 *   - STILL drawn, words unchanged, for a holder whose choice is on, so a person who is shown can always turn it off;
 *   - gone once turned off.
 * Inside the window (no value, or a launch date whose window is open) nothing changes: the roll is read and a holder
 * sees the switch off, as tests/ui/firstHundredToggle.test.jsx holds.
 * (c2, the chair's ruling): a turn-off the server refuses keeps the switch drawn, its state unchanged, with the line
 * "That change could not be saved. Try again." under it, inside and outside the window alike.
 */
import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor, act } from '@testing-library/react';

const rpc = vi.fn();
const getUser = vi.fn();
const maybeSingle = vi.fn();

vi.mock('../../src/lib/supabase.js', () => ({
  supabase: {
    rpc: (...a) => rpc(...a),
    auth: { getUser: () => getUser() },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => maybeSingle() }) }) }),
  },
}));

const OVER = '2020-01-01';
const WORDS = 'Show my name and image on the First HundredYour public name and image appear on the First Hundred page.';
const rollReads = () => rpc.mock.calls.filter(([name]) => name === 'first_hundred_roll').length;
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 20)); });

async function importToggle() { return (await import('../../src/components/account/FirstHundredToggle.jsx')).default; }

beforeEach(() => {
  rpc.mockReset(); getUser.mockReset(); maybeSingle.mockReset();
  getUser.mockResolvedValue({ data: { user: { id: 'u1' } } });
  rpc.mockImplementation(async (name) => (name === 'first_hundred_roll'
    ? { data: { taken: 3, holder: true, shown: [] }, error: null }
    : { error: null }));
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

describe('outside the window', () => {
  test('a holder whose choice is off: the switch is not drawn and the roll is not read', async () => {
    vi.stubEnv('VITE_LAUNCHED_ON', OVER);
    maybeSingle.mockResolvedValue({ data: { first_hundred_shown: false }, error: null });
    const Toggle = await importToggle();
    const { container } = render(<Toggle />);
    await waitFor(() => expect(maybeSingle).toHaveBeenCalled());
    await settle();
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(container.textContent).toBe('');
    expect(rollReads()).toBe(0);
  });

  test('a holder whose choice is on: drawn in the same words, on, and it turns off; the roll is not read', async () => {
    vi.stubEnv('VITE_LAUNCHED_ON', OVER);
    maybeSingle.mockResolvedValue({ data: { first_hundred_shown: true }, error: null });
    const Toggle = await importToggle();
    const { container } = render(<Toggle />);
    const box = await screen.findByRole('checkbox', { name: 'Show my name and image on the First Hundred' });
    expect(box.checked).toBe(true);
    expect(container.textContent).toBe(WORDS);
    fireEvent.click(box);
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('set_first_hundred_shown', { p_shown: false }));
    expect(rollReads()).toBe(0);
  });

  test('once turned off it is gone', async () => {
    vi.stubEnv('VITE_LAUNCHED_ON', OVER);
    maybeSingle.mockResolvedValue({ data: { first_hundred_shown: true }, error: null });
    const Toggle = await importToggle();
    const { container } = render(<Toggle />);
    fireEvent.click(await screen.findByRole('checkbox'));
    await waitFor(() => expect(screen.queryByRole('checkbox')).toBeNull());
    expect(container.textContent).toBe('');
    expect(rollReads()).toBe(0);
  });
});

describe('inside the window nothing changes', () => {
  for (const [label, value] of [['no value', undefined], ['a launch date whose window is open', '2999-01-01']]) {
    test(`${label}: the roll is read and a holder whose choice is off sees the switch, off`, async () => {
      if (value) vi.stubEnv('VITE_LAUNCHED_ON', value);
      maybeSingle.mockResolvedValue({ data: { first_hundred_shown: false }, error: null });
      const Toggle = await importToggle();
      const { container } = render(<Toggle />);
      const box = await screen.findByRole('checkbox', { name: 'Show my name and image on the First Hundred' });
      expect(box.checked).toBe(false);
      expect(container.textContent).toBe(WORDS);
      expect(rollReads()).toBe(1);
      fireEvent.click(box);
      await waitFor(() => expect(screen.getByRole('checkbox').checked).toBe(true));
      fireEvent.click(screen.getByRole('checkbox'));
      await waitFor(() => expect(screen.getByRole('checkbox').checked).toBe(false));
    });
  }
});

describe('(c2) a refused turn-off keeps the switch drawn, unchanged, with the failure line', () => {
  for (const [label, value] of [['outside the window', OVER], ['inside the window', undefined]]) {
    test(label, async () => {
      if (value) vi.stubEnv('VITE_LAUNCHED_ON', value);
      rpc.mockImplementation(async (name) => (name === 'first_hundred_roll'
        ? { data: { taken: 3, holder: true, shown: [] }, error: null }
        : { error: { message: 'refused' } }));
      maybeSingle.mockResolvedValue({ data: { first_hundred_shown: true }, error: null });
      const Toggle = await importToggle();
      const { container } = render(<Toggle />);
      fireEvent.click(await screen.findByRole('checkbox', { name: 'Show my name and image on the First Hundred' }));
      await waitFor(() => expect(rpc).toHaveBeenCalledWith('set_first_hundred_shown', { p_shown: false }));
      await settle();
      const box = screen.getByRole('checkbox', { name: 'Show my name and image on the First Hundred' });
      expect(box.checked).toBe(true);
      expect(box.disabled).toBe(false);
      expect(container.textContent).toBe(`${WORDS}That change could not be saved. Try again.`);
    });
  }
});

describe('(c2) the failure line clears at the next press', () => {
  test('inside the window: a refused turn-off, then a successful one: the line is gone and the switch shows off', async () => {
    let refuse = true;
    rpc.mockImplementation(async (name) => {
      if (name === 'first_hundred_roll') return { data: { taken: 3, holder: true, shown: [] }, error: null };
      if (refuse) { refuse = false; return { error: { message: 'refused' } }; }
      return { error: null };
    });
    maybeSingle.mockResolvedValue({ data: { first_hundred_shown: true }, error: null });
    const Toggle = await importToggle();
    const { container } = render(<Toggle />);
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Show my name and image on the First Hundred' }));
    await waitFor(() => expect(container.textContent).toBe(`${WORDS}That change could not be saved. Try again.`));
    expect(screen.getByRole('checkbox').checked).toBe(true);
    fireEvent.click(screen.getByRole('checkbox'));
    await waitFor(() => expect(screen.getByRole('checkbox').checked).toBe(false));
    expect(container.textContent).toBe(WORDS);
  });
});
