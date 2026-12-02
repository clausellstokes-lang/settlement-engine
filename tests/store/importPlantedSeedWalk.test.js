/**
 * importPlantedSeedWalk.test.js — THE SHAPE, CLOSED BY A MEASUREMENT (point 129, ruling 129-S10).
 *
 * The owner's bar: no easily accessible manual way, on the website, to put a seed in and
 * generate. Two roads of one shape (a seed edited into an import file, then generated from) were
 * found by sweeping; this test closes the shape by measuring instead of finding a third. A file
 * carries a distinct, recognisable PLANTED value in every place a seed can sit (the town row: the
 * root seed, the envelope's column and configuration, the record's config and saved
 * configuration, the history reroll's seed, the generation receipt's seed and its evidence, a
 * realm's provisional neighbour id; the same inside a version-history snapshot; a phantom row's
 * seed and column; a realm's stored seed, its world seed and its map seed). It is imported by
 * BOTH imports (the account import, and the structured reconciliation import), and the WHOLE
 * state each import hands its writers is walked for every planted value.
 *
 * What survives is pinned EXACTLY, so a new survivor is red. Each named survivor says which
 * reader holds it and that nothing generates from it.
 */
import { describe, expect, test, vi } from 'vitest';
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
import {
  admitExistingCampaignImport,
  ingestSettlementForgeExport,
} from '../../src/lib/importReconciliationAdmission.js';

/** The places, each with its own planted value. */
const P = Object.freeze({
  envColumn: 'PLANTED-envelope-column',
  envConfig: 'PLANTED-envelope-config-seed',
  root: 'PLANTED-root-seed',
  strayRoot: 'PLANTED-stray-root-seed-key',
  config: 'PLANTED-config-replay-seed',
  configPlain: 'PLANTED-config-plain-seed',
  saved: 'PLANTED-saved-config-replay-seed',
  savedPlain: 'PLANTED-saved-config-plain-seed',
  regen: 'PLANTED-history-reroll-seed',
  identity: 'PLANTED-identity-seed',
  receipt: 'PLANTED-receipt-seed',
  evidence: 'PLANTED-receipt-evidence',
  realmId: 'PLANTED-realm-provisional-id',
  snapRoot: 'PLANTED-snapshot-root-seed',
  snapConfig: 'PLANTED-snapshot-config-seed',
  snapSaved: 'PLANTED-snapshot-saved-config-seed',
  snapRegen: 'PLANTED-snapshot-history-reroll-seed',
  snapReceipt: 'PLANTED-snapshot-receipt-seed',
  phantom: 'PLANTED-phantom-seed',
  phantomColumn: 'PLANTED-phantom-column',
  snapPhantom: 'PLANTED-snapshot-phantom-seed',
  realmSeed: 'PLANTED-realm-stored-seed',
  realmWorld: 'PLANTED-realm-world-seed',
  realmMap: 'PLANTED-realm-map-seed',
});

/**
 * THE NAMED SURVIVORS: places that keep a planted value after the import, the reader that holds
 * each, and what that reader can generate (nothing). Pinned exactly: a survivor not named here
 * is red, and a named one that stops surviving is red too (the list only shrinks by an edit).
 */
const NAMED_SURVIVORS = Object.freeze({
  // The generation receipt's two records of the seed (U2b strips them from the EXPORT files; an
  // older file still carries them). Readers: the certification desk
  // (domain/certification/behavioralContract.js, subsystemCertification.js), which reports the
  // receipt and generates nothing; the gallery veil hides the receipt block.
  receipt: 'receipt',
  evidence: 'receipt',
  snapReceipt: 'receipt',
  // The history reroll's last seed. Its writer is the reroll (settlementRegenAction.js); NO reader
  // generates from it (publicSafe.js deletes it from a share; the town-scene manifest lists it).
  regen: 'reroll-record',
  snapRegen: 'reroll-record',
  // A stray root `seed` key on a TOWN record (generation writes `_seed`, never this). The one
  // reader of a record's root `seed` is the Forge, and only for a PHANTOM record
  // (store/settlementGenerateAction.js); every phantom's seed is dropped, live and in snapshots.
  strayRoot: 'unread-on-a-town',
  // A realm's provisional id (`iw::<seed>::N`) inside a SNAPSHOT's neighbour list (the live list
  // is reset on import). Read as an id for name and back-link lookups; parsed only by the export
  // redaction (lib/exportSeedStrip.js); nothing generates from it.
  realmId: 'id-only',
  // The record's `identity.seed` (ruling 129-S16 (3)). Its readers are the traditions' key
  // (domain/traditions/politics.js, genesis.js): `_seed ?? id ?? identity.seed`. The import drops
  // `_seed` and every imported record holds an id (normalization mints one), so the key is the id
  // and this value is never reached (asserted below).
  identity: 'behind-the-id',
});

/** The structured import restores no lifecycle (the distrust reset), so no snapshot rides in. */
const STRUCTURED_SURVIVORS = Object.freeze(['evidence', 'identity', 'receipt', 'regen', 'strayRoot']);

const town = (over = {}) => ({
  name: 'Plantford', tier: 'town',
  _seed: P.root, seed: P.strayRoot,
  config: { settType: 'town', _seed: P.config, seed: P.configPlain },
  _config: { settType: 'town', _seed: P.saved, seed: P.savedPlain },
  _regenSeed: P.regen,
  identity: { seed: P.identity },
  generationCoherenceReceipt: {
    seed: P.receipt,
    findings: [{ path: 'seed', detail: 'Deterministic replay seed is recorded.', evidence: P.evidence }],
  },
  neighbourNetwork: [{ id: `iw::${P.realmId}::0`, name: 'Eastmere' }],
  ...over,
});

