/** @vitest-environment jsdom */
/**
 * accountShareTakeDownImport.test.jsx — the take-down's removal when the gallery's module cannot
 * be loaded (src/components/account/AccountShareTakeDown.jsx; the chair's ruling T-14, point 3).
 *
 * The take-down imports `src/lib/gallery.js` (for `unshareMap`) when the person first confirms a
 * removal, so that opening the Account page loads none of the gallery's reading code (T-4 (a)).
 * That import can fail, as a chunk that cannot be fetched after a new deploy does.
 *
 * GUARANTEED (W-140 (B), W-150: a take-down that fails says so and shows nothing as done): when
 * the import rejects, the person sees the take-down's own failure sentence (the one a failed call
 * shows; no new sentence), the row stays with its question open, nothing is said as removed and
 * no call is made; a second try whose import succeeds takes the listing down.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { ACCOUNT_SHARES as copy, controlLabel, removeQuestion } from '../../src/copy/accountShares.js';

const H = vi.hoisted(() => ({
  failImports: 0,
  importAttempts: 0,
  unshareMap: null,
  revokeMapUnlisted: null,
}));

vi.mock('../../src/lib/galleryUnlisted.js', () => ({
  fetchMyListedMaps: () => Promise.resolve([
    { id: 'm-1', name: 'The Ashen March', shareKind: 'map_with_campaign', publishedAt: '2026-12-01' },
  ]),
  fetchMyUnlistedMaps: () => Promise.resolve([
    { id: 'm-2', slug: 'secret-two', name: 'Saltreach', shareKind: 'map', unlisted: true },
  ]),
  revokeMapUnlisted: (...args) => H.revokeMapUnlisted(...args),
}));

// The gallery's module: its loading fails while `failImports` is above zero.
vi.mock('../../src/lib/gallery.js', () => {
  H.importAttempts += 1;
  if (H.failImports > 0) {
    H.failImports -= 1;
    throw new Error('Failed to fetch dynamically imported module');
  }
  return { unshareMap: (...args) => H.unshareMap(...args) };
});

import AccountShareTakeDown from '../../src/components/account/AccountShareTakeDown.jsx';

const row = (id) => document.querySelector(`[data-share-row="${id}"]`);

beforeEach(() => {
  H.failImports = 0;
  H.importAttempts = 0;
  H.unshareMap = vi.fn(() => Promise.resolve());
  H.revokeMapUnlisted = vi.fn(() => Promise.resolve());
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('the take-down when the gallery\'s module cannot be loaded', () => {
  test('a failed import says the take-down\'s own failure, keeps the row, makes no call; a second try removes it', async () => {
    H.failImports = 1;
    const { container } = render(<AccountShareTakeDown userId="u1" />);
    fireEvent.click(await screen.findByRole('button', { name: controlLabel(copy.removeControl, 'The Ashen March') }));
    fireEvent.click(within(row('m-1')).getByRole('button', { name: copy.removeConfirm }));
    expect((await screen.findByRole('alert')).textContent).toBe(copy.removeFailed);
    expect(H.importAttempts).toBe(1);
    expect(within(row('m-1')).getByText(removeQuestion('The Ashen March'))).toBeTruthy();
    expect(container.querySelectorAll('[data-share-row]')).toHaveLength(2);
    expect(screen.getByRole('status').textContent).toBe('');
    // anchored: the import was attempted once, just above, and the row and its question are still there
    expect(H.unshareMap).not.toHaveBeenCalled();
    // anchored: the same act, read two assertions up
    expect(H.revokeMapUnlisted).not.toHaveBeenCalled();

    fireEvent.click(within(row('m-1')).getByRole('button', { name: copy.removeConfirm }));
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe(copy.removed));
    expect(H.importAttempts).toBe(2);
    expect(H.unshareMap.mock.calls).toEqual([['m-1']]);
    expect(row('m-1')).toBeNull();
    expect(row('m-2')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
