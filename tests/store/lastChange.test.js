/**
 * tests/store/lastChange.test.js: THE LAST SAVED CHANGE, TAKEN BACK AND BROUGHT BACK (UNDO 1; the owner's words of 08:02 and 08:04 UTC on
 * 2026-12-22). Through the store's own settlement slice and the real outbox, the save service mocked at its edge, its server holding its
 * own row and stamping each record it takes, as the real one does.
 *
 * HELD, for each road a settlement is changed by: "Undo" gives what stood before letter for letter, "Redo" what stood after; a second
 * change replaces the first; a write that fails moves nothing; a row changed elsewhere drops the change and nothing is written; an eye
 * neither counts nor clears; a press that writes two things is one change; a hide standing at a renamed power's card stands at its
 * card after "Undo" too.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const server = vi.hoisted(() => ({ row: /** @type {any} */ (null), refuse: 0, refusePart: 0, refuseEye: 0, asked: /** @type {any[]} */ ([]) }));
const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    isConfigured: true,
    update: vi.fn(async (_id, partial) => {
      if (server.refuse > 0) { server.refuse -= 1; throw new Error('offline'); }
      for (const k of ['name', 'aiData', 'campaignState']) if (partial[k] !== undefined) server.row = { ...server.row, [k]: copy(partial[k]) };
      if (partial.settlement !== undefined) server.row = { ...server.row, settlement: { ...copy(partial.settlement), publicProse: { stamp: Math.random() } } };
      return 'save-1';
    }),
    read: vi.fn(async (id) => (String(id) === 'save-1' && server.row ? copy(server.row) : null)),
  },
}));
vi.mock('../../src/lib/dossierEdits.js', () => ({
  saveDossierPart: vi.fn(async (_id, part, entries) => {
    if (server.refusePart > 0) { server.refusePart -= 1; throw new Error('offline'); }
    server.row = { ...server.row, dossier_edits: [...(server.row.dossier_edits || []).filter((/** @type {any} */ e) => e.part !== part), ...entries.map((/** @type {any} */ e) => ({ part, ...e }))] };
    return copy(server.row.dossier_edits);
  }),
  setDossierEye: vi.fn(async (_id, address, closed) => {
    if (server.refuseEye > 0) { server.refuseEye -= 1; throw new Error('offline'); }
    server.asked.push([address, closed]);
    server.row = { ...server.row, gallery_member_overrides: { ...writeShareVeil(null, [...writingsOf(server.row.gallery_member_overrides).filter((w) => w.address !== address).map((w) => ({ address: w.address, hidden: w.hidden })), { address, hidden: closed }]) } };
    return copy(server.row.gallery_member_overrides);
  }),
  writeSwitchToRow: vi.fn(),
}));

