/** @vitest-environment jsdom */
/**
 * accountExportCarriesNoSeed.test.js: THE ACCOUNT'S EXPORT FILE CARRIES NO SEED, BY KEY OR BY
 * VALUE (ruling 129-S4).
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

let idSeq = 0;
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    save: vi.fn(() => Promise.resolve(`fresh-${++idSeq}`)),
    delete: vi.fn(() => Promise.resolve()),
    update: vi.fn(() => Promise.resolve()),
    isConfigured: false,
  },
}));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

import { buildAccountExport } from '../../src/lib/accountData.js';
import { buildNewCampaign } from '../../src/store/campaignImportedCreation.js';
import { createAccountImportSlice } from '../../src/store/accountImportSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { ensureWorldState } from '../../src/domain/worldPulse/worldState.js';
import { simulateCampaignWorldInterval } from '../../src/domain/worldPulse/advanceInterval.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';

const TOWN_SEED = 'account-export-town-seed';

function account() {
  const town = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: TOWN_SEED, customContent: {} });
  const save = {
    id: 'save-1', name: town.name, tier: town.tier, seed: TOWN_SEED,
    config: { tier: 'town', _seed: TOWN_SEED }, settlement: town,
  };
  const campaign = buildNewCampaign({}, 'Harrowmere', { settlementIds: ['save-1'] });
  return { save, campaign };
}

/** Every key that names a seed, and every string that holds a seed value, in `file`. */
function seedsIn(file, values) {
  const found = [];
  (function walk(v, path) {
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, `${path}[${i}]`)); return; }
    if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        if (/seed/i.test(k)) found.push(`key ${path}.${k}`);
        walk(x, `${path}.${k}`);
      }
      return;
    }
    if (typeof v === 'string') for (const s of values) if (v.includes(s)) found.push(`value ${path}`);
  })(file, 'file');
  return found;
}

const exportOf = (savedSettlements, campaigns) => buildAccountExport({
  auth: { user: { email: 'keeper@example.com' } }, savedSettlements, campaigns,
});

describe('the account\'s export file carries no seed, by key or by value (129-S4)', () => {
  // a settlement born today: an older record is folded into the powers of today as it comes in, which is that door's own write
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  test('the account\'s export file carries no seed, by key or by value', () => {
    const { save, campaign } = account();
    // ANCHORS: the file is not an emptied one.
    expect(campaign.worldState.rngSeed).toBe(`world-pulse:${campaign.id}`);
    const file = exportOf([save], [campaign]);
    expect(file.campaigns).toHaveLength(1);
    expect(file.campaigns[0].worldState.tick).toBe(0);
    expect(file.campaigns[0].settlementIds).toEqual(['save-1']);
    expect(file.settlements[0].settlement.name).toBe(save.settlement.name);
    expect(seedsIn(file, [TOWN_SEED, campaign.worldState.rngSeed])).toEqual([]);
    expect(campaign.worldState.rngSeed).toBe(`world-pulse:${campaign.id}`);
  });

  test('the account\'s export file carries no seed, by key or by value: what it carries reads back', () => {
    const { campaign } = account();
    const [exported] = exportOf([], [campaign]).campaigns;
    expect(ensureWorldState(exported.worldState, exported).rngSeed).toBe(campaign.worldState.rngSeed);
  });

  test('the account\'s export file carries no seed, by key or by value: export, import, export', async () => {
    const { save, campaign } = account();
    const first = exportOf([save], [campaign]);
    const store = create(immer((set, get, api) => ({
      auth: { user: { id: 'IMPORTER-ID' }, tier: 'premium', role: 'user' },
      campaignSessionGeneration: 0,
      savedSettlements: [],
      campaigns: [],
      customContent: { institutions: [] },
      canSave: () => true,
      canUseCustomContent: () => true,
      maxSaves: () => Infinity,
      getInstalledContentPackState: vi.fn(async () => ({ activePackVersion: null, activeManifestHash: null, entries: {} })),
      createImportedCampaign: vi.fn(async (name, initial) => {
        const made = buildNewCampaign(get(), name, initial);
        set((s) => { s.campaigns.push(made); });
        return { ok: true, status: 'applied', campaignId: made.id, persistence: { state: 'confirmed' } };
      }),
      ...createAccountImportSlice(set, get, api),
    })));
    const res = await store.getState().importAccountData(JSON.stringify(first));
    expect(res.ok, JSON.stringify(res)).toBe(true);
    expect(res.campaignsImported).toBe(1);
    const imported = store.getState().campaigns[0];
    expect(imported.worldState.rngSeed).toBe(`world-pulse:${imported.id}`);
    const second = exportOf(store.getState().savedSettlements, store.getState().campaigns);
    expect(seedsIn(second, [TOWN_SEED, campaign.worldState.rngSeed, imported.worldState.rngSeed])).toEqual([]);
    expect(second.campaigns[0].worldState).toEqual(first.campaigns[0].worldState);
    expect(second.campaigns[0].settlementIds).toHaveLength(1);
    expect(second.settlements).toHaveLength(1);
    const a = JSON.parse(JSON.stringify(first.settlements[0].settlement));
    const b = JSON.parse(JSON.stringify(second.settlements[0].settlement));
    const moved = [...new Set([...Object.keys(a), ...Object.keys(b)])]
      .filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
    // Only the import's own writes move: its stamp, and the links it resets.
    expect(moved).toEqual(['neighbourNetwork', 'interSettlementRelationships', 'importedFrom']);
  });

  test('the account\'s export file carries no seed, by key or by value: after the world goes on', async () => {
    const NOW = '2026-12-13T00:00:00.000Z';
    const towns = ['a', 'b'].map((id, i) => {
      const s = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: `${TOWN_SEED}-${i}`, customContent: {} });
      return { id, name: s.name, tier: s.tier, phase: 'canon', settlement: s, campaignState: { phase: 'canon', eventLog: [], locks: {} } };
    });
    const made = buildNewCampaign({}, 'Harrowmere', { settlementIds: ['a', 'b'] });
    const campaign = {
      ...made,
      regionalGraph: ensureRegionalGraph({ edges: [{ id: 'edge.a.b', from: 'a', to: 'b', relationshipType: 'trade_partner' }] }, { now: NOW }),
      worldState: { ...made.worldState, canonizedAt: NOW },
    };
    const res = await simulateCampaignWorldInterval({ campaign, saves: towns, interval: 'one_month', commit: true, now: NOW, autoResolve: true });
    // ANCHOR: the world went on.
    expect(res.worldState.tick).toBeGreaterThan(0);
    const file = exportOf(towns, [{ ...campaign, worldState: res.worldState }]);
    expect(file.campaigns[0].worldState.tick).toBe(res.worldState.tick);
    const strings = [];
    (function walk(v) {
      if (Array.isArray(v)) { v.forEach(walk); return; }
      if (v && typeof v === 'object') { for (const [k, x] of Object.entries(v)) { strings.push(k); walk(x); } return; }
      if (typeof v === 'string') strings.push(v);
    })(file);
    expect(strings.filter((t) => t.includes(campaign.worldState.rngSeed) || t.includes(`world-pulse:${campaign.id}`))).toEqual([]);
  }, 120000);
});
