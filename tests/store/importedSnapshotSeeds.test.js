/**
 * importedSnapshotSeeds.test.js — no seed a file names survives the account import into a
 * place a revert or a regeneration can reach (point 129, ruling 129-S10).
 *
 * THE ROAD (found by the 129-S9 sweep): the import scrubbed the LIVE record's seeds, but
 * `admitRestoredLifecycle` restores `versionHistory` verbatim, so a seed edited into a
 * snapshot survived; one revert (the Versions tab, tier-blind) put it on the live record, where
 * the campaign content preview forges from it and the history reroll keys its prose on it. The
 * saved configuration (`_config`) kept its seed keys too.
 *
 * THE CURE: the one import function gives every snapshot the same seed scrub as the live record
 * (the root `_seed`, a phantom's own seed, and the seed keys of `config` and `_config`), and
 * scrubs the live record's `_config` and `config` seed keys. Nothing is refused.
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
import { revertToSnapshotAction } from '../../src/store/settlementVersionHistoryActions.js';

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
  liveSaved: 'typed-live-saved-config-seed',
  liveSavedPlain: 'typed-live-saved-config-plain-seed',
  liveConfigPlain: 'typed-live-config-plain-seed',
});

const fileWith = () => {
  const live = {
    name: 'Snapton', tier: 'town',
    config: { settType: 'town', seed: TYPED.liveConfigPlain },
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

async function importAndRevert() {
  const store = makeStore();
  const res = await store.getState().importAccountData(fileWith());
  expect(res.ok, 'anchor: the file imported').toBe(true);
  const saved = store.getState().savedSettlements.find((s) => s.name === 'Snapton');
  expect(saved?.versionHistory, 'anchor: the timeline survived the import').toHaveLength(1);
  const reverted = revertToSnapshotAction(store.setState, store.getState, { saveId: saved.id, snapshotId: 'snap-1' });
  expect(reverted, 'anchor: the revert ran').toBeTruthy();
  const after = store.getState().savedSettlements.find((s) => String(s.id) === String(saved.id));
  expect(after.settlement.name, 'anchor: the live record IS the reverted snapshot').toBe('Snapton (before)');
  return { saved, after, all: JSON.stringify(store.getState().savedSettlements) };
}

describe('an imported timeline carries no seed a file names (129-S10)', () => {
  beforeEach(() => { saveMock.mockClear(); idSeq = 0; });

  test('after a revert to an imported snapshot, the live record carries none of the typed seeds', async () => {
    const { after } = await importAndRevert();
    const live = after.settlement;
    expect(live._seed, 'the snapshot root seed').toBeUndefined();
    expect(live.config?._seed, 'the snapshot config seed').toBeUndefined();
    expect(live.config?.seed, 'the snapshot config plain seed').toBeUndefined();
    expect(live._config?._seed, 'the snapshot saved-config seed').toBeUndefined();
  });

  test('the live record\'s saved configuration and config carry no typed seed key', async () => {
    const { saved } = await importAndRevert();
    expect(saved.settlement._config?._seed, 'the live saved-config seed').toBeUndefined();
    expect(saved.settlement._config?.seed, 'the live saved-config plain seed').toBeUndefined();
    expect(saved.settlement.config?.seed, 'the live config plain seed').toBeUndefined();
    expect(saved.settlement._config?.settType, 'anchor: the saved configuration itself is kept').toBe('town');
  });

  test('no typed value survives anywhere in the stored library', async () => {
    const { all } = await importAndRevert();
    expect(all.includes('Snapton (before)'), 'anchor: the walk reads the stored library').toBe(true);
    for (const [where, value] of Object.entries(TYPED)) {
      expect(all.includes(value), where).toBe(false);
    }
  });
});
