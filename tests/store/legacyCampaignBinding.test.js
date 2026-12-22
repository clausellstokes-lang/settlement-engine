/**
 * legacyCampaignBinding.test.js (PAGES 1, B): a campaign made before own content was bound to it is saved, and stays usable.
 */
import { beforeEach, expect, test } from 'vitest';
import { admitCampaignContentBinding } from '../../src/domain/content/campaignContentBinding.js';
import { legacyCampaignContentBinding } from '../../src/store/campaignContentBindingModel.js';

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
