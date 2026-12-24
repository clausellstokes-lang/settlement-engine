/**
 * tests/store/wholeStateWrite.test.js: A WHOLE STATE LAID OVER A SAVED SETTLEMENT (VERSIONS, 2026-12-24): "Restore", its "Undo" and its "Redo", by the
 * one road. Through the store's own settlement slice and the real outbox; the save service is a stand-in of the server's face: one row, its own time,
 * `moved` where the time read is not the row's, the narration put away where the state had none.
 *
 * HELD: what was seen comes back, and back, and again, letter for letter; nothing is written while another change is on its way; a row that moved is
 * read once more, and then it is told; the hides the state calls for stand on the row before it; a write that failed moves nothing and is not queued; an answer that was lost is looked up; the open settlement
 * and the Library take the server's answer; the campaigns take the name; one change is remembered, and none where nothing differed.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const server = vi.hoisted(() => ({ row: /** @type {any} */ (null), tick: 0, sent: /** @type {any[]} */ ([]), on: /** @type {null | ((n: number) => void)} */ (null), lose: false, refuse: false, closes: /** @type {any[]} */ ([]), shut: false }));
const copy = (/** @type {any} */ v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
vi.mock('../../src/lib/gallery.js', () => ({
  updateGalleryMetadata: vi.fn(async (_id, { memberOverrides }) => {
    if (server.shut) throw new Error('offline');
    server.closes.push(copy(memberOverrides));
    server.tick += 1;
    server.row = { ...server.row, timestamp: `t${server.tick}`, gallery_member_overrides: copy(memberOverrides) };
  }),
}));
vi.mock('../../src/lib/saves.js', () => ({
  readRowOverrides: vi.fn(async () => copy(server.row.gallery_member_overrides)),
  saves: {
    isConfigured: true,
    read: vi.fn(async (id) => (String(id) === 's1' && server.row ? copy(server.row) : null)),
    update: vi.fn(async () => 's1'),
    restoreState: vi.fn(async (id, seen, state, how) => {
      server.sent.push({ id, seen, state: copy(state), closing: how.closing });
      server.on?.(server.sent.length);
      if (server.refuse) throw new Error('offline');
      if (seen !== server.row.timestamp) return { moved: true };
      server.tick += 1;
      const narration = state.aiData ?? (server.row.aiData?.aiSettlement ? { narrativeMode: 'raw' } : {});
      server.row = copy({ ...server.row, timestamp: `t${server.tick}`, name: state.name, tier: state.tier, settlement: { ...state.settlement, publicProse: { stamp: server.tick } },
        dossier_edits: state.dossierEdits, aiData: { ...server.row.aiData, ...narration }, campaignState: how.campaignState,
        gallery_member_overrides: how.closing.length ? { closed: how.closing } : server.row.gallery_member_overrides });
      if (server.lose) throw new Error('the answer was lost');
      const { id: _id, ...row } = server.row;
      return { row: copy(row) };
    }),
  },
}));

import { readRowOverrides, saves } from '../../src/lib/saves.js';
import { updateGalleryMetadata } from '../../src/lib/gallery.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';
import { CARD_KINDS, readShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { layWholeState, changeOnItsWay } from '../../src/store/wholeStateWrite.js';
import { layVersion } from '../../src/domain/versions/layVersion.js';
import { openSave } from '../../src/domain/openSettlement.js';
import { lastChangeOf, rememberChange } from '../../src/store/lastChange.js';
import { pressLastChange } from '../../src/components/lastChange/pressLastChange.js';
import { activateOutboxOwner, peekOps, resetOutbox, setOutboxClock, setOutboxScheduler } from '../../src/store/outbox.js';
import { persistSaveUpdate } from '../../src/store/campaignSliceShared.js';
import { forgedTown } from '../helpers/oldSeatTowns.js';

const TOWN = copy(openSave({ settlement: copy(forgedTown('town', 1)) }).settlement);
const WORDS = [{ part: 'part:history.founding', field: ['reason'], html: 'Then.', font: '', size: '', ink: '' }];
const told = (/** @type {string} */ words) => ({ aiSettlement: { ...TOWN, arrivalScene: words }, aiDailyLife: { morning: words }, narrativeMode: 'narrated', narrativeGeneratedAt: '2026-12-01T10:00:00.000Z', narrativeSourceFingerprint: words });
const ROW = () => ({ id: 's1', name: TOWN.name, tier: 'town', timestamp: 't0', settlement: { ...TOWN, neighbourNetwork: [{ id: 'now' }] }, campaignState: { phase: 'canon', eventLog: [{ id: 'e' }], systemState: { old: true } },
  dossier_edits: [], gallery_member_overrides: { kept: true }, aiData: { dossierNotes: { dmNotes: 'mine' }, ...told('now') } });
const VERSION = () => ({ name: 'Oldmoor', tier: 'village', data: { ...TOWN, name: 'Oldmoor', institutions: TOWN.institutions.slice(0, 3), neighbourNetwork: [{ id: 'gone' }] }, dossier_edits: WORDS, narration: told('then'), closed: [] });

function makeStore(/** @type {any} */ more = {}) {
  const store = create(immer((set, get) => ({ ...createSettlementSlice(set, get), savedSettlements: [copy(server.row), { id: 's2', name: 'Else', settlement: { name: 'Else' } }], activeSaveId: 's1', settlement: copy(server.row.settlement),
    aiSettlement: copy(server.row.aiData.aiSettlement), aiDailyLife: copy(server.row.aiData.aiDailyLife), showNarrative: true, auth: { user: { id: 'me' }, tier: 'premium' }, campaigns: [], campaignsLoaded: true, ...more })));
  return { get: /** @type {() => any} */ (store.getState), set: /** @type {any} */ (store.setState) };
}
const lay = (/** @type {any} */ s, version = VERSION()) => layWholeState(s.get, s.set, 's1', (row) => layVersion(version, row));
/** Restore as the preview does it: laid, and remembered. */
async function restore(/** @type {any} */ s, version = VERSION()) {
  const done = await lay(s, version);
  if (done.told === 'done') rememberChange(s.get, s.set, 's1', { road: 'version', before: done.before, after: done.after, version: { at: '2026-12-20T14:00:00Z', name: null, kind: 'daily' } });
  return done;
}
/** What a maker sees of a row; the stamps, the time and the campaign's state aside. */
const seen = (/** @type {any} */ r) => { const { publicProse: _p, ...settlement } = copy(r.settlement); return { name: r.name, tier: r.tier, settlement, words: r.dossier_edits, ai: r.aiData }; };

beforeEach(() => {
  const data = new Map();
  globalThis.localStorage = /** @type {any} */ ({ getItem: (/** @type {any} */ k) => (data.has(String(k)) ? data.get(String(k)) : null), setItem: (/** @type {any} */ k, /** @type {any} */ v) => { data.set(String(k), String(v)); },
    removeItem: (/** @type {any} */ k) => { data.delete(String(k)); }, clear: () => { data.clear(); } });
  setOutboxClock(() => 1_000_000); setOutboxScheduler(null); resetOutbox(); activateOutboxOwner('me');
  Object.assign(server, { row: ROW(), tick: 0, sent: [], on: null, lose: false, refuse: false, closes: [], shut: false });
  for (const f of [saves.restoreState, readRowOverrides, updateGalleryMetadata]) vi.mocked(f).mockClear();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

describe('Restore, Undo, Redo', () => {
  it('what the version holds comes back, the ties of today, the notes and the campaign stay, and the open settlement takes the server\'s answer', async () => {
    const s = makeStore();
    expect((await restore(s)).told).toBe('done');
    expect(server.row).toMatchObject({ name: 'Oldmoor', tier: 'village', dossier_edits: WORDS, aiData: { dossierNotes: { dmNotes: 'mine' }, aiDailyLife: { morning: 'then' } }, campaignState: { phase: 'canon', eventLog: [{ id: 'e' }] } });
    expect(server.row.settlement.institutions).toHaveLength(3);
    expect(server.row.settlement.neighbourNetwork).toEqual([{ id: 'now' }]);
    expect(server.row.campaignState).not.toHaveProperty('systemState');
    const now = s.get();
    expect(now.savedSettlements[0]).toMatchObject({ id: 's1', name: 'Oldmoor', timestamp: 't1', dossier_edits: WORDS });
    expect(now.savedSettlements[0].settlement.publicProse, 'the row as the server holds it').toEqual({ stamp: 1 });
    expect(now.settlement.institutions).toHaveLength(3);
    expect(now.aiDailyLife).toEqual({ morning: 'then' });
    expect(now.showNarrative).toBe(true);
    expect(now.systemState).toBeTruthy();
    expect(now.savedSettlements[1].name, 'no other row').toBe('Else');
  });

  it('"Undo" gives letter for letter what stood, "Redo" brings it again, and both lines stay', async () => {
    const s = makeStore();
    const before = seen(server.row);
    await restore(s);
    const after = seen(server.row);
    await pressLastChange(s.get, s.set);
    expect(seen(server.row)).toEqual(before);
    expect(lastChangeOf(s.get())).toMatchObject({ undone: true, working: false, failed: false });
    await pressLastChange(s.get, s.set);
    expect(seen(server.row)).toEqual(after);
    expect(lastChangeOf(s.get())).toMatchObject({ undone: false, failed: false });
  });

  it('a version without a narration puts today\'s away and deletes nothing; "Undo" shows it again', async () => {
    const s = makeStore();
    await restore(s, { ...VERSION(), narration: null });
    expect(server.row.aiData).toMatchObject({ narrativeMode: 'raw', aiDailyLife: { morning: 'now' } });
    expect(s.get().showNarrative).toBe(false);
    await pressLastChange(s.get, s.set);
    expect(server.row.aiData).toMatchObject({ narrativeMode: 'narrated', aiDailyLife: { morning: 'now' } });
    expect(s.get().showNarrative).toBe(true);
  });

  it('a settlement that had no narration: "Undo" and "Redo" both hold after a narrated version', async () => {
    server.row.aiData = { dossierNotes: { dmNotes: 'mine' } };
    const s = makeStore();
    await restore(s);
    await pressLastChange(s.get, s.set);
    expect(s.get().showNarrative).toBe(false);
    expect(lastChangeOf(s.get())).toMatchObject({ undone: true, failed: false });
    await pressLastChange(s.get, s.set);
    expect(lastChangeOf(s.get())).toMatchObject({ undone: false, failed: false });
    expect(server.row.aiData).toMatchObject({ narrativeMode: 'narrated', aiDailyLife: { morning: 'then' } });
  });

  it('a settlement that is not open: its row takes it, and the open one is left alone', async () => {
    const open = { name: 'Else' };
    const s = makeStore({ activeSaveId: 's2', settlement: open, aiDailyLife: null });
    expect((await lay(s)).told).toBe('done');
    expect(s.get().settlement).toEqual(open);
    expect(s.get().aiDailyLife).toBeNull();
    expect(s.get().savedSettlements[0].name).toBe('Oldmoor');
  });

  it('the state that stands already: nothing is written, and there is nothing to take back', async () => {
    const s = makeStore();
    const today = { name: server.row.name, tier: 'town', data: server.row.settlement, dossier_edits: [], narration: told('now'), closed: [] };
    expect((await restore(s, today)).told).toBe('same');
    expect(server.sent).toEqual([]);
    expect(lastChangeOf(s.get())).toBeFalsy();
  });

  it('a card that comes back is closed as the version had it, or where the version cannot tell', async () => {
    server.row.settlement.institutions = server.row.settlement.institutions.slice(0, 2);
    const s = makeStore();
    await lay(s, /** @type {any} */ ({ data: TOWN }));
    expect(server.sent[0].closing.length).toBeGreaterThan(0);
    expect(s.get().savedSettlements[0].gallery_member_overrides).toEqual({ closed: server.sent[0].closing });
  });

  describe('the hides go first', () => {
    const POWER = TOWN.powerStructure.factions[0];
    const hideOf = (/** @type {string} */ name) => `field:faction:${CARD_KINDS.faction.idOf({ faction: name })}:description`;
    const THEN = String(POWER.faction || POWER.name);
    /** Today's row: the power bears another name, and its words are hidden under that one. */
    const renamed = () => {
      const row = ROW();
      const settlement = copy(row.settlement);
      applyFactionRenameToSettlement(settlement, THEN, 'The Ashen Compact', { storeKind: true, keepFormer: true });
      server.row = { ...row, settlement, gallery_member_overrides: writeShareVeil(null, [{ address: hideOf('The Ashen Compact'), hidden: true }]) };
    };
    const hidden = (/** @type {any} */ ov) => readShareVeil(ov).deltas.filter((d) => d.hidden).map((d) => d.address);

    it('a hide on a power that bore another name then is on the row under both before the state is sent', async () => {
      renamed();
      const s = makeStore();
      server.on = () => { server.closes.push('sent'); };
      expect((await lay(s)).told).toBe('done');
      expect(server.closes).toHaveLength(2);
      expect(server.closes[1]).toBe('sent');
      expect(hidden(server.closes[0])).toEqual(expect.arrayContaining([hideOf(THEN), hideOf('The Ashen Compact')]));
      expect(server.sent[0].seen, 'the row as it stands after the hides').toBe('t1');
    });

    it('refused: nothing is sent and nothing changes', async () => {
      renamed(); server.shut = true;
      const s = makeStore(); const before = s.get().settlement;
      expect((await lay(s)).told).toBe('refused');
      expect([server.sent.length, s.get().settlement === before]).toEqual([0, true]);
    });

    it('the state refused after them: the closed set stands on the row and in the Library', async () => {
      renamed(); server.refuse = true;
      const s = makeStore();
      expect((await lay(s)).told).toBe('refused');
      expect(hidden(s.get().savedSettlements[0].gallery_member_overrides)).toEqual(hidden(server.row.gallery_member_overrides));
      expect(hidden(server.row.gallery_member_overrides)).toContain(hideOf(THEN));
    });

    it('the settlement moved while they were written: the state is made again from the row as it stands then', async () => {
      renamed();
      const s = makeStore();
      vi.mocked(updateGalleryMetadata).mockImplementationOnce(async (_id, /** @type {any} */ { memberOverrides }) => {
        server.row = { ...server.row, timestamp: 'moved', settlement: { ...server.row.settlement, neighbourNetwork: [{ id: 'newer' }] }, gallery_member_overrides: copy(memberOverrides) };
      });
      expect((await lay(s)).told).toBe('done');
      expect(server.row.settlement.neighbourNetwork).toEqual([{ id: 'newer' }]);
    });

    it('CONTROL: a row that holds no eyes is asked for none', async () => {
      server.row.gallery_member_overrides = null;
      expect((await lay(makeStore())).told).toBe('done');
      expect([readRowOverrides, updateGalleryMetadata].map((f) => vi.mocked(f).mock.calls.length)).toEqual([0, 0]);
    });
  });

  it('the campaigns take the name', async () => {
    const s = makeStore({ campaigns: [{ id: 'c1', settlementIds: ['s1'], wizardNews: { currentTick: 1, entries: [{ id: 'n', headline: `${TOWN.name} burns.`, settlementIds: ['s1'] }] } }] });
    await lay(s);
    expect(s.get().campaigns[0].wizardNews.entries[0].headline).toBe('Oldmoor burns.');
  });
});

describe('all or nothing', () => {
  it('a change still on its way refuses it, whatever that change writes; nothing is asked of the server', async () => {
    const s = makeStore();
    vi.mocked(saves.update).mockImplementationOnce(() => new Promise(() => {}));
    void persistSaveUpdate('s1', { aiData: { a: 1 } });
    expect(peekOps().length, 'NOT VACUOUS: a write waits').toBeGreaterThan(0);
    expect(changeOnItsWay(s.get(), 's1')).toBe(true);
    expect(changeOnItsWay(s.get(), 's2')).toBe(false);
    expect((await lay(s)).told).toBe('waiting');
    expect(server.sent).toEqual([]);
  });

  it('so does a narration that is being written, for the open settlement alone', async () => {
    const s = makeStore({ aiLoading: true });
    expect((await lay(s)).told).toBe('waiting');
    s.set((/** @type {any} */ d) => { d.activeSaveId = 's2'; });
    expect((await lay(s)).told).toBe('done');
  });

  it('two presses are one', async () => {
    const s = makeStore();
    const both = await Promise.all([lay(s), lay(s)]);
    expect(both.map((b) => b.told).sort()).toEqual(['done', 'waiting']);
    expect(server.sent).toHaveLength(1);
  });

  it('a row that moved is read once more and the state is made from the row as it stands then', async () => {
    const s = makeStore();
    server.on = (n) => { if (n === 1) server.row = { ...server.row, timestamp: 't-else', settlement: { ...server.row.settlement, neighbourNetwork: [{ id: 'newer' }] } }; };
    expect((await lay(s)).told).toBe('done');
    expect(server.sent).toHaveLength(2);
    expect(server.row.settlement.neighbourNetwork).toEqual([{ id: 'newer' }]);
  });

  it('a row that moves again: told, nothing changed on the page, and nothing queued', async () => {
    const s = makeStore();
    const page = s.get().settlement;
    server.on = (n) => { server.row = { ...server.row, timestamp: `else-${n}` }; };
    expect((await lay(s)).told).toBe('moved');
    expect(s.get().settlement).toBe(page);
    expect(peekOps()).toEqual([]);
  });

  it('a write that failed moves nothing and is not queued; "Undo" that failed says so and can be pressed again', async () => {
    const s = makeStore();
    server.refuse = true;
    expect((await restore(s)).told).toBe('refused');
    expect(s.get().savedSettlements[0].name).toBe(TOWN.name);
    expect(peekOps()).toEqual([]);
    expect(lastChangeOf(s.get())).toBeFalsy();
    server.refuse = false;
    await restore(s);
    server.refuse = true;
    await pressLastChange(s.get, s.set);
    expect(lastChangeOf(s.get())).toMatchObject({ undone: false, failed: true, working: false });
    server.refuse = false;
    await pressLastChange(s.get, s.set);
    expect(server.row.name).toBe(TOWN.name);
  });

  it('an answer that was lost is looked up: what landed has landed', async () => {
    const s = makeStore();
    server.lose = true;
    expect((await lay(s)).told).toBe('done');
    expect(s.get().savedSettlements[0]).toMatchObject({ name: 'Oldmoor', timestamp: 't1' });
    expect(server.sent).toHaveLength(1);
  });

  it('signed out, or a library on this device alone: refused, and nothing is read', async () => {
    const s = makeStore({ auth: null });
    vi.mocked(saves.read).mockClear();
    expect((await lay(s)).told).toBe('refused');
    expect(saves.read).not.toHaveBeenCalled();
  });

  it('a change made since takes the line "Undo" from the restore', async () => {
    const s = makeStore();
    await restore(s);
    s.set((/** @type {any} */ d) => { d.savedSettlements[0].settlement = { ...d.savedSettlements[0].settlement, institutions: [] }; });
    server.row = copy({ ...server.row, settlement: { ...server.row.settlement, institutions: [] } });
    const was = server.sent.length;
    await pressLastChange(s.get, s.set);
    expect(server.sent).toHaveLength(was);
    expect(lastChangeOf(s.get())).toBeFalsy();
  });
});
