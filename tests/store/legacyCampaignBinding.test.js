/**
 * legacyCampaignBinding.test.js (PAGES 1, B): a campaign made before own content was bound to it is saved, and stays usable.
 */
import { beforeEach, expect, test } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { admitCampaignContentBinding } from '../../src/domain/content/campaignContentBinding.js';
import { VANILLA_CONTENT_ENVIRONMENT } from '../../src/domain/content/contentEnvironment.js';
import { legacyCampaignContentBinding } from '../../src/store/campaignContentBindingModel.js';
import { createCampaignSlice } from '../../src/store/campaignSlice.js';

beforeEach(() => {
  const data = new Map();
  globalThis.localStorage = { getItem: (k) => data.get(String(k)) ?? null, setItem: (k, v) => { data.set(String(k), String(v)); }, removeItem: (k) => { data.delete(String(k)); }, clear: () => data.clear() };
});

// B1
test('the binding made for it is one the campaign\'s own wall admits, with every item that wall admits', () => {
  const own = { resources: [{ localUid: 'r1', name: 'Zq Salt' }, { localUid: 'r2', name: 'Zq Old', zqOldField: 1 }] };
  const binding = legacyCampaignContentBinding(own, null);
  expect(admitCampaignContentBinding(binding).ok).toBe(true);
  expect(binding.resolvedDefinitions.map((d) => d.data.name)).toEqual(['Zq Salt']);
});

// B2
test('an account without own items: the campaign is changed after its binding was made', () => {
  const store = create(immer((...a) => ({
    auth: { user: { id: 'u1' }, tier: 'premium', role: 'user' }, savedSettlements: [], settlement: null, activeSaveId: null, customContent: {},
    activeContentEnvironment: JSON.parse(JSON.stringify(VANILLA_CONTENT_ENVIRONMENT)),
    ...createCampaignSlice(...a),
  })));
  store.setState((s) => { s.campaigns = [{ id: 'c1', name: 'Zq First', settlementIds: [] }]; });
  expect(store.getState().pinLegacyCampaignContentBindings({})).toBe(true);
  store.getState().renameCampaign('c1', 'Zq Second');
  expect(store.getState().campaigns[0].name).toBe('Zq Second');
});
