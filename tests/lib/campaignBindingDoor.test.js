/**
 * tests/lib/campaignBindingDoor.test.js: THE CHECK OF WHAT A CAMPAIGN IS BOUND TO COMES WITH THE ROAD THAT READS A CAMPAIGN
 * (`domain/content/campaignBindingDoor.js`). The library of campaigns stands on the first page; the check does not.
 *   D1  read before the check is here, a campaign with a binding, or with a history of bindings, is refused with a reason of its own,
 *       and one with neither is let in as ever.
 *   D2  a road that may wait brings the check itself: `list()` lets a sound binding in and refuses a broken one by the check's own word.
 *   D3  every late file that reads campaigns without waiting holds the check: the hydration of the kept rows, the import, the kept copy.
 *   D4  the first page holds the door and the library, and neither the check nor what the check reads.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { EAGER_FIRST_PAINT_MODULES } from '../../vite.config.js';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

const ROOT = resolve(__dirname, '../..');
const ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const NOT_HERE = 'campaign_content_check_not_loaded';
const row = (more) => ({ id: ID, name: 'Content Realm', settlementIds: [], accessState: 'active', ...more });

/** The library, its door and a sound binding, each fresh, so no other case has brought the check. */
async function fresh() {
  vi.resetModules();
  const library = await import('../../src/lib/campaigns.js');
  return library;
}
async function soundBinding() {
  const { makeCampaignContentBinding } = await import('../../src/domain/content/contentEnvironment.js');
  return makeCampaignContentBinding({}, { source: 'test', tunables: { magicExists: false } });
}

beforeEach(() => {
  const data = new Map();
  globalThis.localStorage = /** @type {any} */ ({
    getItem: (key) => data.get(String(key)) ?? null, setItem: (key, value) => { data.set(String(key), String(value)); },
    removeItem: (key) => { data.delete(String(key)); }, clear: () => { data.clear(); },
  });
});

describe('a campaign is never read unchecked', () => {
  it('D1 before the check is here a campaign with a binding or a history is refused, and one with neither is let in', async () => {
    const binding = await soundBinding();
    const { admitCampaignEntries } = await fresh();
    for (const more of [{ contentBinding: binding }, { contentBindingHistory: [] }, { contentBinding: { any: 'thing' } }]) {
      const { entries, diagnostics } = admitCampaignEntries([row(more)]);
      expect(entries).toEqual([]);
      expect(diagnostics.entries[0]).toMatchObject({ status: 'rejected', code: NOT_HERE });
    }
    expect(admitCampaignEntries([row()]).entries).toHaveLength(1);
  });

  it('D2 a road that may wait brings the check: a sound binding is let in, a broken one refused by the check\'s own word', async () => {
    const binding = await soundBinding();
    const { campaigns, admitCampaignEntries } = await fresh();
    campaigns.cache([row({ contentBinding: binding, contentBindingHistory: [] })], 'anon');
    const listed = await campaigns.list();
    expect(listed).toHaveLength(1);
    expect(listed[0].contentBinding.bindingHash).toBe(binding.bindingHash);
    const broken = admitCampaignEntries([row({ contentBinding: { any: 'thing' } })]);
    expect(broken.entries).toEqual([]);
    expect(broken.diagnostics.entries[0].code).not.toBe(NOT_HERE);
    expect(broken.diagnostics.entries[0].code).toBeTruthy();
  });

  it('D3 the late files that read campaigns without waiting hold the check', () => {
    for (const file of ['src/store/campaignHydration.js', 'src/store/importReconciliationCommandTransaction.js', 'src/lib/campaignContentBindingCache.js']) {
      expect(readFileSync(resolve(ROOT, file), 'utf8'), file).toMatch(/import '\.\.\/domain\/content\/campaignBindingCheck\.js'/);
    }
  });

  it('D4 the first page holds the door and the library, not the check nor what it reads', () => {
    const first = new Set([...EAGER_FIRST_PAINT_MODULES].map((file) => file.slice(ROOT.length + 1)));
    expect(first.has('src/lib/campaigns.js')).toBe(true);
    expect(first.has('src/domain/content/campaignBindingDoor.js')).toBe(true);
    for (const late of ['campaignBindingCheck.js', 'campaignContentBinding.js', 'campaignContentBindingHistory.js', 'reviewedSupplyChainPersistence.js', 'customContentAdmission.js']) {
      expect(first.has(`src/domain/content/${late}`), late).toBe(false);
    }
  });
});
