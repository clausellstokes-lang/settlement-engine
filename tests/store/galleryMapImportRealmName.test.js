/**
 * galleryMapImportRealmName.test.js — a realm imported from the gallery takes the plain name
 * when its stored name is the old default (point 129, ruling 129-S11 (2); the U4c cure, on the
 * gallery map import).
 *
 * Both gallery map imports (a bare map, and a map with its realm) named the new realm
 * "<shared name> (imported)". A realm saved before the default became plain is shared under
 * its old stored default, so its importer's copy was stored under that default plus the
 * suffix. The account import has asked `realmNameOf` since U4c; the gallery map import now
 * asks it too. A name a DM typed is kept as typed.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    save: vi.fn(() => Promise.resolve('new-save-id')),
    update: vi.fn(() => Promise.resolve()),
    delete: vi.fn(() => Promise.resolve()),
    isConfigured: false,
  },
}));
vi.mock('../../src/lib/campaigns.js', () => ({
  campaigns: {
    loadCached: vi.fn(() => []),
    list: vi.fn(() => Promise.resolve([])),
    cache: vi.fn(),
    isConfigured: false,
  },
  isCampaignActive: () => true,
}));
const fetchGalleryMap = vi.fn();
vi.mock('../../src/lib/gallery.js', () => ({
  fetchGalleryMapForImport: (...a) => fetchGalleryMap(...a),
}));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

import { createCampaignSlice } from '../../src/store/campaignSlice.js';

function makeStore() {
  return create(immer((set, get, api) => ({
    auth: { user: { id: 'u1' }, tier: 'premium', role: 'user' },
    savedSettlements: [],
    maxSaves: () => Infinity,
    ...createCampaignSlice(set, get, api),
  })));
}

const STORED_DEFAULT = 'Instant Realm k3x9q2m1ab';
const nameOf = (store, id) => store.getState().campaigns.find((c) => String(c.id) === String(id))?.name;

beforeEach(() => { vi.clearAllMocks(); fetchGalleryMap.mockReset(); });

describe('the gallery map import names an old default realm plainly (129-S11)', () => {
  test('a realm shared with its towns', async () => {
    fetchGalleryMap.mockResolvedValue({ kind: 'map_with_campaign', name: STORED_DEFAULT, members: [], mapState: { placements: {} } });
    const store = makeStore();
    const id = await store.getState().importGalleryMapWithCampaign('old-default-realm');
    expect(id, 'anchor: the realm imported').toBeTruthy();
    expect(nameOf(store, id)).toBe('Instant Realm (imported)');
  });

  test('a bare map', async () => {
    fetchGalleryMap.mockResolvedValue({ kind: 'map', name: STORED_DEFAULT, backdrop: { fmgSnapshot: true, seed: 'map-seed' } });
    const store = makeStore();
    const id = await store.getState().importGalleryMap('old-default-map');
    expect(id, 'anchor: the map imported').toBeTruthy();
    expect(nameOf(store, id)).toBe('Instant Realm (imported)');
  });

  test('a name a DM typed is kept as typed', async () => {
    fetchGalleryMap.mockResolvedValue({ kind: 'map_with_campaign', name: 'Instant Realm of the North', members: [], mapState: { placements: {} } });
    const store = makeStore();
    const id = await store.getState().importGalleryMapWithCampaign('typed-realm');
    expect(nameOf(store, id)).toBe('Instant Realm of the North (imported)');
  });
});
