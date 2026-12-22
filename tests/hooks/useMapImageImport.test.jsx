/** @vitest-environment jsdom */
/** useMapImageImport.test.jsx: what a map image that does not go up says (NEW WORDS 4, rows 274 and 278). */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';

const lib = vi.hoisted(() => ({ downscaleImageFile: vi.fn(), uploadMapBackdrop: vi.fn() }));
vi.mock('../../src/lib/imageUpload.js', async (real) => ({ ...(await real()), ...lib }));
import { useMapImageImport } from '../../src/hooks/useMapImageImport.js';
import { useStore } from '../../src/store/index.js';

const file = new File(['x'], 'map.png', { type: 'image/png' });
const was = useStore.getState().auth;
beforeEach(() => { useStore.setState({ auth: { ...was, user: { id: 'u1' } } }); });
afterEach(() => { vi.restoreAllMocks(); useStore.setState({ auth: was }); });

async function importing() {
  const showToast = vi.fn();
  const setMapBackdrop = vi.fn();
  const { result } = renderHook(() => useMapImageImport({ activeCampaignId: 'c1', setMapBackdrop, clearMapBackdrop: vi.fn(), showToast }));
  const real = document.createElement.bind(document);
  let input;
  vi.spyOn(document, 'createElement').mockImplementation((tag) => {
    const el = real(tag);
    if (tag === 'input') { input = el; el.click = () => {}; Object.defineProperty(el, 'files', { value: [file] }); }
    return el;
  });
  act(() => { result.current.handleImportImage(); });
  act(() => { input.onchange(); });
  await waitFor(() => expect(result.current.pendingImportFile).toBe(file));
  await act(async () => { await result.current.performImportImage(); });
  return { errors: showToast.mock.calls.filter(([kind]) => kind === 'error').map(([, words]) => words), setMapBackdrop };
}

it('an upload the storage refuses says one sentence, never its own message (274)', async () => {
  lib.downscaleImageFile.mockResolvedValue({ blob: file, w: 1, h: 1, type: 'image/png' });
  lib.uploadMapBackdrop.mockRejectedValue(new Error('the map-backdrops bucket is missing'));
  const { errors, setMapBackdrop } = await importing();
  expect(errors).toEqual(['The map image was not imported. Try again.']);
  expect(setMapBackdrop).not.toHaveBeenCalled();
});

it('an image that cannot be opened says so, with the act (278)', async () => {
  lib.downscaleImageFile.mockRejectedValue(new Error('anything'));
  const { errors } = await importing();
  expect(errors).toEqual(['That image could not be read. Choose another.']);
});
