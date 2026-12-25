/**
 * editTravel.test.js — EM-B3a cases A3, A7, A8. ARCH §8 instrument 8.
 *
 * HZ-TRAVEL, PROVED AT RUNTIME: the settlement editor's two persisted keys —
 * `dmLayer` and `decrees` — travel NOWHERE. Not into a fork,
 * not into the gallery projection in either mode, and not into a realm snapshot.
 * (The owner's own file and its way back in, with cases A6 and B1 to B6, went on 2026-12-25; an import from the
 * Gallery is asked in importScrub.test.js.) This is a RUNTIME suite by design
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
 * WRITTEN BY `src/store/editSlice.js` (never `src/domain/edit/**`) through all three surfaces.
 *
 * @enforced-by this test
 */
import { describe, test, expect, vi } from 'vitest';

// Pin the supabase client dark so this suite is headless and deterministic.
vi.mock('../../src/lib/supabase.js', () => ({
  supabase: null, isConfigured: false, setSessionPersistence: () => {},
}));

import { toPublicSafe, PUBLIC_TOPLEVEL_KEYS } from '../../src/domain/display/publicSafe.js';
import {
  serializeWorldSnapshotPublic,
  WORLD_SNAPSHOT_HARD_DENY,
} from '../../src/domain/display/worldSnapshotPublic.js';
import { SAMPLE_SETTLEMENTS, forkConfigFor, forkSeedFor } from '../../src/data/sampleSettlements.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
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

describe('EM-B3a — HZ-TRAVEL: a fork and a realm snapshot carry neither key', () => {
  test('A7 — the two travel surfaces, executed end to end', () => {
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

    // ── (ii) THE REALM SNAPSHOT, EVERY SECTION ENABLED ─────────────────────────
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

  test('A5b — a REAL layer, written by EM-C4a\'s own writer, reaches no fork, neither gallery projection and no anonymous envelope', async () => {
    // ⭐ THE CHARTER'S TRAIN EM-T7 STOP. Every case above plants its layer by hand,
    // because the veil landed before the writer existed. EM-C4a IS that writer, so this
    // case asks the only question a fixture cannot: does the layer the PRODUCT writes
    // travel? The layer below is produced by `applyPlainEditToDraft` through the
    // declaration table and the real dmLayer leaf; nothing here spells its interior.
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

    // ── (ii) BOTH GALLERY PROJECTIONS ──────────────────────────────────────────────
    const shared = toPublicSafe(edited);
    const full = toPublicSafe(edited, { full: true });
    expect(shared.name).toBe('Ashford');
    expect(full.npcs[0].secret).toBe('the reeve weighs the grain twice');
    expect(full.npcs[0].role).toBe('Warden');
    expect(tracers(JSON.stringify(shared))).toEqual([]);
    expect(tracers(JSON.stringify(full))).toEqual([]);

    // ── (iii) THE ANONYMOUS ENVELOPE, WHICH IS GATED AND NEVER STRIPPED ───────────────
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
