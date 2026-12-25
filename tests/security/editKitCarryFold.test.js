/**
 * editKitCarryFold.test.js (security, by guarantee; EDIT KIT 3, K6.1 point 2 with the chair's ruling of 22:04 UTC, (c)): THE
 * FOLD'S FIFTH HOME. When a town's people or history are regenerated, what the maker hid stays hidden, and what the maker showed
 * or wrote passes to no other thing. Driven through the STORE against the REAL pipeline, as the pins' remap is
 * (tests/store/pinnedNpcRegenRemap.test.js, whose fixture this borrows: under its pinned mint an authored person moves).
 */
import { describe, test, expect, beforeAll, beforeEach, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false },
}));
vi.mock('../../src/lib/gallery.js', () => ({ updateGalleryMetadata: vi.fn(() => Promise.resolve()) }));
vi.mock('../../src/kernel/prng.js', async (importOriginal) => ({
  ...(await importOriginal()),
  generateSeed: () => 'pins-regen-remap-fixed',
}));

import { updateGalleryMetadata } from '../../src/lib/gallery.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { readShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';

const SAVE_ID = 'save.veil';
const CFG = { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' };
const stubSlice = () => ({
  auth: { user: null, tier: 'free', loading: false }, config: { ...CFG },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true,
  isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50,
  setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
});
const makeStore = () => create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
const reloaded = (v) => JSON.parse(JSON.stringify(v));
const deltasOf = (o) => readShareVeil(o).deltas.map((d) => `${d.address}=${d.hidden}`).sort();
const trues = (o) => Object.entries(o || {}).filter(([k, e]) => k !== '$veil' && e && e.revealDm === true).map(([k]) => k).sort();

let store;
let town;
/** The birth and its kept person's place in the list: the lowest pins-store-regen-# of twelve, and in it the first person from the third on, whom the pinned mint moves.
 * RE-KEYED 2026-12-25: pins-store-regen-19's twelfth person -> this search (today pins-store-regen-0's eleventh, the abbess, from the friary to the hospital): the
 * goals and the ties follow the final places since 2026-12-24, the lists stand in another order, and no twelfth person of the first eighty births moves. */
let found = null;
beforeAll(async () => {
  const { generateSettlementPipeline, regenNPCsPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  for (let n = 0; n < 12 && !found; n += 1) {
    const born = reloaded(generateSettlementPipeline(CFG, null, { seed: `pins-store-regen-${n}`, customContent: {} }));
    for (let k = 2; k < born.npcs.length && !found; k += 1) {
      const held = reloaded(born);
      held.npcs[k]._authored = true;
      const after = regenNPCsPipeline(held, held.config, { seed: 'pins-regen-remap-fixed' }).npcs.find((c) => c.name === held.npcs[k].name);
      if (after && galleryMemberKey(after) !== galleryMemberKey(held.npcs[k])) found = { born, k };
    }
  }
}, 180_000);
beforeEach(() => {
  vi.clearAllMocks();
  store = makeStore();
  expect(found, 'premise: a kept person whom the pinned mint moves').toBeTruthy();
  town = reloaded(found.born);
  town.npcs[found.k]._authored = true;
}, 90_000);

function seat(overrides) {
  store.setState({
    settlement: town, config: town.config, activeSaveId: SAVE_ID,
    savedSettlements: [{ id: SAVE_ID, name: town.name, settlement: town, gallery_member_overrides: overrides }],
  });
}
const row = () => store.getState().savedSettlements.find((s) => s.id === SAVE_ID);

describe('the people regenerated: the fold carries the share\'s hides and showings', () => {
  test('a kept person who moves is hidden after, and the old place too; a showing follows them; a showing on a replaced person is gone', async () => {
    const keeper = galleryMemberKey(town.npcs[found.k]);
    const other = galleryMemberKey(town.npcs[0]);
    const third = galleryMemberKey(town.npcs[1]);
    expect(new Set([keeper, other, third]).size).toBe(3);
    const overrides = {
      ...writeShareVeil(null, [
        { address: `card:npc:${keeper}`, hidden: true },
        { address: `field:npc:${keeper}:secret`, hidden: false },
        { address: `field:npc:${other}:secret`, hidden: false },
        { address: `card:npc:${third}`, hidden: true },
      ]),
    };
    overrides[other] = { ...(overrides[other] || {}), allowImport: false };
    overrides[third] = { ...(overrides[third] || {}), allowImport: true };
    const withTrue = { ...overrides, [other]: { ...overrides[other], revealDm: true } };
    seat(withTrue);

    await store.getState().regenSection('npcs');

    const survivor = store.getState().settlement.npcs.find((n) => n.name === town.npcs[found.k].name);
    const moved = galleryMemberKey(survivor);
    // NON-VACUITY: the keeper must inherit a different key
    expect(moved).not.toBe(keeper);
    const out = row().gallery_member_overrides;
    expect(deltasOf(out)).toEqual([
      `card:npc:${keeper}=true`, `card:npc:${moved}=true`, `card:npc:${third}=true`,
      `field:npc:${moved}:secret=false`,
    ].sort());
    expect(trues(out)).toEqual([]);
    expect(out[other]).toEqual({ allowImport: false });
    expect(out[third]).toEqual({ allowImport: true, revealDm: false });
    // K6.1 (3): the report rides the regeneration's delta, the things by their own names
    const hand = store.getState().lastRegenerationDelta.hand;
    const nowAt = (key) => store.getState().settlement.npcs.find((n) => galleryMemberKey(n) === key);
    expect(hand.showingsTaken).toEqual([{ name: town.npcs[0].name }]);
    expect(hand.hidden).toContainEqual({ kind: 'npc', name: nowAt(third).name });
    expect(hand.hidden).not.toContainEqual({ kind: 'npc', name: survivor.name });
    // the save writes it: the share's own writer, once, with what the store holds
    expect(updateGalleryMetadata).toHaveBeenCalledTimes(1);
    expect(updateGalleryMetadata.mock.calls[0]).toEqual([SAVE_ID, { memberOverrides: out }]);
  }, 90_000);

  test('nothing to carry: the row keeps the very overrides it had and nothing is written', async () => {
    const overrides = writeShareVeil(null, [{ address: 'card:event:event.x', hidden: true }]);
    seat(overrides);
    await store.getState().regenSection('npcs');
    expect(row().gallery_member_overrides).toBe(overrides);
    expect(updateGalleryMetadata).not.toHaveBeenCalled();
  }, 90_000);
});

describe('(c) history regenerated: every writing on a person stays as it was', () => {
  test('showings, trues and hides on people are untouched, and nothing is written', async () => {
    const a = galleryMemberKey(town.npcs[0]);
    const b = galleryMemberKey(town.npcs[1]);
    const overrides = { ...writeShareVeil(null, [{ address: `field:npc:${a}:secret`, hidden: false }, { address: `card:npc:${b}`, hidden: true }]) };
    overrides[a] = { revealDm: true };
    seat(overrides);
    store.setState((s) => { s.savedSettlements[0].dossier_edits = [{ part: 'part:history.founding', field: ['reason'], html: '<p>mine</p>' }]; });
    await store.getState().regenSection('history');
    expect(row().gallery_member_overrides).toBe(overrides);
    // K6.1 (3): the founding's words stand and are told; no person is told of
    const hand = store.getState().lastRegenerationDelta.hand;
    expect(hand.wordsStand).toEqual([{ part: 'part:history.founding', name: 'Founding' }]);
    expect(hand.showingsTaken).toEqual([]);
    expect(hand.hidden).toEqual([]);
    expect(updateGalleryMetadata).not.toHaveBeenCalled();
  }, 90_000);
});