import { saves } from '../../src/lib/saves.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { updateDossierNotesAction } from '../../src/store/aiDossierPinActions.js';
import { applyTownEditChange, beginTownEdit, saveTownEdit, TOWN_EDIT_KEY } from '../../src/store/townEditSession.js';
import { kindsByWord, runTownChange } from '../../src/domain/townEdit/door.js';
import { OP_KIND_BARRIER, activateOutboxOwner, peekOps, resetOutbox, setOutboxClock, setOutboxScheduler } from '../../src/store/outbox.js';
import { asOneChange, lastChangeOf, partEntriesOf, rememberChange, TOWN_EDIT_KEY_NAME } from '../../src/store/lastChange.js';
import { pressLastChange } from '../../src/components/lastChange/pressLastChange.js';
import { saveDossierPart } from '../../src/lib/dossierEdits.js';
import { closedCardAddresses } from '../../src/components/editKit/editKitState.js';
import { saveRemoval } from '../../src/components/townPages/partRemoval.js';
import { writingsOf } from '../../src/components/townPages/renameHides.js';
import { writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';

const PAINT_SIGN = {
  kind: 'paint-sign',
  /** @param {any} settlement @param {any} change */
  apply(settlement, change) {
    settlement.signs = [...(settlement.signs || []), change.words];
    return { ok: true, settlement, delta: [{ op: 'change', thing: { kind: 'part', name: 'signs' }, cause: 'sign_painted' }], left: [] };
  },
};
/** A power renamed in place, as the door's own kind does. */
const RENAME = {
  kind: 'rename-powers',
  /** @param {any} settlement @param {any} change */
  apply(settlement, change) {
    for (const [a, b] of change.renames) for (const f of settlement.powerStructure.factions) if (f.faction === a) f.faction = b;
    return { ok: true, settlement, delta: [{ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, cause: 'renamed' }], left: [] };
  },
};
const door = (/** @type {unknown} */ save, /** @type {unknown} */ change) => runTownChange(kindsByWord({ PAINT_SIGN, RENAME }), save, change);
const TOWN = () => ({ name: 'Ashford', arrivalScene: 'Ashford stands on the river.', npcs: [{ id: 'npc_1', name: 'Wynn' }], seed: 's', nameSetByOwner: 'Ashford',
  powerStructure: { factions: [{ faction: 'Old Guard', power: 30 }, { faction: 'Merchants', power: 20 }] } });
const ENTRY = (/** @type {string} */ html) => ({ field: ['desc'], html, font: 'lora', size: 'body', ink: 'ink' });
const ROW = () => ({ id: 'save-1', name: 'Ashford', timestamp: '2026-12-18T10:00:00.000Z', settlement: TOWN(), campaignState: { phase: 'draft', eventLog: [] },
  dossier_edits: [{ part: 'part:history.founding', ...ENTRY('Mine.') }], gallery_member_overrides: null, aiData: { aiSettlement: null, dossierNotes: { dmNotes: 'old', aiGuidance: 'ctx' } } });

function makeStore() {
  const store = create(immer((set, get) => ({ ...createSettlementSlice(set, get), savedSettlements: [ROW()], activeSaveId: 'save-1', settlement: TOWN(), campaigns: [], campaignsLoaded: true,
    updateDossierNotes: (/** @type {any} */ id, /** @type {any} */ n) => updateDossierNotesAction(get, id, n) })));
  return { get: /** @type {() => any} */ (store.getState), set: /** @type {any} */ (store.setState) };
}
const unstamped = (/** @type {any} */ s) => { const { publicProse: _p, ...rest } = copy(s); return rest; };
const rowOf = (/** @type {any} */ get) => get().savedSettlements[0];
const waiting = () => peekOps().filter((o) => o.kind !== OP_KIND_BARRIER);
/** One change through the working copy and "Save". */
async function save(/** @type {any} */ get, /** @type {any} */ set, /** @type {any} */ change) {
  expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
  expect(await applyTownEditChange(get, set, change, { door })).toMatchObject({ ok: true });
  return saveTownEdit(get, set);
}
const paint = (/** @type {string} */ words) => ({ kind: 'paint-sign', words });
const held = (/** @type {any} */ get) => lastChangeOf(get());

beforeEach(() => {
  const data = new Map();
  globalThis.localStorage = /** @type {any} */ ({ getItem: (/** @type {any} */ k) => (data.has(String(k)) ? data.get(String(k)) : null),
    setItem: (/** @type {any} */ k, /** @type {any} */ v) => { data.set(String(k), String(v)); }, removeItem: (/** @type {any} */ k) => { data.delete(String(k)); }, clear: () => { data.clear(); } });
  setOutboxClock(() => 1_000_000);
  setOutboxScheduler(null);
  resetOutbox();
  activateOutboxOwner('test-owner');
  Object.assign(server, { row: ROW(), refuse: 0, refusePart: 0, refuseEye: 0, asked: [] });
  vi.mocked(saves.update).mockClear();
  vi.mocked(saveDossierPart).mockClear();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

/** The three other roads as their pages save and remember them. */
const ROADS = {
  part: async (/** @type {any} */ get, /** @type {any} */ set) => {
    const before = partEntriesOf(rowOf(get).dossier_edits, 'part:history.founding');
    const list = await saveDossierPart('save-1', 'part:history.founding', [ENTRY('Other words.')]);
    get().updateSavedSettlement('save-1', { dossier_edits: list });
    rememberChange(get, set, 'save-1', { road: 'part', address: 'part:history.founding', before, after: partEntriesOf(list, 'part:history.founding') });
  },
  name: async (/** @type {any} */ get, /** @type {any} */ set) => {
    /** @type {any} */ let landing;
    get().renameSettlement('save-1', 'Brook', (/** @type {any} */ p) => { landing = p; });
    expect(await landing).toBe(true);
    rememberChange(get, set, 'save-1', { road: 'name', before: 'Ashford', after: 'Brook' });
  },
  notes: async (/** @type {any} */ get, /** @type {any} */ set) => {
    await get().updateDossierNotes('save-1', { dmNotes: 'new', aiGuidance: 'ctx' });
    rememberChange(get, set, 'save-1', { road: 'notes', before: { dmNotes: 'old', aiGuidance: 'ctx' }, after: { dmNotes: 'new', aiGuidance: 'ctx' } });
  },
  record: async (/** @type {any} */ get, /** @type {any} */ set) => { expect(await save(get, set, paint('Inn'))).toMatchObject({ ok: true, written: true }); },
};
/** What each road moves, on the device and on the server. */
const read = {
  part: (/** @type {any} */ r) => partEntriesOf(r.dossier_edits, 'part:history.founding'),
  name: (/** @type {any} */ r) => [r.name, unstamped(r.settlement).name, r.settlement.arrivalScene],
  notes: (/** @type {any} */ r) => [r.aiData.dossierNotes.dmNotes, r.aiData.dossierNotes.aiGuidance],
  record: (/** @type {any} */ r) => unstamped(r.settlement),
};

describe('each road: "Undo" gives what stood before, "Redo" what stood after', () => {
  for (const road of /** @type {Array<keyof typeof ROADS>} */ (Object.keys(ROADS))) {
    it(`${road}: there and back, letter for letter, on this device and on the server`, async () => {
      const { get, set } = makeStore();
      const before = read[road](rowOf(get));
      await ROADS[road](get, set);
      const after = read[road](rowOf(get));
      expect(after).not.toEqual(before);
      expect(held(get)).toMatchObject({ undone: false, working: false });
      await pressLastChange(get, set);
      expect(held(get)).toMatchObject({ undone: true, failed: false });
      expect(read[road](rowOf(get))).toEqual(before);
      expect(read[road](server.row)).toEqual(before);
      await pressLastChange(get, set);
      expect(held(get)).toMatchObject({ undone: false });
      expect(read[road](rowOf(get))).toEqual(after);
      expect(read[road](server.row)).toEqual(after);
      expect(waiting()).toEqual([]);
    });
    it(`${road}: a write that fails moves nothing, leaves nothing to land later, and says so`, async () => {
      const { get, set } = makeStore();
      await ROADS[road](get, set);
      const row = copy(rowOf(get)); const served = copy(server.row); const live = copy(get().settlement);
      server.refuse = 9; server.refusePart = 9;
      await pressLastChange(get, set);
      expect(held(get)).toMatchObject({ undone: false, working: false, failed: true });
      expect(rowOf(get)).toEqual(row);
      expect(get().settlement).toEqual(live);
      expect(server.row).toEqual(served);
      expect(waiting()).toEqual([]);
      server.refuse = 0; server.refusePart = 0;
      await pressLastChange(get, set);
      expect(held(get)).toMatchObject({ undone: true, failed: false });
    });
    it(`${road}: changed on another device, the change is dropped and nothing is written`, async () => {
      const { get, set } = makeStore();
      await ROADS[road](get, set);
      server.row = { ...server.row, name: 'Elsewhere', settlement: { ...server.row.settlement, name: 'Elsewhere' }, dossier_edits: [], aiData: { dossierNotes: { dmNotes: 'theirs', aiGuidance: '' } } };
      vi.mocked(saves.update).mockClear(); vi.mocked(saveDossierPart).mockClear();
      await pressLastChange(get, set);
      expect(held(get)).toBeNull();
      expect(saves.update).not.toHaveBeenCalled();
      expect(saveDossierPart).not.toHaveBeenCalled();
    });
  }
});

describe('one change, one step', () => {
  it('a second change replaces the first, and one made after "Undo" takes the place of "Redo"', async () => {
    const { get, set } = makeStore();
    await ROADS.record(get, set);
    await ROADS.notes(get, set);
    expect(held(get)?.halves.map((h) => h.road)).toEqual(['notes']);
    await pressLastChange(get, set);
    await save(get, set, paint('Mill'));
    expect(held(get)).toMatchObject({ undone: false });
    await pressLastChange(get, set);
    expect(rowOf(get).settlement.signs).toEqual(['Inn']);
  });
  it('a Save that fails is not remembered and leaves the change held before it', async () => {
    const { get, set } = makeStore();
    await ROADS.record(get, set);
    server.refuse = 1;
    expect(await save(get, set, paint('Mill'))).toEqual({ ok: false, code: 'save_failed' });
    expect(held(get)?.halves[0].after.signs).toEqual(['Inn']);
  });
  it('an eye neither counts nor clears', async () => {
    const { get, set } = makeStore();
    await ROADS.record(get, set);
    const was = held(get);
    get().updateSavedSettlement('save-1', { gallery_member_overrides: { shown: true } });
    server.row = { ...server.row, gallery_member_overrides: { shown: true } };
    expect(held(get)).toBe(was);
    await pressLastChange(get, set);
    expect(held(get)).toMatchObject({ undone: true });
    expect(server.row.gallery_member_overrides).toEqual({ shown: true });
  });
  it('a record is dropped once the settlement is in play, and under another account', async () => {
    const { get, set } = makeStore();
    await ROADS.record(get, set);
    set((/** @type {any} */ d) => { d.savedSettlements[0].campaignState = { phase: 'canon' }; });
    await pressLastChange(get, set);
    expect(held(get)).toBeNull();
    const other = makeStore();
    server.row = ROW();
    await ROADS.record(other.get, other.set);
    other.set((/** @type {any} */ d) => { d.auth = { user: { id: 'someone-else' } }; });
    await pressLastChange(other.get, other.set);
    expect(held(other.get)).toBeNull();
    expect(server.row.settlement.signs).toEqual(['Inn']);
  });
  it('an undone change of the notes never lays an older narration', async () => {
    const { get, set } = makeStore();
    await ROADS.notes(get, set);
    get().updateSavedSettlement('save-1', { aiData: { ...rowOf(get).aiData, aiSettlement: { told: 'later' } } });
    server.row = { ...server.row, aiData: copy(rowOf(get).aiData) };
    await pressLastChange(get, set);
    expect(server.row.aiData.aiSettlement).toEqual({ told: 'later' });
    expect(server.row.aiData.dossierNotes.dmNotes).toBe('old');
  });
  it('a rename taken back in play adds its line to the chronicle, as any rename does', async () => {
    const { get, set } = makeStore();
    const play = { phase: 'canon', eventLog: [] };
    set((/** @type {any} */ d) => { d.savedSettlements[0].campaignState = play; d.phase = 'canon'; });
    server.row = { ...server.row, campaignState: play };
    await ROADS.name(get, set);
    await pressLastChange(get, set);
    expect(server.row.name).toBe('Ashford');
    expect(server.row.campaignState.eventLog.map((/** @type {any} */ e) => e.type)).toEqual(['RENAME_SETTLEMENT', 'RENAME_SETTLEMENT']);
  });
});

describe('a press that writes two things is one change with two halves', () => {
  const both = async (/** @type {any} */ get, /** @type {any} */ set) => asOneChange(async () => { await ROADS.record(get, set); await ROADS.part(get, set); });
  it('both are taken back, and both brought back', async () => {
    const { get, set } = makeStore();
    await both(get, set);
    expect(held(get)?.halves.map((h) => h.road)).toEqual(['record', 'part']);
    await pressLastChange(get, set);
    expect(server.row.settlement.signs).toBeUndefined();
    expect(read.part(server.row)[0].html).toBe('Mine.');
    await pressLastChange(get, set);
    expect(server.row.settlement.signs).toEqual(['Inn']);
    expect(read.part(server.row)[0].html).toBe('Other words.');
  });
  it('where the second cannot be written the first is laid back', async () => {
    const { get, set } = makeStore();
    await both(get, set);
    server.refusePart = 1;
    await pressLastChange(get, set);
    expect(held(get)).toMatchObject({ undone: false, failed: true });
    expect(server.row.settlement.signs).toEqual(['Inn']);
    expect(read.part(server.row)[0].html).toBe('Other words.');
  });
});

describe('what was hidden stays hidden', () => {
  const card = (/** @type {string} */ name) => `card:faction:${CARD_KINDS.faction.idOf({ faction: name })}`;
  const rename = { kind: 'rename-powers', renames: [['Old Guard', 'New Guard']] };
  it('a power hidden after its rename is hidden under the name "Undo" gives it back', async () => {
    const { get, set } = makeStore();
    expect(card('Old Guard')).not.toBe(card('New Guard'));
    await save(get, set, rename);
    const hidden = writeShareVeil(null, [{ address: card('New Guard'), hidden: true }]);
    server.row = { ...server.row, gallery_member_overrides: hidden };
    get().updateSavedSettlement('save-1', { gallery_member_overrides: hidden });
    await pressLastChange(get, set);
    expect(held(get)).toMatchObject({ undone: true });
    expect(server.row.settlement.powerStructure.factions[0].faction).toBe('Old Guard');
    expect(closedCardAddresses(server.row.gallery_member_overrides).has(card('Old Guard'))).toBe(true);
    expect(server.asked.every(([, closed]) => closed === true)).toBe(true);
  });
  it('where its hide cannot be carried the record is laid back', async () => {
    const { get, set } = makeStore();
    await save(get, set, rename);
    server.row = { ...server.row, gallery_member_overrides: writeShareVeil(null, [{ address: card('New Guard'), hidden: true }]) };
    server.refuseEye = 1;
    await pressLastChange(get, set);
    expect(held(get)).toMatchObject({ undone: false, failed: true });
    expect(server.row.settlement.powerStructure.factions[0].faction).toBe('New Guard');
  });
});

describe('a deleted card comes back with its words, and hidden where it was hidden', () => {
  const at = 'card:event:event.the-long-flood';
  const REMOVE = { kind: 'remove-event', apply(/** @type {any} */ settlement) { settlement.floods = [];
    return { ok: true, settlement, delta: [{ op: 'remove', thing: { kind: 'event', id: 'event.the-long-flood' }, cause: 'removed' }], left: [] }; } };
  async function deleted() {
    const { get, set } = makeStore();
    const half = { settlement: { ...TOWN(), floods: ['The Long Flood'] }, dossier_edits: [{ part: at, ...ENTRY('My flood.') }], gallery_member_overrides: writeShareVeil(null, [{ address: at, hidden: true }]) };
    set((/** @type {any} */ d) => { Object.assign(d.savedSettlements[0], half); });
    server.row = { ...server.row, ...copy(half) };
    expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
    await applyTownEditChange(get, set, { kind: 'remove-event' }, { door: (/** @type {any} */ save, /** @type {any} */ change) => runTownChange(kindsByWord({ REMOVE }), save, change) });
    expect(await saveRemoval(get, set)).toMatchObject({ ok: true, cleared: true });
    expect([server.row.settlement.floods, server.row.dossier_edits, closedCardAddresses(server.row.gallery_member_overrides).has(at)]).toEqual([[], [], false]);
    return { get, set };
  }
  it('one change: "Undo" lays the record and the words and closes the eye again; "Redo" deletes it again', async () => {
    const { get, set } = await deleted();
    expect(held(get)?.halves.map((h) => h.road)).toEqual(['record', 'part']);
    await pressLastChange(get, set);
    expect(held(get)).toMatchObject({ undone: true });
    expect([server.row.settlement.floods, server.row.dossier_edits[0].html, closedCardAddresses(server.row.gallery_member_overrides).has(at)]).toEqual([['The Long Flood'], 'My flood.', true]);
    await pressLastChange(get, set);
    expect([held(get)?.undone, server.row.settlement.floods, server.row.dossier_edits]).toEqual([false, [], []]);
    await pressLastChange(get, set);
    expect(closedCardAddresses(server.row.gallery_member_overrides).has(at)).toBe(true);
  });
  it('where its eye cannot be closed again the card does not come back', async () => {
    const { get, set } = await deleted();
    server.refuseEye = 1;
    await pressLastChange(get, set);
    expect(held(get)).toMatchObject({ undone: false, failed: true });
    expect([server.row.settlement.floods, server.row.dossier_edits]).toEqual([[], []]);
  });
});

describe('the working copy', () => {
  it('is not left at work by a Save that failed and could not be read, and the bookmark reads its own key', async () => {
    const { get, set } = makeStore();
    vi.mocked(saves.read).mockRejectedValueOnce(new Error('offline'));
    server.refuse = 1;
    expect(await save(get, set, paint('Inn'))).toEqual({ ok: false, code: 'save_failed' });
    expect(get()[TOWN_EDIT_KEY].inFlight).toBe(false);
    expect(TOWN_EDIT_KEY_NAME).toBe(TOWN_EDIT_KEY);
  });
});
