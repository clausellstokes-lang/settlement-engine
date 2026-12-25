/**
 * editTravel.test.js — EM-B3a cases A3, A7, A8; EM-B3d case A6. ARCH §8 instrument 8.
 *
 * HZ-TRAVEL, PROVED AT RUNTIME: the settlement editor's two persisted keys —
 * `dmLayer` and `decrees` — travel NOWHERE. Not into a fork, not into an import,
 * not into the gallery projection in either mode, not into a realm snapshot, and
 * not into the owner's own backup export. This is a RUNTIME suite by design
 * (ARCH §8 instrument 8): a static walker over the denylists would prove the
 * spelling and not the behaviour, and the behaviour is what a reader is owed.
 *
 * ⛔ THE TWO VALUES ARE OPAQUE HERE TOO (EM-B3a §6, chair ruling B3a-2). Every
 * mechanism this suite drives is name-based or whole-value — an allowlist
 * membership, a key-name regex, an explicit delete, a destructure-drop — so not
 * one assertion names a field inside either value, and nothing here imports from
 * `src/domain/edit/**`, a directory EM-R0a created. THE VEIL PRECEDES THE WRITER:
 * `EM-B2a` (the layer's writer) and `EM-C1` (the registry's) land AFTER this packet and depend on it,
 * which is why every case below runs on HAND-PLANTED fixtures through code that
 * already exists.
 * ⭐ AMENDED BY EM-C4a: A5b is the ONE case that does not, by design — it drives a layer
 * WRITTEN BY `src/store/editSlice.js` (never `src/domain/edit/**`) through all five surfaces.
 *
 * @enforced-by this test
 */
import { describe, test, expect, vi } from 'vitest';

// The account export's module imports the supabase client for its deletion-request
// path alone; pin it dark so this suite is headless and deterministic.
vi.mock('../../src/lib/supabase.js', () => ({
  supabase: null, isConfigured: false, setSessionPersistence: () => {},
}));

import { toPublicSafe, PUBLIC_TOPLEVEL_KEYS } from '../../src/domain/display/publicSafe.js';
import {
  serializeWorldSnapshotPublic,
  WORLD_SNAPSHOT_HARD_DENY,
} from '../../src/domain/display/worldSnapshotPublic.js';
import { buildAccountExport } from '../../src/lib/accountData.js';
import { SAMPLE_SETTLEMENTS, forkConfigFor, forkSeedFor } from '../../src/data/sampleSettlements.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { prepareSettlementEntry, ensureNormalizeLoaded } from '../../src/lib/accountImport.js';
import { partializeStoreState, PERSIST_KEY } from '../../src/store/persistProjection.js';
import { applyPlainEditToDraft, rootKeyFor } from '../../src/store/editSlice.js';
import { makeOp } from '../../src/domain/edit/operations.js';

/** An OPAQUE dmLayer: one nested object, one order-observable array. */
const dmLayerFixture = () => ({
  'root:alpha': { kept: 'one', inner: { ordered: ['gamma', 'alpha', 'beta'] } },
  'root:omega': [{ ref: 'first' }, { ref: 'second' }],
});

/** An OPAQUE decree registry: an ORDERED array of two distinguishable entries. */
const decreesFixture = () => ([
  { ref: 'entry-one', payload: { rank: 1, tags: ['aa', 'bb'] } },
  { ref: 'entry-two', payload: { rank: 2, tags: ['bb', 'aa'] } },
]);

/** An edited settlement: allowlisted public content, a genuine DM field the
 *  `gallery_share_dm` opt-in DOES reveal, a DM scratch space it does not, and the
 *  two editor keys planted opaque. */
const editedSettlement = () => ({
  id: 'set-em-b3a', name: 'Ashford', tier: 'town', population: 1200,
  spatialLayout: { districts: ['dA'] },
  institutions: [{ id: 'inst.market', name: 'Market' }],
  npcs: [{ id: 'npc.varn', name: 'Lord Varn', role: 'Reeve', secret: 'the reeve weighs the grain twice' }],
  dossierNotes: 'the private scratch space',
  dmLayer: dmLayerFixture(),
  decrees: decreesFixture(),
});

