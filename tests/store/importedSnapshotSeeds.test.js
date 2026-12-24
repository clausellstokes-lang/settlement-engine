/**
 * importedSnapshotSeeds.test.js — no seed a file names survives the account import into a
 * place a revert or a regeneration can reach (point 129, ruling 129-S10).
 *
 * THE ROAD (found by the 129-S9 sweep): the import scrubbed the LIVE record's seeds, but brought a
 * file's earlier versions in as they were, so a seed edited into one of them could come back over the
 * live record, where the campaign content preview forges from it and the history reroll keys its prose
 * on it. The saved configuration (`_config`) kept its seed keys too.
 *
 * THE CURE, RE-AIMED (VERSIONS, 2026-12-24): a version stands on the server and begins with the row, so
 * the import brings none in and says so; nothing a file holds can come back over the live record. The
 * live record's own scrub (the root `_seed`, and the seed keys of `config` and `_config`) stands.
 *
 * Each scrubbed key is asserted on its own line, so a mutant that restores any one is red.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

let idSeq = 0;
const saveMock = vi.fn(() => Promise.resolve(`fresh-${++idSeq}`));
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    save: (...a) => saveMock(...a),
    delete: vi.fn(() => Promise.resolve()),
    update: vi.fn(() => Promise.resolve()),
    isConfigured: false,
  },
}));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

import { createAccountImportSlice } from '../../src/store/accountImportSlice.js';
import { ACCOUNT_EXPORT_VERSION } from '../../src/lib/accountData.js';

function makeStore() {
  return create(immer((set, get, api) => ({
    auth: { user: { id: 'IMPORTER-ID' }, tier: 'premium', role: 'user' },
    campaignSessionGeneration: 0,
    activeSaveId: null,
    savedSettlements: [],
    campaigns: [],
    customContent: { institutions: [] },
    canSave: () => true,
    canUseCustomContent: () => true,
    maxSaves: () => Infinity,
    ...createAccountImportSlice(set, get, api),
  })));
}

const TYPED = Object.freeze({
  snapRoot: 'typed-snapshot-root-seed',
  snapConfig: 'typed-snapshot-config-seed',
  snapConfigPlain: 'typed-snapshot-config-plain-seed',
  snapSaved: 'typed-snapshot-saved-config-seed',
  liveRoot: 'typed-live-root-seed',
  liveConfig: 'typed-live-config-seed',
  liveSaved: 'typed-live-saved-config-seed',
  liveSavedPlain: 'typed-live-saved-config-plain-seed',
  liveConfigPlain: 'typed-live-config-plain-seed',
});

const fileWith = () => {
  const live = {
    name: 'Snapton', tier: 'town', _seed: TYPED.liveRoot,
    config: { settType: 'town', _seed: TYPED.liveConfig, seed: TYPED.liveConfigPlain },
    _config: { settType: 'town', _seed: TYPED.liveSaved, seed: TYPED.liveSavedPlain },
  };
  return JSON.stringify({
    version: ACCOUNT_EXPORT_VERSION, exportedAt: 'now', profile: {}, campaigns: [],
    settlements: [{
      id: 'a-1', name: 'Snapton', tier: 'town', settlement: live,
      versionHistory: [{
        id: 'snap-1', ts: 1750000000000, kind: 'manual', label: 'Before',
        settlement: {
          ...live, name: 'Snapton (before)', _seed: TYPED.snapRoot,
          config: { settType: 'town', _seed: TYPED.snapConfig, seed: TYPED.snapConfigPlain },
          _config: { settType: 'town', _seed: TYPED.snapSaved },
        },
      }],
    }],
  });
};

async function importIt() {
  const store = makeStore();
  const res = await store.getState().importAccountData(fileWith());
  expect(res.ok, 'anchor: the file imported').toBe(true);
  const saved = store.getState().savedSettlements.find((s) => s.name === 'Snapton');
  expect(saved?.settlement?.name, 'anchor: the settlement is in the Library').toBe('Snapton');
  return { res, saved, all: JSON.stringify([store.getState().savedSettlements, saveMock.mock.calls]) };
}

describe('an import carries no seed a file names (129-S10)', () => {
  beforeEach(() => { saveMock.mockClear(); idSeq = 0; });

  test('no earlier version of a file is brought in, and the settlement is told of it', async () => {
    const { res, all } = await importIt();
    expect(all.includes('Snapton (before)')).toBe(false); // anchored: 'Snapton' is found by importIt in the same stores
    expect(res.settlementRestoreNotices).toEqual([{ name: 'Snapton', reason: 'Its earlier versions were left out.' }]);
  });

  test('the live record, its saved configuration and its config carry no typed seed key', async () => {
    const { saved } = await importIt();
    expect(saved.settlement._seed, 'the live root seed').toBeUndefined();
    expect(saved.settlement.config?._seed, 'the live config seed').toBeUndefined();
    expect(saved.settlement._config?._seed, 'the live saved-config seed').toBeUndefined();
    expect(saved.settlement._config?.seed, 'the live saved-config plain seed').toBeUndefined();
    expect(saved.settlement.config?.seed, 'the live config plain seed').toBeUndefined();
    expect(saved.settlement._config?.settType, 'anchor: the saved configuration itself is kept').toBe('town');
  });

  test('no typed value survives anywhere in the stored library or in what was sent', async () => {
    const { all } = await importIt();
    expect(all.includes('Snapton'), 'anchor: the walk reads the stored library').toBe(true);
    for (const [where, value] of Object.entries(TYPED)) {
      expect(all.includes(value), where).toBe(false);
    }
  });
});
