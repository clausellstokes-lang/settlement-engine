/** @vitest-environment jsdom */
/**
 * chairPlateInPlace.test.jsx: POP-UPS 9, MONEY $2 (the owner's order of 13:01:52 UTC on 2026-12-20: the sign-in is the one
 * pop-up the site keeps). A founder's plate pressed in the Hall unfolds the plate's words UNDER THE ROLL, IN THE PAGE'S FLOW,
 * word for word: no right-side panel, no dimmed ground (and with it no "Close this founder's plate"), no dialog. Its "Close"
 * stays; Close and Escape inside fold it, and the mark goes back to the plate pressed.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => ({
  useStore: (selector) => selector({ auth: { user: null }, isFounder: () => false }),
}));
vi.mock('../../src/lib/supabase.js', () => ({
  supabase: { rpc: async () => ({ data: null, error: new Error('undeployed') }), from: () => ({}) },
  isConfigured: false,
}));

import FoundersHallPage from '../../src/components/founders/FoundersHallPage.jsx';
import * as hall from '../../src/lib/foundersHall.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

async function openPlate() {
  vi.spyOn(hall, 'fetchFounderChairs').mockResolvedValue([{ chair: 9, displayName: 'Elodie', bio: 'Keeps small towns and long winters.', seatedAt: '2026-01-01' }]);
  render(<FoundersHallPage onNavigate={() => {}} />);
  await act(async () => { await Promise.resolve(); });
  await waitFor(() => expect(screen.getAllByRole('listitem').length).toBe(1));
  const plate = screen.getByRole('button', { name: /Elodie/ });
  plate.focus();
  fireEvent.click(plate);
  return plate;
}

describe('MONEY $2: the founder\'s plate unfolds in the page\'s flow', () => {
  test('no panel, ground or dialog: the plate\'s words under the roll, word for word, its Close kept', async () => {
    await openPlate();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Close this founder\'s plate' })).toBeNull();
    const part = screen.getByRole('region', { name: 'Elodie' });
    expect(part.getAttribute('aria-modal')).toBeNull();
    // in the page's flow, after the roll
    const roll = document.querySelector('.sg-roll');
    expect(roll.compareDocumentPosition(part) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(part.closest('.sg-sheet')).toBeTruthy();
    expect(part.style.position).not.toBe('fixed');
    // word for word
    for (const words of ['Chair IX', 'Elodie', 'Keeps small towns and long winters.']) {
      expect(part.textContent).toContain(words);
    }
    // anchored: the plate's words are asserted on the same part just above (NEW WORDS 2, row 30: the consent line went)
    expect(part.textContent).not.toMatch(/consent/i);
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
  });

  test('Close folds it and the mark goes back to the plate', async () => {
    const plate = await openPlate();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('region', { name: 'Elodie' })).toBeNull();
    expect(document.activeElement).toBe(plate);
  });

  test('Escape inside folds it and the mark goes back to the plate', async () => {
    const plate = await openPlate();
    const part = screen.getByRole('region', { name: 'Elodie' });
    fireEvent.keyDown(part, { key: 'Escape' });
    expect(screen.queryByRole('region', { name: 'Elodie' })).toBeNull();
    expect(document.activeElement).toBe(plate);
  });

  // (f1), POP-UPS 10 (the second reader's finding on $2): plate A open, plate B pressed while A's part stands; folding
  // returns the mark to B, the plate last pressed, not to A.
  test('a second plate pressed while the first stands: folding returns the mark to the second', async () => {
    vi.spyOn(hall, 'fetchFounderChairs').mockResolvedValue([
      { chair: 9, displayName: 'Elodie', bio: 'Keeps small towns and long winters.', seatedAt: '2026-01-01' },
      { chair: 4, displayName: 'Marten', bio: 'Draws coasts.', seatedAt: '2026-01-01' },
    ]);
    render(<FoundersHallPage onNavigate={() => {}} />);
    await act(async () => { await Promise.resolve(); });
    await waitFor(() => expect(screen.getAllByRole('listitem').length).toBe(2));
    const a = screen.getByRole('button', { name: /Elodie/ });
    a.focus();
    fireEvent.click(a);
    expect(screen.getByRole('region', { name: 'Elodie' })).toBeTruthy();
    const b = screen.getByRole('button', { name: /Marten/ });
    b.focus();
    fireEvent.click(b);
    expect(screen.getByRole('region', { name: 'Marten' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('region', { name: 'Marten' })).toBeNull();
    expect(document.activeElement).toBe(b);
  });
});