const uneditedSettlement = () => ({
  id: 'set-plain', name: 'Redhollow', tier: 'village', population: 300,
  institutions: [{ id: 'inst.inn', name: 'The Inn' }],
});

const saveRow = (id, settlement) => ({
  id, name: settlement.name, tier: settlement.tier, settlement,
  config: { settType: settlement.tier }, campaignState: null,
});

/** ONE element of the list of versions a row held until 2026-12-24, as an older file or an old local row still has it: a
 *  whole settlement under a labelled, timestamped envelope (EM-B3e). */
const snapshot = (id, settlement) => ({
  id, ts: '2026-01-01T00:00:00.000Z', kind: 'manual', label: `snap ${id}`, settlement,
});

function expectByteEqual(actual, expected) {
  expect(actual).toEqual(expected);
  expect(JSON.stringify(actual)).toBe(JSON.stringify(expected));
}

/** Freeze a value and everything it nests, children first, so a write into the live store
 *  THROWS in this module's strict mode instead of being inherited by an expectation taken
 *  after the call. The fixtures below are acyclic by construction. */
function deepFreeze(value) {
  if (!value || typeof value !== 'object') return value;
  for (const inner of Object.values(value)) deepFreeze(inner);
  return Object.freeze(value);
}

describe('EM-B3a — neither editor key reaches a public projection, in either mode', () => {
  test('A3 — the DEFAULT fail-closed projection drops both keys and still projects the allowlisted content', () => {
    // The top-level allowlist is the mechanism, so it is asserted against the LIVE
    // constant with `spatialLayout` as the anchor: an allowlisted sibling that
    // travels the same projection path as the two exclusions, exactly as the
    // landed fogSessions arm anchors its own.
    expectAbsentWithAnchor(
      [...PUBLIC_TOPLEVEL_KEYS], 'dmLayer', 'spatialLayout', 'the public top-level key allowlist',
    );
    expectAbsentWithAnchor(
      [...PUBLIC_TOPLEVEL_KEYS], 'decrees', 'spatialLayout', 'the public top-level key allowlist',
    );

    const pub = toPublicSafe(editedSettlement());
    expect(pub.name).toBe('Ashford');
    expect(Array.isArray(pub.institutions)).toBe(true);
    expect(Object.hasOwn(pub, 'dmLayer')).toBe(false);
    expect(Object.hasOwn(pub, 'decrees')).toBe(false);
  });

  test('A8 — the DM-full share skips the allowlist gate and still refuses both keys', () => {
    const full = toPublicSafe(editedSettlement(), { full: true });

    // The owner's opt-in IS revealing DM content here: the NPC secret survives and
    // an allowlisted sibling survives, so this case cannot pass by the projection
    // returning nothing.
    expect(full.name).toBe('Ashford');
    expect(full.npcs[0].secret).toBe('the reeve weighs the grain twice');
    // `dossierNotes` is the LIVE ANCHOR for the two exclusions below: it proves the
    // explicit delete chain in the `full` branch actually ran, because the
    // fail-closed allowlist that would otherwise have dropped it is skipped here.
    expect(Object.hasOwn(full, 'dossierNotes')).toBe(false);
    expect(Object.hasOwn(full, 'dmLayer')).toBe(false);
    expect(Object.hasOwn(full, 'decrees')).toBe(false);
  });
});

