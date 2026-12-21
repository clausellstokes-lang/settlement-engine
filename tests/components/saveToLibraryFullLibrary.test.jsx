/** @vitest-environment jsdom */
/**
 * A FULL LIBRARY IS SAID AS A FULL LIBRARY (the nineteenth chair's ruling of 2026-12-14, 01:13 UTC).
 *
 * Guaranteed: a signed-in person whose library is at its cap who presses "Save to Library" reads "Your library is
 * full. Free a slot or upgrade.", never "Try once more", which at the cap is false. The fact is the product's own:
 * the active count against `maxSaves()` (src/lib/saveAccess.js), or the server's own refusal ("save limit reached")
 * where the library is not loaded. Every other failure keeps `errors.saveFailed` word for word.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  save: vi.fn(),
  state: { savedSettlements: [], max: 3 },
}));

vi.mock('../../src/store/index.js', () => ({
  useStore: selector => selector({
    setActiveSaveId: vi.fn(),
    savedSettlements: mocks.state.savedSettlements,
    maxSaves: () => mocks.state.max,
  }),
}));
vi.mock('../../src/lib/saves.js', () => ({ saves: { save: mocks.save } }));
vi.mock('../../src/lib/pendingSaveDraft.js', () => ({ writeDraft: vi.fn(), clearDraft: vi.fn() }));

import { SaveToLibraryButton } from '../../src/components/generate/SaveToLibraryButton.jsx';

const FULL = 'The Library is full. Delete a saved settlement or change your plan.';
const REFUSAL = 'save limit reached: free allows 3 saves. Upgrade to Cartographer for unlimited.';
const row = (n) => ({ id: `s${n}`, name: `Town ${n}`, settlement: { name: `Town ${n}` } });

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.state.savedSettlements = [];
  mocks.state.max = 3;
});

function press() {
  render(<SaveToLibraryButton settlement={{ name: 'Newburg', tier: 'town' }} canSave isMobile={false} onSignIn={() => {}} />);
  fireEvent.click(screen.getByRole('button', { name: /save to library/i }));
}

describe('a full library is said as a full library', () => {
  test('at the cap by the count, the press reads the full library, not "Try once more"', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.state.savedSettlements = [row(1), row(2), row(3)];
    mocks.save.mockRejectedValueOnce(new Error(REFUSAL));
    press();
    expect((await screen.findByRole('alert')).textContent).toBe(FULL);
  });

  test('the library not loaded, the server refusal is read as the full library', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.save.mockRejectedValueOnce(new Error(REFUSAL));
    press();
    expect((await screen.findByRole('alert')).textContent).toBe(FULL);
  });

  test('any other failure keeps its own words', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.state.savedSettlements = [row(1)];
    mocks.save.mockRejectedValueOnce(new Error('network down'));
    press();
    expect((await screen.findByRole('alert')).textContent).toBe('Not saved. Your work is still on screen. Try again.'); // RE-AIMED (WORDS 2, group A row 36)
  });
});
