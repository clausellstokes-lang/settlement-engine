/**
 * picturesFull.test.js: THE COUNT OF PICTURES ON THE PAGE (migration 249). The roads whose pictures can be removed say plainly when the
 * account holds the most it can, and say what they said before for every other refusal (a profile picture's in its own sentence, the
 * reason kept as the error's cause); a map picture's road says that always.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';

const S = vi.hoisted(() => ({ refusal: '', held: 0, asked: [], listFails: false }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: {
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { avatar_key: 'key-1' }, error: null }) }) }) }),
  storage: { from: (bucket) => ({
    upload: async () => ({ error: S.refusal ? { message: S.refusal } : null }),
    list: async (folder, { limit }) => {
      S.asked.push([bucket, folder, limit]);
      if (S.listFails) throw new Error('down');
      return { data: Array.from({ length: Math.min(S.held, limit) }, (_, i) => ({ name: `${i}` })), error: null };
    },
    getPublicUrl: (path) => ({ data: { publicUrl: `https://zq.example/${path}` } }),
  }) },
} }));

import { uploadAvatarLadder } from '../../src/lib/avatarUpload.js';
import { uploadGalleryCover, uploadMapBackdrop } from '../../src/lib/imageUpload.js';

const SENTENCE = 'You have reached the most pictures an account can hold. Remove one to add another.';
const RULES = 'new row violates row-level security policy';
const blob = new Blob(['bytes'], { type: 'image/webp' });
const ROADS = [
  ['a cover', 'gallery-images', 'u1', () => uploadGalleryCover(blob, { ownerId: 'u1' }), (reason) => ({ message: expect.stringContaining(reason) })],
  ['a profile picture', 'avatars', 'key-1', () => uploadAvatarLadder({ master: blob, standard: blob, micro: blob }, { userId: 'u1' }),
    (reason) => ({ userMessage: 'The image was not uploaded. Try again.', cause: { message: reason } })],
];
beforeEach(() => { Object.assign(S, { refusal: RULES, held: 300, asked: [], listFails: false }); });

describe.each(ROADS)('%s', (_name, bucket, folder, add, refused) => {
  test('at the full count the page says so, having asked its own folder alone', async () => {
    await expect(add()).rejects.toThrow(SENTENCE);
    expect(S.asked).toEqual([[bucket, folder, 300]]);
  });
  test.each([['below the count', { held: 299 }], ['where the count cannot be read', { listFails: true }]])('%s the refusal is said as it came', async (_n, how) => {
    Object.assign(S, how);
    await expect(add()).rejects.toMatchObject(refused(RULES));
  });
  test('another refusal asks no count, and an upload that lands says nothing', async () => {
    S.refusal = 'The object exceeded the maximum allowed size';
    await expect(add()).rejects.toMatchObject(refused(S.refusal));
    S.refusal = '';
    await expect(add()).resolves.toMatchObject({ url: expect.any(String) });
    expect(S.asked).toEqual([]);
  });
});

test('a map picture: the refusal is said as it came, at the full count too', async () => {
  await expect(uploadMapBackdrop(blob, { ownerId: 'u1' })).rejects.toThrow(RULES);
  expect(S.asked).toEqual([]);
});
