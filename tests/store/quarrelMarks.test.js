/**
 * tests/store/quarrelMarks.test.js: THE MARKS GO WITH THE CONFLICT (store/quarrelMarks.js), through the store's own settlement slice, the real
 * door and the one save every town page writes by (townEditSession.js :: saveTownEdit), the save service mocked at its edge with a server
 * that holds its own row.
 *
 * HELD: a mark on a conflict's whole card and a mark on one of its fields stand on the card the conflict has after another ruler is chosen,
 * and on its first card again once the first ruler rules again; the marks are written before the record, and where that write is refused
 * the save is refused with nothing written; a save that moves no conflict's card reads nothing and writes nothing of the marks.
 */
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const server = vi.hoisted(() => ({ row: /** @type {any} */ (null), refuseMarks: 0, asked: /** @type {any[]} */ ([]), during: /** @type {null | (() => void)} */ (null) }));
const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    isConfigured: true,
    update: vi.fn(async (_id, partial) => {
      if (partial.settlement !== undefined) { server.row = { ...server.row, settlement: copy(partial.settlement) }; server.asked.push('record'); }
      return 'save-1';
    }),
    read: vi.fn(async (id) => (String(id) === 'save-1' && server.row ? copy(server.row) : null)),
  },
  readRowOverrides: vi.fn(async () => { server.asked.push('read marks'); return copy(server.row.gallery_member_overrides ?? null); }),
}));
vi.mock('../../src/lib/gallery.js', () => ({
  updateGalleryMetadata: vi.fn(async (_id, metadata) => {
    if (server.refuseMarks > 0) { server.refuseMarks -= 1; throw new Error('offline'); }
    server.row = { ...server.row, gallery_member_overrides: copy(metadata.memberOverrides) };
    server.asked.push('marks');
    const during = server.during; server.during = null; during?.();
  }),
}));
vi.mock('../../src/lib/dossierEdits.js', () => ({ saveDossierPart: vi.fn(async () => []), setDossierEye: vi.fn(async () => copy(server.row.gallery_member_overrides ?? null)), writeSwitchToRow: vi.fn() }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { applyTownEditChange, beginTownEdit, saveTownEdit, TOWN_EDIT_KEY } from '../../src/store/townEditSession.js';
import { activateOutboxOwner, resetOutbox, setOutboxClock, setOutboxScheduler } from '../../src/store/outbox.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../src/domain/townEdit/rulerChoose.js';
import { CARD_KINDS, readShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { lastChangeOf } from '../../src/store/lastChange.js';
import { pressLastChange } from '../../src/components/lastChange/pressLastChange.js';

const idOf = (/** @type {any} */ c) => String(CARD_KINDS.conflict.idOf(c));
/** The marks that hide, of a row's own writings, by address. @param {any} row */
const hidden = (row) => readShareVeil(row.gallery_member_overrides).deltas.filter((d) => d.hidden === true).map((d) => d.address).sort();
const marksAt = (/** @type {string} */ id) => [`card:conflict:${id}`, `field:conflict:${id}:stakes`].sort();

/** @type {any} */ let town; /** @type {string} */ let first; /** @type {string} */ let other; /** @type {string} */ let was; /** @type {string} */ let passed;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  // a settlement whose ruler stands in a conflict that passes to the next holder of the seat
  search: for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
    for (const n of [0, 1]) {
      const s = copy(generateSettlementPipeline({ ...birthConfig({ settType: size, selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: `seat-kept-${n}`, customContent: {} }));
      for (const { id: power } of rulerChoicesOf(s).filter((/** @type {any} */ r) => !r.on)) {
        const done = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: copy(s) }, { kind: 'choose-ruler', power }));
        const kept = done.ok ? (done.town.settlement.townPlaces?.goneQuarrels ?? []).find((/** @type {any} */ m) => m.now) : null;
        if (!kept) continue;
        const now = done.town.settlement.conflicts.find((/** @type {any} */ c) => c.issue === kept.was.issue);
        [town, first, other, was, passed] = [s, s.powerStructure.governingName, power, idOf(kept.was), idOf(now)];
        break search;
      }
    }
  }
  expect([!!town, was === passed]).toEqual([true, false]);
}, 120_000);

