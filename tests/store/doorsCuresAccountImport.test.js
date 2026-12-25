/** @vitest-environment jsdom */
/**
 * doorsCuresAccountImport.test.js — WHILE CUSTOM CONTENT IS CLOSED, AN IMPORT OF AN
 * ACCOUNT'S EXPORT MAKES NO CUSTOM CONTENT AND SAYS SO IN ONE PLAIN SENTENCE, WITH NO
 * PITCH (src/lib/underDevelopment.js; the seventeenth chair's ruling T-35, unit 3).
 *
 * The import is EXECUTED on fixtures that hold custom content (a full archive, and an
 * older envelope's content pack), with recording doubles for the two custom content
 * writers the import calls. Closed: neither writer is called, the result carries the
 * sentence, and no line of the result names the paid tier. Opened by the one helper
 * (tests/helpers/openDoors.js): the writers are called as on the base.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const H = vi.hoisted(() => ({ open: null }));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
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

import { createAccountImportSlice } from '../../src/store/accountImportSlice.js';
import { ACCOUNT_EXPORT_VERSION } from '../../src/lib/accountTransferContract.js';
import { buildContentPack } from '../../src/lib/contentPacks.js';
import { buildAccountExport } from '../../src/lib/accountData.js';
import { makeCampaignContentBinding } from '../../src/domain/content/campaignContentBinding.js';
import { DOOR } from '../../src/lib/underDevelopment.js';
import { makeCustomContentArchiveFixture } from '../fixtures/customContentArchiveFixtures.js';
import { exportCustomContentArchive } from '../../src/lib/customContentArchiveService.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

// RE-AIMED (MEND 2 (K)): the sentence is the chair's of 2026-12-21, and an archive's file is no more refused whole.
const SENTENCE = 'Custom content was left out: it is under development.';
const PITCH = /premium|upgrade|Cartographer/i;

/** The import slice and the seams it reads; the two custom content writers RECORD every call. */
function makeStore({ tier = 'premium' } = {}) {
  return create(immer((set, get, api) => ({
    auth: { user: { id: 'IMPORTER-ID' }, tier, role: 'user' },
    campaignSessionGeneration: 0,
    savedSettlements: [],
    campaigns: [],
    customContent: { institutions: [] },
    canSave: () => true,
    canUseCustomContent: () => tier === 'premium',
    maxSaves: () => Infinity,
    getInstalledContentPackState: vi.fn(async () => ({ activePackVersion: null, activeManifestHash: null, entries: {} })),
    applyCustomContentCommand: vi.fn(async (request) => ({
      ok: true, status: 'applied', persistence: { state: 'confirmed' },
      perEntry: request.entries.map((entry, i) => ({
        definitionId: `definition-${i}`, revisionId: `revision-${i}`, status: 'created',
        category: entry.category, packEntryId: entry.packEntryId,
      })),
    })),
    importCustomContentArchive: vi.fn(async () => ({ ok: false, error: 'recorded only' })),
    createImportedCampaign: vi.fn(async (/** @type {string} */ _name, /** @type {any} */ _initial) => ({ ok: true, status: 'applied', campaignId: 'c', persistence: { state: 'confirmed' } })),
    ...createAccountImportSlice(set, get, api),
  })));
}

const SETTLEMENT = { name: 'Old Harbor', tier: 'town', settlement: { name: 'Old Harbor', tier: 'town' } };
const archiveFile = () => JSON.stringify({
  version: ACCOUNT_EXPORT_VERSION, exportedAt: 'now', profile: { displayName: 'A', tier: 'premium' },
  settlements: [], campaigns: [], customContentArchive: makeCustomContentArchiveFixture(),
});
const packFile = () => JSON.stringify({
  version: 2, exportedAt: 'now', profile: { displayName: 'A', tier: 'premium' },
  settlements: [SETTLEMENT], campaigns: [],
  customContentPack: buildContentPack({ institutions: [{ name: 'Haunted Glassworks', category: 'Civic' }] }, { name: 'Harbor pack' }),
});

/** An account with no custom content exports an archive whose ledger is empty (the export's own writer). */
const emptyArchiveFile = async () => JSON.stringify({
  version: ACCOUNT_EXPORT_VERSION, exportedAt: 'now', profile: { displayName: 'A', tier: 'premium' },
  settlements: [SETTLEMENT], campaigns: [],
  customContentArchive: await exportCustomContentArchive({ purpose: 'account-export', ownerId: 'SOURCE-ID' }),
});

/** Every line the result could print. */
const printed = (res) => [res.error, ...(res.customContentSkipped || []).flatMap((s) => [s.name, s.reason])]
  .filter((s) => typeof s === 'string');

beforeEach(() => { H.open = null; });

