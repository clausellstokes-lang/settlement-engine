/** @vitest-environment jsdom */
/**
 * firstHundredToggle.test.jsx: the Account page's First Hundred switch (HUNDRED 1, the owner's order of 2026-12-21; migration
 * 230). In the form of FounderCreditToggle, held the same way (tests/ui/foundersRoll.test.jsx):
 *   - shown ONLY to an account that holds a place (the server's first_hundred_roll answers holder: true);
 *   - its words are the order's, and it is off until the holder turns it on; turning it calls the holder-gated setter;
 *   - DORMANT-SAFE: it hides itself when the read, the column or the setter is undeployed.
 */
import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';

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

afterEach(cleanup);

async function importToggle() { return (await import('../../src/components/account/FirstHundredToggle.jsx')).default; }
const roll = (holder) => ({ data: { taken: 3, holder, shown: [] }, error: null });

describe('FirstHundredToggle: holder-only, dormant-safe', () => {
  beforeEach(() => {
    rpc.mockReset(); getUser.mockReset(); maybeSingle.mockReset();
    getUser.mockResolvedValue({ data: { user: { id: 'u1' } } });
  });

  test('renders NOTHING for an account that holds no place', async () => {
    rpc.mockResolvedValue(roll(false));
    maybeSingle.mockResolvedValue({ data: { first_hundred_shown: false }, error: null });
    const Toggle = await importToggle();
    const { container } = render(<Toggle />);
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('first_hundred_roll'));
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(container.textContent).toBe('');
  });

  test('a holder sees the switch in the order\'s words, off; turning it on calls the setter', async () => {
    rpc.mockImplementation(async (name) => (name === 'first_hundred_roll' ? roll(true) : { error: null }));
    maybeSingle.mockResolvedValue({ data: { first_hundred_shown: false }, error: null });
    const Toggle = await importToggle();
    const { container } = render(<Toggle />);
    const box = await screen.findByRole('checkbox', { name: 'Show my name and image on the First Hundred' });
    expect(box.checked).toBe(false);
    expect(container.textContent).toBe('Show my name and image on the First HundredYour public name and image appear on the First Hundred page.');
    fireEvent.click(box);
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('set_first_hundred_shown', { p_shown: true }));
    await waitFor(() => expect(screen.getByRole('checkbox').checked).toBe(true));
  });

  test('hides itself when the read is undeployed (feature-detect on error)', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'function first_hundred_roll does not exist' } });
    const Toggle = await importToggle();
    const { container } = render(<Toggle />);
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('first_hundred_roll'));
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(container.textContent).toBe('');
  });

  test('hides itself when the column is undeployed (feature-detect on error)', async () => {
    rpc.mockResolvedValue(roll(true));
    maybeSingle.mockResolvedValue({ data: null, error: { message: 'column "first_hundred_shown" does not exist' } });
    const Toggle = await importToggle();
    const { container } = render(<Toggle />);
    await waitFor(() => expect(maybeSingle).toHaveBeenCalled());
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(container.textContent).toBe('');
  });

  test('hides itself when the setter is undeployed', async () => {
    rpc.mockImplementation(async (name) => (name === 'first_hundred_roll' ? roll(true) : { error: { message: 'function does not exist' } }));
    maybeSingle.mockResolvedValue({ data: { first_hundred_shown: false }, error: null });
    const Toggle = await importToggle();
    const { container } = render(<Toggle />);
    fireEvent.click(await screen.findByRole('checkbox'));
    await waitFor(() => expect(screen.queryByRole('checkbox')).toBeNull());
    expect(container.textContent).toBe('');
  });
});