const ROW = (/** @type {any} */ settlement, /** @type {string[]} */ marks) => ({ id: 'save-1', name: town.name, timestamp: '2026-12-18T10:00:00.000Z', settlement: copy(settlement), campaignState: { phase: 'draft', eventLog: [] },
  dossier_edits: [], gallery_member_overrides: marks.length ? writeShareVeil(null, marks.map((address) => ({ address, hidden: true }))) : null, aiData: null });
function open(/** @type {any} */ settlement, /** @type {string[]} */ marks) {
  server.row = ROW(settlement, marks);
  const store = create(immer((/** @type {any} */ set, /** @type {any} */ get) => ({ ...createSettlementSlice(set, get), savedSettlements: [ROW(settlement, marks)], activeSaveId: 'save-1', settlement: copy(settlement), campaigns: [], campaignsLoaded: true })));
  return { get: /** @type {() => any} */ (store.getState), set: /** @type {any} */ (store.setState) };
}
/** One change worked on the copy and saved, as a page saves it. */
async function saved(/** @type {any} */ get, /** @type {any} */ set, /** @type {any} */ change) {
  expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
  expect(await applyTownEditChange(get, set, change)).toMatchObject({ ok: true });
  const done = await saveTownEdit(get, set);
  // the carried marks are written after the record, not awaited by the save
  await vi.waitFor(() => { if (done.ok && server.asked.includes('read marks') && server.asked.filter((a) => a === 'marks').length < 2) throw new Error('the carried marks are not written yet'); });
  return done;
}