describe('EM-B3a — HZ-TRAVEL: a fork, a backup export and a realm snapshot carry neither key', () => {
  test('A7 — the three travel surfaces, executed end to end', () => {
    // ── (i) A FORK IS A FRESH GENERATION ────────────────────────────────────────
    // The sample's seed is the generation ARGUMENT, never a config key, so a fork
    // re-derives a world from dials alone. Nothing carries over that could bring
    // an edit with it.
    const sample = SAMPLE_SETTLEMENTS.find((entry) => entry.id === 'sample-cnocby');
    expect(sample.tier).toBe('village');
    const forkedConfig = forkConfigFor(sample);
    expect(forkedConfig.customName).toBe('Cnocby');
    expect(Object.hasOwn(forkedConfig, 'seed')).toBe(false);
    const forked = generateSettlementPipeline(forkedConfig, null, {
      seed: forkSeedFor(sample, 'user-1234'), customContent: {},
    });
    expect(typeof forked.name).toBe('string');
    expect(Object.hasOwn(forked, 'dmLayer')).toBe(false);
    expect(Object.hasOwn(forked, 'decrees')).toBe(false);

    // ── (ii) THE BACKUP EXPORT, THE ONE SEAM OUT OF THE OWNER'S ACCOUNT ─────────
    const unedited = Object.freeze(saveRow('save-plain', uneditedSettlement()));
    const edited = saveRow('save-edited', editedSettlement());
    const payload = buildAccountExport({
      auth: { user: { email: 'keeper@example.com' }, displayName: 'Keeper', tier: 'free' },
      savedSettlements: [edited, unedited],
      campaigns: [],
    });
    const serializedExport = JSON.stringify(payload);

    // Anchored: the export demonstrably carries both saves and the edited world's
    // own content, so the two absences below are measuring an omission rather than
    // an empty export.
    expect(payload.settlements).toHaveLength(2);
    expect(payload.settlements[0].settlement.name).toBe('Ashford');
    expect(serializedExport.includes('"dmLayer"')).toBe(false);
    expect(serializedExport.includes('"decrees"')).toBe(false);

    // Every sibling field of the edited save survives BYTE-EXACT: the omission is
    // surgical, and the surviving key order is the entry's own.
    const expectedEdited = JSON.parse(JSON.stringify(edited));
    delete expectedEdited.settlement.dmLayer;
    delete expectedEdited.settlement.decrees;
    expectByteEqual(payload.settlements[0], expectedEdited);

    // ⭐ THE DORMANCY PROOF, and under veil-first it is EVERY account: no writer of
    // either key exists at this commit, so the unedited entry is the case 100% of
    // real saves take, and it must come back as the VERY OBJECT that went in. A
    // shallow-copy-always helper would silently move the bytes of every export
    // that has ever been taken.
    expect(payload.settlements[1]).toBe(unedited);

    // ── (iii) THE REALM SNAPSHOT, EVERY SECTION ENABLED ─────────────────────────
    // The hard-deny list is the mechanism, anchored on a member that was already
    // there, so the membership assertion cannot pass against an emptied list.
    expect([...WORLD_SNAPSHOT_HARD_DENY]).toContain('npcStates');
    expect([...WORLD_SNAPSHOT_HARD_DENY]).toContain('dmLayer');
    expect([...WORLD_SNAPSHOT_HARD_DENY]).toContain('decrees');

    const worldState = {
      schemaVersion: 4, tick: 3,
      calendar: { elapsedMonths: 30, month: 6, year: 3, season: 'summer' },
      simulationRules: { presetId: 'standard', propagationMode: 'regional', intensity: 'normal', migrationMode: 'open' },
      pantheon: { 'deity.sun': { tier: 'major', seats: 2, wins: 1, losses: 0 } },
      dispositionStats: { 'set-em-b3a': { wins: 2, losses: 1, score: 1 } },
      proposals: [],
      pulseHistory: [{
        tick: 3,
        selectedOutcomes: [{
          id: 'o1', applyMode: 'auto', headline: 'The market reopens',
          summary: 'Trade resumes along the road.', targetSaveId: 'set-em-b3a',
        }],
        impactDigest: [],
      }],
      // Planted on the realm as well, so the hard-deny arm is measured rather than
      // merely listed: the allowlist construction never reads them, and the final
      // scrub would drop them if it ever did.
      dmLayer: dmLayerFixture(),
      decrees: decreesFixture(),
    };
    const regionalGraph = {
      channels: [{
        id: 'wf:1', type: 'war_front', status: 'confirmed', visibility: 'public',
        from: 'set-plain', to: 'set-em-b3a', strength: 0.7, goods: [],
      }],
    };
    const snapshot = serializeWorldSnapshotPublic(
      worldState, regionalGraph,
      [{ id: 'set-em-b3a', name: 'Ashford', settlement: editedSettlement() },
        { id: 'set-plain', name: 'Redhollow', settlement: uneditedSettlement() }],
      { worldClock: true, chronicle: true, pantheon: true, warNetwork: true, dashboard: true },
    );
    const serializedSnapshot = JSON.stringify(snapshot);

    // Anchored: the snapshot demonstrably READ the member settlements (the siege's
    // target resolved to its display name) and every section is populated, so the
    // deep scan below is measuring a refusal rather than an empty snapshot.
    expect(snapshot.warNetwork.sieges[0].targetName).toBe('Ashford');
    expect(snapshot.worldClock.tick).toBe(3);
    expect(snapshot.chronicle[0].headlines[0].headline).toBe('The market reopens');
    expect(serializedSnapshot.includes('"dmLayer"')).toBe(false);
    expect(serializedSnapshot.includes('"decrees"')).toBe(false);
  });

  test('A6 — the IMPORT, the fourth surface this suite has always claimed, executed end to end', async () => {
    // ⭐ THE ARM THE DOCBLOCK ALREADY PROMISED. Design §12 item 4 names a fork, an
    // IMPORT and the gallery projection; A7 above executes fork, backup export and
    // realm snapshot. EM-B3a discharged the import row by REASONING ("the source is
    // already veiled"), which was correct and is not a runtime proof of the surface.
    // EM-B3d's strip makes it drivable, and this drives it. `prepareSettlementEntry`
    // is the one import door reachable headlessly, and it is the door the account
    // file, the reconciliation session and accountImportBody all route through.
    await ensureNormalizeLoaded();
    // `importedAt` is PINNED. Unpinned, the door stamps `new Date().toISOString()`, so
    // two runs differ by a millisecond and the byte-exact half below would be a flake.
    const META = { importedAt: '2026-01-01T00:00:00.000Z', sourceName: 'keeper-export' };
    const edited = prepareSettlementEntry(
      { name: 'Ashford', tier: 'town', settlement: editedSettlement() }, META,
    );
    expect(edited.ok).toBe(true);

    // Anchored: the door demonstrably RAN and demonstrably READ the record — the name,
    // the tier, an institution and the import stamp all survive — so the two absences
    // below measure an omission rather than an entry that was never built.
    expect(edited.entry.name).toBe('Ashford');
    expect(edited.entry.tier).toBe('town');
    expect(edited.entry.settlement.institutions).toEqual([{ id: 'inst.market', name: 'Market' }]);
    expect(edited.entry.settlement.importedFrom.source).toBe('account-export');

    // Neither key survives at ANY depth of the prepared entry.
    const serializedEntry = JSON.stringify(edited.entry);
    expect(serializedEntry.includes('"dmLayer"')).toBe(false);
    expect(serializedEntry.includes('"decrees"')).toBe(false);

    // Every sibling survives BYTE-EXACT beside the two omissions: the SAME settlement
    // imported WITHOUT the editor keys lands on the identical entry, so the strip took
    // exactly those two and moved nothing else anywhere through the door.
    const plain = { ...editedSettlement() };
    delete plain.dmLayer;
    delete plain.decrees;
    const unedited = prepareSettlementEntry(
      { name: 'Ashford', tier: 'town', settlement: plain }, META,
    );
    expect(unedited.ok).toBe(true);
    expectByteEqual(edited.entry, unedited.entry);
  });

  // B1 to B6 RE-AIMED (VERSIONS, 2026-12-24): a version stands on the server and begins with the row. No file carries one out and none
  // brings one in, so an edited one of an older file or an old local row crosses neither door at all.
  const LIFECYCLE = { importedAt: '2026-01-01T00:00:00.000Z', sourceName: 'keeper-export', restoreLifecycle: true };
  const exportOf = (saved) => buildAccountExport({
    auth: { user: { email: 'keeper@example.com' }, displayName: 'Keeper', tier: 'free' }, savedSettlements: [saved], campaigns: [],
  });

  test('B1 — the IMPORT at the configuration the product uses: no version of a file is brought in, and the settlement is told of it', async () => {
    await ensureNormalizeLoaded();
    const prepared = prepareSettlementEntry({
      name: 'Ashford',
      tier: 'town',
      settlement: editedSettlement(),
      versionHistory: [snapshot('v1', editedSettlement()), snapshot('v2', editedSettlement())],
    }, LIFECYCLE);
    expect(prepared.ok).toBe(true);
    // Anchored: the entry carries the world, so the absences below measure an omission rather than an emptied entry.
    expect(prepared.entry.name).toBe('Ashford');
    expect(prepared.entry.tier).toBe('town');
    expect(prepared.entry.settlement.institutions).toEqual([{ id: 'inst.market', name: 'Market' }]);
    expect(prepared.entry.settlement.importedFrom.source).toBe('account-export');
    const serializedEntry = JSON.stringify(prepared.entry);
    expect(serializedEntry.includes('snap v')).toBe(false);
    expect(serializedEntry.includes('"dmLayer"')).toBe(false);
    expect(serializedEntry.includes('"decrees"')).toBe(false);
    expect(prepared.restoreNotices.map((notice) => notice.reason)).toEqual(['Its earlier versions were left out.']);
  });

  test('B2 — the EXPORT, the parity arm: no version leaves the account, and the live settlement leaves stripped', () => {
    const edited = {
      ...saveRow('save-edited', editedSettlement()),
      versionHistory: [snapshot('v1', editedSettlement())],
    };
    const payload = exportOf(edited);
    const serializedExport = JSON.stringify(payload);
    // Anchored: the export demonstrably carries the save and its name.
    expect(payload.settlements).toHaveLength(1);
    expect(payload.settlements[0].name).toBe('Ashford');
    expect(serializedExport.includes('snap v1')).toBe(false);
    expect(serializedExport.includes('"dmLayer"')).toBe(false);
    expect(serializedExport.includes('"decrees"')).toBe(false);
    // Every sibling survives BYTE-EXACT: the omission is surgical, and the surviving key order is the entry's own.
    const expectedEdited = JSON.parse(JSON.stringify(edited));
    delete expectedEdited.settlement.dmLayer;
    delete expectedEdited.settlement.decrees;
    delete expectedEdited.versionHistory;
    expectByteEqual(payload.settlements[0], expectedEdited);
  });

  test('B3 — DORMANCY: a row that holds neither key and no version is handed back as the very object it was', async () => {
    await ensureNormalizeLoaded();
    // (i) an export row carrying neither key and no version: BY REFERENCE.
    const plain = saveRow('save-plain', uneditedSettlement());
    const unedited = Object.freeze(plain);
    expect(exportOf(unedited).settlements[0]).toBe(unedited);
    // (ii) one with a list of them, empty or not, loses that key alone, its settlement by reference.
    for (const versionHistory of [[], [snapshot('v1', uneditedSettlement())]]) {
      const held = Object.freeze({ ...plain, versionHistory });
      const out = exportOf(held).settlements[0];
      expectByteEqual(out, unedited);
      expect(out.settlement).toBe(held.settlement);
    }
    // (iii) an ABSENT and an EMPTY list tell nothing at the import; a NON-ARRAY one tells and throws nothing.
    const told = (versionHistory) => prepareSettlementEntry({ name: 'Redhollow', tier: 'village', settlement: uneditedSettlement(), versionHistory }, LIFECYCLE);
    expect([told(undefined).restoreNotices, told([]).restoreNotices]).toEqual([undefined, undefined]);
    expect(told('nonsense').restoreNotices).toHaveLength(1);
    expect(told('nonsense').entry.settlement.name).toBe('Redhollow');
  });

  test('B5 — a MALFORMED list never throws and never swallows, on both doors', async () => {
    await ensureNormalizeLoaded();
    const malformed = () => ([
      null, undefined, 'a string', 7, [], { id: 'no-settlement' },
      { id: 'arr', settlement: [] }, { id: 'nul', settlement: null },
      snapshot('good', editedSettlement()),
    ]);
    const imported = prepareSettlementEntry({
      name: 'Ashford', tier: 'town', settlement: uneditedSettlement(), versionHistory: malformed(),
    }, LIFECYCLE);
    const payload = exportOf({ ...saveRow('save-mal', uneditedSettlement()), versionHistory: malformed() });
    // Anchored: the settlement beside the bad list came through both doors.
    expect(imported.entry.settlement.name).toBe('Redhollow');
    expect(payload.settlements[0].settlement.name).toBe('Redhollow');
    for (const out of [JSON.stringify(imported.entry), JSON.stringify(payload)]) {
      expect(['snap good', 'no-settlement', 'a string', '"dmLayer"', '"decrees"'].filter((what) => out.includes(what))).toEqual([]);
    }
  });

  test('B6 — the strip is a READ of the live store: a deep-frozen edited save exports stripped and comes back unmoved', () => {
    // The expectation is captured BEFORE the call and the store is DEEP-FROZEN: a read projection is never a write base, and an
    // export is a read.
    const live = {
      ...saveRow('save-edited', editedSettlement()),
      versionHistory: [snapshot('v1', editedSettlement())],
    };
    deepFreeze(live);
    const beforeSerialized = JSON.stringify(live);
    const payload = exportOf(live);
    // Anchored: the export demonstrably ran, carried the save and DID strip, so the identity below measures a non-mutation.
    expect(payload.settlements).toHaveLength(1);
    expect(payload.settlements[0].name).toBe('Ashford');
    expect(Object.hasOwn(payload.settlements[0], 'versionHistory')).toBe(false);
    expect(JSON.stringify(payload).includes('"dmLayer"')).toBe(false);
    // The live store is BYTE-UNMOVED, and both keys are still on both of its levels.
    expect(JSON.stringify(live)).toBe(beforeSerialized);
    expect([
      Object.hasOwn(live.settlement, 'dmLayer'),
      Object.hasOwn(live.settlement, 'decrees'),
      Object.hasOwn(live.versionHistory[0].settlement, 'dmLayer'),
      Object.hasOwn(live.versionHistory[0].settlement, 'decrees'),
    ]).toEqual([true, true, true, true]);
  });

  test('A5b — a REAL layer, written by EM-C4a\'s own writer, reaches no fork, no import, neither gallery projection, no export and no anonymous envelope', async () => {
    // ⭐ THE CHARTER'S TRAIN EM-T7 STOP. Every case above plants its layer by hand,
    // because the veil landed before the writer existed. EM-C4a IS that writer, so this
    // case asks the only question a fixture cannot: does the layer the PRODUCT writes
    // travel? The layer below is produced by `applyPlainEditToDraft` through the
    // declaration table and the real dmLayer leaf; nothing here spells its interior.
    await ensureNormalizeLoaded();
    const SAVE_ID = 'save-real-layer';
    const plain = { ...editedSettlement() };
    delete plain.dmLayer;
    delete plain.decrees;
    const state = {
      activeSaveId: SAVE_ID,
      phase: 'draft',
      savedSettlements: [{ id: SAVE_ID, name: 'Ashford' }],
      settlement: plain,
    };
    const coords = rootKeyFor('npc', 'npc.varn', 'role');
    const written = await applyPlainEditToDraft(
      () => state,
      (recipe) => { recipe(state); },
      {
        saveId: SAVE_ID,
        op: makeOp('set-field', { kind: 'npc', id: 'npc.varn' }, { field: 'role', value: 'Warden' }),
        rootKey: coords.key,
        value: 'Warden',
      },
    );

    // The writer really wrote, and the layer really is the product's own: its one root
    // key and its value are the TRACERS every surface below is scanned for, which is a
    // stronger question than the key NAME alone that the cases above ask.
    expect(written.ok).toBe(true);
    expect(written.keys).toEqual([coords.key]);
    const edited = state.settlement;
    expect(edited.dmLayer.roots[coords.key]).toBe('Warden');
    const tracers = (text) => [coords.key, '"dmLayer"'].filter((needle) => text.includes(needle));
    expect(tracers(JSON.stringify(edited))).toEqual([coords.key, '"dmLayer"']);

    // ── (i) A FORK IS A FRESH GENERATION ────────────────────────────────────────────
    const sample = SAMPLE_SETTLEMENTS.find((entry) => entry.id === 'sample-cnocby');
    const forked = generateSettlementPipeline(forkConfigFor(sample), null, {
      seed: forkSeedFor(sample, 'user-1234'), customContent: {},
    });
    expect(typeof forked.name).toBe('string');
    expect(tracers(JSON.stringify(forked))).toEqual([]);

    // ── (ii) THE IMPORT DOOR, at the configuration the product uses ─────────────────
    const META = {
      importedAt: '2026-01-01T00:00:00.000Z', sourceName: 'keeper-export', restoreLifecycle: true,
    };
    const imported = prepareSettlementEntry({
      name: 'Ashford', tier: 'town', settlement: edited, versionHistory: [snapshot('v1', edited)],
    }, META);
    expect(imported.ok).toBe(true);
    expect(imported.entry.name).toBe('Ashford');
    expect(Object.hasOwn(imported.entry, 'versionHistory')).toBe(false);
    expect(imported.entry.settlement.institutions).toEqual([{ id: 'inst.market', name: 'Market' }]);
    expect(tracers(JSON.stringify(imported.entry))).toEqual([]);

    // ── (iii) BOTH GALLERY PROJECTIONS ──────────────────────────────────────────────
    const shared = toPublicSafe(edited);
    const full = toPublicSafe(edited, { full: true });
    expect(shared.name).toBe('Ashford');
    expect(full.npcs[0].secret).toBe('the reeve weighs the grain twice');
    expect(full.npcs[0].role).toBe('Warden');
    expect(tracers(JSON.stringify(shared))).toEqual([]);
    expect(tracers(JSON.stringify(full))).toEqual([]);

    // ── (iv) THE BACKUP EXPORT ──────────────────────────────────────────────────────
    const payload = buildAccountExport({
      auth: { user: { email: 'keeper@example.com' }, displayName: 'Keeper', tier: 'free' },
      savedSettlements: [{ ...saveRow(SAVE_ID, edited), versionHistory: [snapshot('v1', edited)] }],
      campaigns: [],
    });
    expect(payload.settlements).toHaveLength(1);
    expect(Object.hasOwn(payload.settlements[0], 'versionHistory')).toBe(false);
    expect(payload.settlements[0].settlement.npcs[0].role).toBe('Warden');
    expect(tracers(JSON.stringify(payload))).toEqual([]);

    // ── (v) THE ANONYMOUS ENVELOPE, WHICH IS GATED AND NEVER STRIPPED ───────────────
    // EM-B3a's own ruling (tests/store/decreeRegistryPersistence.test.js A6): the device
    // slot is GATED on origin, not scrubbed. A layer can only exist on a SIGNED-IN
    // account (EM-C4a §2.5: the executor refuses a command with no owner context before
    // any writer), so the question this arm asks is the real one - does an account's
    // edited world reach the shared device slot? Another tab's world is planted first,
    // so the answer is measured against a live slot rather than an empty one.
    const priorStorage = globalThis.localStorage;
    const data = new Map();
    globalThis.localStorage = {
      getItem: (key) => data.get(String(key)) ?? null,
      setItem: (key, value) => { data.set(String(key), String(value)); },
      removeItem: (key) => { data.delete(String(key)); },
      clear: () => data.clear(),
    };
    try {
      const otherTab = { settlement: uneditedSettlement(), lastSeed: 'seed-other' };
      globalThis.localStorage.setItem(PERSIST_KEY, JSON.stringify({ state: { anonDraft: otherTab }, version: 2 }));
      const blob = partializeStoreState({
        auth: { user: { id: 'keeper' } },
        draftOrigin: 'account',
        settlement: edited,
        lastSeed: 'seed-edited',
        config: { settType: 'town' },
        displayPrefs: { theme: 'dark' },
      });
      // Anchored: the projection really ran, so the absence below is a refusal rather than an empty blob. No town is on the device
      // any more (2026-12-25, store/tabDraft.js), so the one planted there is not written back either.
      expect(blob.config).toEqual({ settType: 'town' });
      expect(blob.anonDraft).toBeNull();
      expect(tracers(JSON.stringify(blob))).toEqual([]);
    } finally {
      if (priorStorage === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = priorStorage;
    }
  });
});
