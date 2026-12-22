/** @vitest-environment jsdom */
/**
 * tests/hooks/galleryShareClosingEye.test.jsx: THE CLOSING EYE MAKES THE SAVE AND THE SEND ITSELF (LIFT 1; N-145).
 *
 * A rumour lifted and then taken back would stay on the readers' page until the maker's next save and press. So when Done
 * takes a lifted rumour back, the share's overrides are written first, then the town is saved (its stamp composed again
 * from them) and the shared page pressed, in that order. Done that lifts, or changes no lifted rumour, makes neither.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';

const H = vi.hoisted(() => ({ /** @type {string[]} */ calls: [], failPress: false, /** @type {any[]} */ errors: [] }));
vi.mock('../../src/lib/gallery.js', () => ({ updateGalleryMetadata: async () => { H.calls.push('overrides'); } }));
// L1e: the row read before a write (no row seen here: nothing to keep)
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: async (/** @type {string} */ id) => { H.calls.push(`save:${id}`); return id; } }, readRowOverrides: async () => undefined }));
vi.mock('../../src/lib/sharedPage.js', () => ({ updateSharedPage: async (/** @type {string} */ id) => { H.calls.push(`press:${id}`); if (H.failPress) throw new Error('refused'); return 'now'; } }));
const { default: useGalleryShareControls } = await import('../../src/hooks/useGalleryShareControls.js');

const A = 'card:rumor:rumor.1.0a0b0c0d';
const B = 'card:rumor:rumor.2.1f2e3d4c';
/** @param {any[]} deltas */
const hookWith = (deltas) => renderHook(() => useGalleryShareControls({
  saveId: 'row-1', settlement: { id: 'row-1', name: 'Ashby' }, shareDm: false, memberOverrides: writeShareVeil({}, deltas),
  setMemberOverrides: () => {}, importable: false, setImportable: () => {}, isPublic: true, watching: false,
  updateSavedSettlement: () => {}, onSaved: () => {}, setBusy: () => {}, setError: (/** @type {any} */ e) => { H.errors.push(e); }, galleryMemberOverrides: null,
}));
beforeEach(() => { H.calls = []; H.failPress = false; H.errors = []; });

describe('the closing eye', () => {
  // RE-AIMED (L1c, the chair's order of 2026-12-21: a take-back saves first): was the overrides, then the save, then the press
  it('Done that takes a lifted rumour back saves the town, then writes the overrides, then presses', async () => {
    const { result } = hookWith([{ address: A, hidden: false }, { address: B, hidden: false }]);
    await act(async () => { await result.current.handleCurateDone([{ address: B, hidden: false }]); });
    expect(H.calls).toEqual(['save:row-1', 'overrides', 'press:row-1']);
  });
  it('Done that lifts, or leaves every lifted rumour lifted, saves and presses nothing', async () => {
    const { result } = hookWith([{ address: A, hidden: false }]);
    await act(async () => { await result.current.handleCurateDone([{ address: A, hidden: false }, { address: B, hidden: false }]); });
    await act(async () => { await result.current.handleCurateDone([{ address: A, hidden: false }, { address: 'tab:plot_hooks', hidden: false }]); });
    expect(H.calls).toEqual(['overrides', 'overrides']);
  });
  // L1d (READER 3): the save and the row both landed, so a refused press says the press's own line, never the save's
  it('Done whose press is refused after a good save and write: the press\'s own failure line, not the save\'s', async () => {
    const { SHARING } = await import('../../src/copy/sharing.js');
    const { SHARE_SETTINGS } = await import('../../src/copy/shareSettings.js');
    H.failPress = true;
    const { result } = hookWith([{ address: A, hidden: false }, { address: B, hidden: false }]);
    await act(async () => { await result.current.handleCurateDone([{ address: B, hidden: false }]); });
    expect(H.calls).toEqual(['save:row-1', 'overrides', 'press:row-1']);
    expect(H.errors.filter(Boolean)).toEqual([SHARING.updateFailed]);
    expect(H.errors).not.toContain(SHARE_SETTINGS.saveFailed); // anchored: the same errors are found to hold the press's own line on the line above
  });
});