beforeEach(() => {
  const data = new Map();
  globalThis.localStorage = /** @type {any} */ ({ getItem: (/** @type {any} */ k) => (data.has(String(k)) ? data.get(String(k)) : null),
    setItem: (/** @type {any} */ k, /** @type {any} */ v) => { data.set(String(k), String(v)); }, removeItem: (/** @type {any} */ k) => { data.delete(String(k)); }, clear: () => { data.clear(); } });
  setOutboxClock(() => 1_000_000);
  setOutboxScheduler(null);
  resetOutbox();
  activateOutboxOwner('test-owner');
  Object.assign(server, { refuseMarks: 0, asked: [], during: null });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

describe('the marks go with the conflict', () => {
  it('another ruler chosen: a mark on the whole card and one on a single field stand on the conflict as it stands now, written before the record', async () => {
    const { get, set } = open(town, marksAt(was));
    expect(await saved(get, set, { kind: 'choose-ruler', power: other })).toMatchObject({ ok: true });
    expect(server.row.settlement.conflicts.map(idOf)).toContain(passed);
    for (const row of [server.row, get().savedSettlements[0]]) expect(hidden(row)).toEqual(expect.arrayContaining(marksAt(passed)));
    // the marks first, then the record, then the marks as they stand
    expect(server.asked).toEqual(['read marks', 'marks', 'record', 'read marks', 'marks']);
    expect(get()[TOWN_EDIT_KEY]).toBeNull();
  });

  it('the first ruler again: both stand on the first card, though the row held them on the passed one alone', async () => {
    const away = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: copy(town) }, { kind: 'choose-ruler', power: other })).town.settlement;
    const { get, set } = open(away, marksAt(passed));
    expect(await saved(get, set, { kind: 'choose-ruler', power: first })).toMatchObject({ ok: true });
    expect(server.row.settlement.conflicts.map(idOf)).toContain(was);
    for (const row of [server.row, get().savedSettlements[0]]) expect(hidden(row)).toEqual(expect.arrayContaining(marksAt(was)));
  });

  it('the marks cannot be written first: the save is refused, and neither the record nor a mark is written', async () => {
    const { get, set } = open(town, marksAt(was));
    server.refuseMarks = 1;
    expect(await saved(get, set, { kind: 'choose-ruler', power: other })).toEqual({ ok: false, code: 'save_failed' });
    expect([server.row.settlement, hidden(server.row), server.asked]).toEqual([town, marksAt(was), ['read marks']]);
    // the working copy stands, and the same press writes all of it once the marks can be written
    expect(get()[TOWN_EDIT_KEY]?.steps.length).toBe(1);
    const again = await saveTownEdit(get, set);
    await vi.waitFor(() => { if (server.asked.filter((a) => a === 'marks').length < 2) throw new Error('not yet'); });
    expect(again).toMatchObject({ ok: true });
    expect(hidden(server.row)).toEqual(expect.arrayContaining(marksAt(passed)));
  });

  it('"Undo" and "Redo" carry them too: marked on the card it has after the change, the conflict keeps the marks on the card it has before it, and back', async () => {
    const { get, set } = open(town, []);
    expect(await saved(get, set, { kind: 'choose-ruler', power: other })).toMatchObject({ ok: true });
    // the maker marks the conflict as it stands now
    const marked = writeShareVeil(null, marksAt(passed).map((address) => ({ address, hidden: true })));
    server.row = { ...server.row, gallery_member_overrides: copy(marked) };
    get().updateSavedSettlement('save-1', { gallery_member_overrides: copy(marked) });
    server.asked = [];
    await pressLastChange(get, set);
    await vi.waitFor(() => { if (server.asked.filter((a) => a === 'marks').length < 2) throw new Error('not yet'); });
    expect(lastChangeOf(get())).toMatchObject({ undone: true, failed: false });
    expect(server.row.settlement).toEqual(town);
    for (const row of [server.row, get().savedSettlements[0]]) expect(hidden(row)).toEqual(expect.arrayContaining(marksAt(was)));
    // the marks first, then the record
    expect(server.asked.slice(0, 3)).toEqual(['read marks', 'marks', 'record']);
    // and done again, with the row holding them on the first card alone
    const first = writeShareVeil(null, marksAt(was).map((address) => ({ address, hidden: true })));
    server.row = { ...server.row, gallery_member_overrides: copy(first) };
    get().updateSavedSettlement('save-1', { gallery_member_overrides: copy(first) });
    server.asked = [];
    await pressLastChange(get, set);
    await vi.waitFor(() => { if (server.asked.filter((a) => a === 'marks').length < 2) throw new Error('not yet'); });
    expect(lastChangeOf(get())).toMatchObject({ undone: false });
    expect(server.row.settlement.conflicts.map(idOf)).toContain(passed);
    expect(hidden(server.row)).toEqual(expect.arrayContaining(marksAt(passed)));
  });

  it('the saved settlement moved while the marks were written: the save is refused then, and the record is not written', async () => {
    const { get, set } = open(town, marksAt(was));
    const elsewhere = { ...copy(town), name: `${town.name} of another device` };
    server.during = () => { get().updateSavedSettlement('save-1', { settlement: elsewhere, timestamp: '2026-12-19T10:00:00.000Z' }); };
    expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
    expect(await applyTownEditChange(get, set, { kind: 'choose-ruler', power: other })).toMatchObject({ ok: true });
    expect(await saveTownEdit(get, set)).toEqual({ ok: false, code: 'saved_town_moved' });
    expect([server.asked.includes('record'), server.row.settlement]).toEqual([false, town]);
  });

  it('a save that moves no conflict\'s card, and a row with no marks, read and write nothing of the marks', async () => {
    const elsewhere = [`card:conflict:${was}`];
    const one = open(town, elsewhere);
    expect(await saved(one.get, one.set, { kind: 'rename-government', to: 'The Long Table' })).toMatchObject({ ok: true });
    expect([server.asked, hidden(server.row)]).toEqual([['record'], elsewhere]);
    server.asked = [];
    const two = open(town, []);
    expect(await saved(two.get, two.set, { kind: 'choose-ruler', power: other })).toMatchObject({ ok: true });
    expect(server.asked).toEqual(['record']);
  });
});