const accountFile = () => ({
  version: ACCOUNT_EXPORT_VERSION, exportedAt: 'now', profile: { displayName: 'Planter' },
  settlements: [
    {
      id: 'src-town', name: 'Plantford', tier: 'town', seed: P.envColumn,
      config: { settType: 'town', _seed: P.envConfig },
      settlement: town(),
      versionHistory: [{
        id: 'snap-1', ts: 1750000000000, kind: 'manual', label: 'Before',
        settlement: town({
          name: 'Plantford (before)', _seed: P.snapRoot,
          config: { settType: 'town', _seed: P.snapConfig },
          _config: { settType: 'town', _seed: P.snapSaved },
          _regenSeed: P.snapRegen,
          generationCoherenceReceipt: { seed: P.snapReceipt, findings: [] },
        }),
      }],
    },
    {
      id: 'src-phantom', name: 'Offstage', tier: 'town', seed: P.phantomColumn,
      settlement: { id: 'dm:phantom:0123456789abcdef', kind: 'phantom', name: 'Offstage', seed: P.phantom, traits: {} },
      versionHistory: [{
        id: 'snap-p', ts: 1750000000000, kind: 'manual', label: 'Before',
        settlement: { id: 'dm:phantom:0123456789abcdef', kind: 'phantom', name: 'Offstage (before)', seed: P.snapPhantom, traits: {} },
      }],
    },
  ],
  campaigns: [{
    id: 'src-realm', name: 'Instant Realm', settlementIds: ['src-town', 'src-phantom'],
    instantWorld: { seed: P.realmSeed, plan: [{ id: `iw::${P.realmSeed}::0` }] },
    worldState: { rngSeed: P.realmWorld },
    mapState: { seed: P.realmMap },
  }],
});

/** Every planted value found in `value`, with the path it sits at. */
function survivors(value, path = '$', out = []) {
  if (typeof value === 'string') {
    for (const [place, planted] of Object.entries(P)) if (value.includes(planted)) out.push({ place, path });
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => survivors(v, `${path}[${i}]`, out));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) survivors(v, `${path}.${k}`, out);
  }
  return out;
}

const placesOf = (found) => [...new Set(found.map((f) => f.place))].sort();

describe('the planted-value walk (129-S10)', () => {
  test('THE ACCOUNT IMPORT: only the named survivors keep a planted value, in everything it writes', async () => {
    saveMock.mockClear();
    const campaignWrites = [];
    const store = create(immer((set, get, api) => ({
      auth: { user: { id: 'IMPORTER-ID' }, tier: 'premium', role: 'user' },
      campaignSessionGeneration: 0, activeSaveId: null,
      savedSettlements: [], campaigns: [], customContent: { institutions: [] },
      canSave: () => true, canUseCustomContent: () => true, maxSaves: () => Infinity,
      createImportedCampaign: vi.fn(async (name, initial = {}) => {
        campaignWrites.push({ name, initial });
        const id = `camp-${++idSeq}`;
        set((state) => { state.campaigns.unshift({ id, name, ...initial }); });
        return { ok: true, status: 'applied', campaignId: id, persistence: { state: 'confirmed' } };
      }),
      ...createAccountImportSlice(set, get, api),
    })));
    const res = await store.getState().importAccountData(JSON.stringify(accountFile()));
    expect(res.ok, 'anchor: the file imported').toBe(true);
    expect(res.settlementsImported, 'anchor: both rows imported').toBe(2);
    expect(res.campaignsImported, 'anchor: the realm imported').toBe(1);

    const written = {
      saves: saveMock.mock.calls.map(([entry]) => entry),
      library: store.getState().savedSettlements,
      campaignWrites,
      campaigns: store.getState().campaigns,
    };
    expect(JSON.stringify(written).includes('Plantford (before)'), 'anchor: the walk reads the snapshot').toBe(true);
    const found = survivors(written);
    expect(placesOf(found), JSON.stringify(found, null, 1)).toEqual(Object.keys(NAMED_SURVIVORS).sort());
    // the traditions' key reaches `identity.seed` only on a record with no id: every imported town has one
    const town = written.library.find((row) => row.name === 'Plantford');
    expect(typeof town?.settlement?.id === 'string' && town.settlement.id !== '', 'an imported town holds an id').toBe(true);
  });

  test('THE STRUCTURED IMPORT: only the named survivors keep a planted value, in what it would persist', async () => {
    const ingest = ingestSettlementForgeExport(JSON.stringify(accountFile()), { sourceName: 'planted.json' });
    expect(ingest.ok, JSON.stringify(ingest.diagnostic ?? null)).toBe(true);
    const admitted = await admitExistingCampaignImport(ingest.value, {
      targetCampaign: { id: 'target-realm', name: 'Target', settlementIds: [] },
      existingSettlements: [],
      existingCampaigns: [],
      sourceCampaignId: null,
    });
    expect(admitted.ok, JSON.stringify(admitted.diagnostic ?? null)).toBe(true);
    expect(JSON.stringify(admitted).includes('Plantford'), 'anchor: the walk reads the admitted settlement').toBe(true);
    const found = survivors(admitted);
    expect(placesOf(found), JSON.stringify(found, null, 1)).toEqual([...STRUCTURED_SURVIVORS].sort());
  });
});
