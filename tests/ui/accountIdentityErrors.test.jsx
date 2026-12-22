/** @vitest-environment jsdom */
/**
 * accountIdentityErrors.test.jsx (NEW WORDS 13, rows 909, 948, 953): the profile image's errors are the page's own lines, whatever the
 * program said; and each of the two names says which it is.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const h = vi.hoisted(() => ({ update: vi.fn(), upload: vi.fn(), avatarUrl: '' }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
    from: () => ({ update: () => ({ eq: () => h.update() }) }),
  },
}));
vi.mock('../../src/store/index.js', () => {
  const state = { auth: { get avatarUrl() { return h.avatarUrl; }, user: { id: 'u1' } }, setAvatarUrl: vi.fn(), isFounder: () => false };
  const useStore = (/** @type {any} */ sel) => sel(state);
  useStore.getState = () => state; useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/lib/publicName.js', () => ({ readOwnPublicName: async () => null, changePublicName: vi.fn() }));
vi.mock('../../src/lib/avatarUpload.js', async (importOriginal) => ({
  .../** @type {any} */ (await importOriginal()),
  decodeImageSource: async () => ({ width: 512, height: 512 }),
  buildAvatarLadder: async () => ({ master: { size: 1 } }),
  uploadAvatarLadder: (/** @type {any[]} */ ...a) => h.upload(...a),
  sweepAvatarLadder: async () => {},
}));
vi.mock('../../src/components/gallery/ImageCropper.jsx', () => ({
  default: (/** @type {any} */ { onCommit }) => <button type="button" onClick={() => onCommit(new Blob(['x']))}>Use this image</button>,
}));

import AccountIdentitySection from '../../src/components/account/AccountIdentitySection.jsx';
import AccountProfileSection from '../../src/components/account/AccountProfileSection.jsx';

const RAW = 'TypeError: Failed to fetch';
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
  h.avatarUrl = ''; h.upload.mockReset().mockResolvedValue({ url: 'https://x/a.webp' }); h.update.mockReset().mockResolvedValue({ error: null });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

async function commitAnImage() {
  render(<AccountIdentitySection />);
  fireEvent.change(screen.getByLabelText('Choose profile image'), { target: { files: [new File(['x'], 'a.png', { type: 'image/png' })] } });
  fireEvent.click(await screen.findByRole('button', { name: 'Use this image' }));
}
const said = async () => (await screen.findByRole('alert')).textContent;

describe('the profile image', () => {
  test('an upload that fails', async () => {
    h.upload.mockRejectedValue(new Error(RAW));
    await commitAnImage();
    expect(await said()).toMatch(/^The image (was|did) not upload(ed)?\. Try again\.$/);
  });

  test('an image that is not saved to the account', async () => {
    h.update.mockResolvedValue({ error: new Error(RAW) });
    await commitAnImage();
    expect(await said()).toBe('The profile image was not saved. Try again.');
  });

  test('an image that is not removed from it', async () => {
    h.avatarUrl = 'https://x/old.webp';
    h.update.mockResolvedValue({ error: new Error(RAW) });
    render(<AccountIdentitySection />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(await said()).toBe('The profile image was not removed. Try again.');
  });
});

test('the display name says which name it is, and who sees it', () => {
  render(<AccountProfileSection auth={{ user: { email: 'gm@example.test' }, displayName: 'Ann', role: 'user' }} />);
  const label = screen.getByText('Display name');
  expect(label.compareDocumentPosition(screen.getByText('Ann')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(screen.getByText('Ann').compareDocumentPosition(screen.getByText('What the site calls you. No one else sees it.')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});
