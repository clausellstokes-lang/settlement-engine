/**
 * tests/lib/accountShareCalls.test.js — the client calls the Account page's take-down makes
 * (src/lib/galleryUnlisted.js).
 *
 * GUARANTEED: `revokeMapUnlisted(id)` makes exactly one call, revoke_map_unlisted with that id,
 * and throws on a failure; `fetchMyListedMaps(userId)` reads the person's own saved_maps rows
 * with is_public = true, selecting the id, the name, the share kind and the published date and
 * nothing more, and throws on a failure; `fetchMyUnlistedMaps` keeps answering [] on a failure
 * unless asked to throw.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';

const Q = vi.hoisted(() => ({ steps: [], result: { data: [], error: null } }));

vi.mock('../../src/lib/supabase.js', () => {
  const builder = () => {
    const b = {};
    for (const step of ['select', 'eq', 'order']) {
      b[step] = (...args) => { Q.steps.push([step, ...args]); return b; };
    }
    b.then = (res, rej) => Promise.resolve(Q.result).then(res, rej);
    return b;
  };
  return {
    supabase: {
      from: vi.fn((table) => { Q.steps.push(['from', table]); return builder(); }),
      rpc: vi.fn(() => Promise.resolve({ data: null, error: null })),
    },
    isConfigured: true,
  };
});

import { supabase } from '../../src/lib/supabase.js';
import { fetchMyListedMaps, fetchMyUnlistedMaps, revokeMapUnlisted } from '../../src/lib/galleryUnlisted.js';

afterEach(() => {
  vi.clearAllMocks();
  Q.steps = [];
  Q.result = { data: [], error: null };
});

describe('the take-down calls', () => {
  it('revokeMapUnlisted ends the link by one call with the id alone', async () => {
    await expect(revokeMapUnlisted('m-1')).resolves.toBeUndefined();
    expect(supabase.rpc.mock.calls).toEqual([['revoke_map_unlisted', { target_id: 'm-1' }]]);
    expect(supabase.from).not.toHaveBeenCalled();
    supabase.rpc.mockImplementationOnce(() => Promise.resolve({ data: null, error: { message: 'no' } }));
    await expect(revokeMapUnlisted('m-1')).rejects.toThrow();
  });

  it("fetchMyListedMaps reads the person's listed rows, four columns and no more", async () => {
    Q.result = {
      data: [{ id: 'm-1', name: 'The Ashen March', share_kind: 'map_with_campaign', published_at: '2026-12-01' }],
      error: null,
    };
    await expect(fetchMyListedMaps('u1')).resolves.toEqual([
      { id: 'm-1', name: 'The Ashen March', shareKind: 'map_with_campaign', publishedAt: '2026-12-01' },
    ]);
    expect(Q.steps).toEqual([
      ['from', 'saved_maps'],
      ['select', 'id, name, share_kind, published_at'],
      ['eq', 'user_id', 'u1'],
      ['eq', 'is_public', true],
      ['order', 'published_at', { ascending: false, nullsFirst: false }],
    ]);
    expect(supabase.rpc).not.toHaveBeenCalled();
    Q.result = { data: null, error: { message: 'no' } };
    await expect(fetchMyListedMaps('u1')).rejects.toThrow();
  });

  it('fetchMyListedMaps reads nothing without a person', async () => {
    await expect(fetchMyListedMaps(null)).resolves.toEqual([]);
    expect(supabase.from).not.toHaveBeenCalled();
  });

  it('fetchMyUnlistedMaps answers [] on a failure unless asked to throw', async () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    supabase.rpc.mockImplementation(() => Promise.resolve({ data: null, error: { message: 'no' } }));
    await expect(fetchMyUnlistedMaps()).resolves.toEqual([]);
    await expect(fetchMyUnlistedMaps({ throwOnError: true })).rejects.toThrow();
    quiet.mockRestore();
  });
});