describe('custom content closed: the import makes no custom content and says so, with no pitch', () => {
  test('a full archive: the archive writer is never called; the sentence; no pitch', async () => {
    const store = makeStore();
    const res = await store.getState().importAccountData(archiveFile());
    expect(store.getState().importCustomContentArchive).toHaveBeenCalledTimes(0);
    expect(store.getState().applyCustomContentCommand).toHaveBeenCalledTimes(0);
    expect(res.customContentImported).toBe(0);
    expect(res.customContentSkipped.map((s) => s.reason)).toEqual([SENTENCE]);
    expect(res.ok).toBe(true);
    expect(res.error).toBeUndefined();
    expect(printed(res).filter((s) => PITCH.test(s))).toEqual([]);
  });

  test('an older envelope\'s pack: no custom content is written, the settlement imports as before, the sentence; no pitch', async () => {
    const store = makeStore();
    const res = await store.getState().importAccountData(packFile());
    expect(store.getState().applyCustomContentCommand).toHaveBeenCalledTimes(0);
    expect(store.getState().importCustomContentArchive).toHaveBeenCalledTimes(0);
    expect(res.ok).toBe(true);
    expect(res.settlementsImported).toBe(1);
    expect(res.customContentImported).toBe(0);
    expect(res.customContentSkipped.map((s) => s.reason)).toEqual([SENTENCE]);
    expect(printed(res).filter((s) => PITCH.test(s))).toEqual([]);
  });
});

describe('custom content closed: a real export with custom content in it (MEND 2 (K))', () => {
  /** The file the site itself writes: two settlements, a campaign bound to the content, and the full archive. */
  const realExport = () => {
    const made = { name: 'Haunted Glassworks', localUid: 'lu_g', definitionId: 'src-def-g', revisionId: 'src-rev-g' };
    return JSON.stringify(buildAccountExport({
      auth: { user: { id: 'USER-A', email: 'a@x.test' }, displayName: 'A', tier: 'premium' },
      savedSettlements: ['Harbor', 'Ridge'].map((name, i) => ({ id: `a-${i}`, user_id: 'USER-A', name, tier: 'village', settlement: { name, tier: 'village' } })),
      campaigns: [{ id: 'a-camp', name: 'Saga', settlementIds: ['a-0', 'a-1'], contentBinding: makeCampaignContentBinding({ institutions: [made] }), contentBindingHistory: [makeCampaignContentBinding({ institutions: [{ ...made, name: 'Old Glassworks', revisionId: 'src-rev-0' }] })] }],
      customContent: {},
      customContentArchive: makeCustomContentArchiveFixture(),
    }));
  };

  test('the settlements and the campaign come in, the custom content is left out everywhere, and the result says so', async () => {
    const store = makeStore();
    const res = await store.getState().importAccountData(realExport());
    expect(res.error).toBeUndefined();
    expect(res).toMatchObject({ ok: true, settlementsImported: 2, campaignsImported: 1, customContentImported: 0 });
    expect(res.customContentSkipped).toEqual([{ name: '', reason: SENTENCE }]);
    expect(store.getState().importCustomContentArchive).not.toHaveBeenCalled();
    expect(store.getState().applyCustomContentCommand).not.toHaveBeenCalled();
    const [name, initial] = store.getState().createImportedCampaign.mock.calls[0];
    expect(name).toContain('Saga');
    expect(initial.settlementIds).toHaveLength(2);
    expect(initial).toMatchObject({ contentBinding: null, contentBindingHistory: [] });
    expectAbsentWithAnchor(JSON.stringify([store.getState().savedSettlements, initial]), 'Glassworks', '"settlementIds"');
    expect(printed(res).filter((s) => PITCH.test(s))).toEqual([]);
  });
});

describe('custom content closed: an export that holds no custom content imports whole, with no notice', () => {
  for (const tier of ['premium', 'free']) {
    test(`an empty archive, ${tier}: the settlement imports; no writer is called; no notice; no pitch`, async () => {
      const store = makeStore({ tier });
      const res = await store.getState().importAccountData(await emptyArchiveFile());
      expect(store.getState().importCustomContentArchive).toHaveBeenCalledTimes(0);
      expect(store.getState().applyCustomContentCommand).toHaveBeenCalledTimes(0);
      expect(res.ok).toBe(true);
      expect(res.settlementsImported).toBe(1);
      expect(res.customContentSkipped || []).toEqual([]);
      expect(printed(res).filter((s) => PITCH.test(s))).toEqual([]);
    });
  }
});

describe('custom content opened by the helper: the import is what it was', () => {
  test('an empty archive goes to the archive writer, as on the base', async () => {
    H.open = [DOOR.CUSTOM_CONTENT];
    const store = makeStore();
    await store.getState().importAccountData(await emptyArchiveFile());
    expect(store.getState().importCustomContentArchive).toHaveBeenCalledTimes(1);
  });

  test('a full archive goes to the archive writer', async () => {
    H.open = [DOOR.CUSTOM_CONTENT];
    const store = makeStore();
    await store.getState().importAccountData(archiveFile());
    expect(store.getState().importCustomContentArchive).toHaveBeenCalledTimes(1);
  });

  test('an older envelope\'s pack goes to the custom content writer', async () => {
    H.open = [DOOR.CUSTOM_CONTENT];
    const store = makeStore();
    const res = await store.getState().importAccountData(packFile());
    expect(store.getState().applyCustomContentCommand).toHaveBeenCalledTimes(1);
    expect(res.ok).toBe(true);
    expect(res.settlementsImported).toBe(1);
    expect(res.customContentSkipped || []).toEqual([]);
  });
});
