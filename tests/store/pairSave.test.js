/**
 * tests/store/pairSave.test.js: A TIE'S NEW PEOPLE OR KIND SAVED (R115), AND A CONFLICT'S POWERS OR KIND (R121; pairSave.js), through the store's own settlement slice and the real door,
 * the save service mocked at its edge with a server that holds its own row.
 *
 * HELD: the maker's words stand at the tie's new address and a closed eye stays closed there; what the old address held goes; "Undo" gives the
 * settlement as it stood and "Redo" the change; wherever a step is refused nothing of the change stays behind.
 */
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const server = vi.hoisted(() => ({ row: /** @type {any} */ (null), refuse: 0, refusePart: 0, refuseEye: 0, asked: /** @type {any[]} */ ([]) }));
const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    isConfigured: true,
    update: vi.fn(async (_id, partial) => {
      if (server.refuse > 0) { server.refuse -= 1; throw new Error('offline'); }
      if (partial.settlement !== undefined) { server.row = { ...server.row, settlement: copy(partial.settlement) }; server.asked.push(['record']); }
      return 'save-1';
    }),
    read: vi.fn(async (id) => (String(id) === 'save-1' && server.row ? copy(server.row) : null)),
  },
}));
vi.mock('../../src/lib/dossierEdits.js', () => ({
  saveDossierPart: vi.fn(async (_id, part, entries) => {
    if (server.refusePart > 0) { server.refusePart -= 1; throw new Error('offline'); }
    server.asked.push(['words', part, entries.length]);
    server.row = { ...server.row, dossier_edits: [...(server.row.dossier_edits || []).filter((/** @type {any} */ e) => e.part !== part), ...entries.map((/** @type {any} */ e) => ({ part, ...e }))] };
    return copy(server.row.dossier_edits);
  }),
  setDossierEye: vi.fn(async (_id, address, closed) => {
    if (server.refuseEye > 0) { server.refuseEye -= 1; throw new Error('offline'); }
    server.asked.push(['eye', address, closed]);
    const kept = writingsOf(server.row.gallery_member_overrides).filter((w) => w.address !== address).map((w) => ({ address: w.address, hidden: w.hidden }));
    server.row = { ...server.row, gallery_member_overrides: writeShareVeil(null, [...kept, { address, hidden: closed }]) };
    return copy(server.row.gallery_member_overrides);
  }),
  writeSwitchToRow: vi.fn(),
}));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { applyTownEditChange, beginTownEdit, saveTownEdit, TOWN_EDIT_KEY } from '../../src/store/townEditSession.js';
import { activateOutboxOwner, resetOutbox, setOutboxClock, setOutboxScheduler } from '../../src/store/outbox.js';
import { lastChangeOf, partEntriesOf, rememberChange } from '../../src/store/lastChange.js';
import { pressLastChange } from '../../src/components/lastChange/pressLastChange.js';
import { saveDossierPart } from '../../src/lib/dossierEdits.js';
import { cardEyeState, closedCardAddresses } from '../../src/components/editKit/editKitState.js';
import { writingsOf } from '../../src/components/townPages/renameHides.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { savePairChoice } from '../../src/components/townPages/pairSave.js';
import { SET_TIE, tieChoices } from '../../src/domain/townEdit/setTie.js';
import { SET_QUARREL, quarrelChoices } from '../../src/domain/townEdit/setQuarrel.js';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';

const ENTRY = (/** @type {string} */ html) => ({ field: ['description'], html, font: 'lora', size: 'body', ink: 'ink' });
const at = (/** @type {string} */ id) => `card:relationship:${id}`;
/** @type {any} */ let town; /** @type {any} */ let tie; /** @type {any} */ let other; /** @type {any} */ let debt;
/** Whether a tie's eye stands closed though nobody closed it: a debt's and a leverage's do. */
const closedOfItself = (/** @type {any} */ record, /** @type {string} */ id) => cardEyeState({ overrides: null, record, address: at(id) }).closed;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = copy(generateSettlementPipeline({ ...birthConfig({ settType: 'town', selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: 'ev-town-0', customContent: {} }));
  // the first tie that another NPC may stand first in: one that players see, and one that they do not unless its maker shows it
  for (const t of town.relationships) {
    const may = tieChoices(town, t.id);
    const first = may?.first.find((id) => id !== may.from && id !== may.to);
    if (!may || !first) continue;
    const one = { id: t.id, from: may.from, to: may.to, tie: may.tie };
    if (closedOfItself(town, t.id)) debt ??= one; else if (!tie) { tie = one; other = first; }
  }
  expect([!!tie, !!debt]).toEqual([true, true]);
}, 60_000);

const MINE = () => [{ part: at(tie.id), ...ENTRY('My own words.') }];
const ROW = () => ({ id: 'save-1', name: town.name, timestamp: '2026-12-18T10:00:00.000Z', settlement: copy(town), campaignState: { phase: 'draft', eventLog: [] },
  dossier_edits: MINE(), gallery_member_overrides: writeShareVeil(null, [{ address: at(tie.id), hidden: true }]), aiData: null });
function open() {
  server.row = ROW();
  const store = create(immer((/** @type {any} */ set, /** @type {any} */ get) => ({ ...createSettlementSlice(set, get), savedSettlements: [ROW()], activeSaveId: 'save-1', settlement: copy(town), campaigns: [], campaignsLoaded: true })));
  const get = /** @type {() => any} */ (store.getState); const set = /** @type {any} */ (store.setState);
  /** As the kit's own door writes a part's words and remembers them (editKitState.js :: savePart). */
  const savePart = async (/** @type {string} */ address, /** @type {any[]} */ entries) => {
    const before = partEntriesOf(rowOf(get).dossier_edits, address);
    const list = await saveDossierPart('save-1', address, entries);
    get().updateSavedSettlement('save-1', { dossier_edits: list });
    rememberChange(get, set, 'save-1', { road: 'part', address, before, after: partEntriesOf(list, address) });
    return list;
  };
  return { get, set, savePart };
}
const rowOf = (/** @type {any} */ get) => get().savedSettlements[0];
/** The choice worked on the copy, as the page works it. */
async function chosen(/** @type {any} */ get, /** @type {any} */ set, /** @type {any} */ pick, /** @type {any} */ of = tie) {
  expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
  const done = await applyTownEditChange(get, set, { kind: SET_TIE, id: of.id, from: of.from, to: of.to, tie: of.tie, ...pick });
  expect(done).toMatchObject({ ok: true });
  return at(done.delta.find((/** @type {any} */ l) => l.op === 'add' && l.thing?.kind === 'tie')?.thing.id ?? of.id);
}
/** An ordinary kind that suits the two of a tie, and is not the one it has. */
const ordinary = (/** @type {any} */ of) => tieChoices(town, of.id).kinds.find((/** @type {any} */ k) => k.fits && k.key !== of.tie && !/debt|leverage|dependence|account|secret|friction|protection|exploitation/.test(k.key)).key;
/** The parts of a row a case reads: the tie's people, the words by their part, the closed eyes among the ties. */
const read = (/** @type {any} */ row, /** @type {string} */ address) => {
  const t = row.settlement.relationships.find((/** @type {any} */ r) => at(r.id) === address);
  return { tie: t ? [t.from, t.to, t.archetypeKey] : null, words: (row.dossier_edits || []).map((/** @type {any} */ e) => [e.part, e.html]), closed: [...closedCardAddresses(row.gallery_member_overrides)].filter((a) => a.startsWith('card:relationship:')).sort() };
};

beforeEach(() => {
  const data = new Map();
  globalThis.localStorage = /** @type {any} */ ({ getItem: (/** @type {any} */ k) => (data.has(String(k)) ? data.get(String(k)) : null),
    setItem: (/** @type {any} */ k, /** @type {any} */ v) => { data.set(String(k), String(v)); }, removeItem: (/** @type {any} */ k) => { data.delete(String(k)); }, clear: () => { data.clear(); } });
  setOutboxClock(() => 1_000_000);
  setOutboxScheduler(null);
  resetOutbox();
  activateOutboxOwner('test-owner');
  Object.assign(server, { refuse: 0, refusePart: 0, refuseEye: 0, asked: [] });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

describe('another NPC stands first: the tie has a new address', () => {
  it('the words and the closed eye stand there, the old address holds nothing; "Undo" gives all of it back, "Redo" the change', async () => {
    const { get, set, savePart } = open();
    const to = await chosen(get, set, { from: other });
    expect(to).not.toBe(at(tie.id));
    const done = await savePairChoice(get, set, { from: at(tie.id), to, closed: true, entries: [ENTRY('My own words, of the new one.')], savePart });
    expect(done).toMatchObject({ ok: true, cleared: true });
    // the words first, then the record, then the eye; the old address last
    expect(server.asked).toEqual([['words', to, 1], ['record'], ['eye', to, true], ['words', at(tie.id), 0], ['eye', at(tie.id), false]]);
    for (const row of [rowOf(get), server.row]) {
      expect(read(row, to)).toEqual({ tie: [other, tie.to, tie.tie], words: [[to, 'My own words, of the new one.']], closed: [to] });
      expect(read(row, at(tie.id)).tie).toBeNull();
    }
    expect(get()[TOWN_EDIT_KEY]).toBeNull();
    await pressLastChange(get, set);
    expect(lastChangeOf(get())).toMatchObject({ undone: true, failed: false });
    expect(server.row.settlement).toEqual(town);
    expect(server.row.dossier_edits).toEqual(MINE());
    expect(read(server.row, at(tie.id)).closed).toContain(at(tie.id));
    await pressLastChange(get, set);
    expect(lastChangeOf(get())).toMatchObject({ undone: false });
    const again = read(server.row, to);
    expect([again.tie, again.words]).toEqual([[other, tie.to, tie.tie], [[to, 'My own words, of the new one.']]]);
    expect(again.closed).toContain(to);
  });

  it('a tie with no words of the maker\'s and an open eye writes the record alone', async () => {
    const { get, set, savePart } = open();
    set((/** @type {any} */ d) => { Object.assign(d.savedSettlements[0], { dossier_edits: [], gallery_member_overrides: null }); });
    server.row = { ...server.row, dossier_edits: [], gallery_member_overrides: null };
    const to = await chosen(get, set, { from: other });
    expect(await savePairChoice(get, set, { from: at(tie.id), to, closed: false, entries: [], savePart })).toMatchObject({ ok: true });
    expect(server.asked).toEqual([['record']]);
  });
});

describe('another kind alone: the address stays', () => {
  it('the maker\'s words stay where they stood, and so does the closed eye', async () => {
    const { get, set, savePart } = open();
    const kind = ordinary(tie);
    const to = await chosen(get, set, { tie: kind });
    expect(to).toBe(at(tie.id));
    expect(await savePairChoice(get, set, { from: to, to, closed: true, entries: [ENTRY('My own words.')], savePart })).toMatchObject({ ok: true });
    expect(server.asked).toEqual([['record']]);
    expect(read(server.row, to)).toEqual({ tie: [tie.from, tie.to, kind], words: [[to, 'My own words.']], closed: [to] });
  });
});

describe('a conflict between two powers: its address is its powers and its cause', () => {
  it('the words and the closed eye go with it; "Undo" gives the old conflict, its words and its eye again', async () => {
    const [quarrel] = town.conflicts;
    const from = cardPartAddress('conflict', quarrel);
    const mine = [{ part: from, field: ['stakes'], html: 'More than either will say.', font: 'lora', size: 'body', ink: 'ink' }];
    const veil = writeShareVeil(null, [{ address: from, hidden: true }]);
    const { get, set, savePart } = open();
    set((/** @type {any} */ d) => { Object.assign(d.savedSettlements[0], { dossier_edits: copy(mine), gallery_member_overrides: copy(veil) }); });
    server.row = { ...server.row, dossier_edits: copy(mine), gallery_member_overrides: copy(veil) };
    server.asked.length = 0;
    const id = from.slice('card:conflict:'.length);
    const may = quarrelChoices(town, id);
    const about = may.kinds.find((/** @type {any} */ k) => k.fits && k.key !== may.about).key;
    beginTownEdit(get, set, 'save-1');
    const change = await applyTownEditChange(get, set, { kind: SET_QUARREL, id, from: may.from, to: may.to, about });
    const to = `card:conflict:${change.delta.find((/** @type {any} */ l) => l.op === 'add' && l.thing.kind === 'quarrel').thing.id}`;
    const { part: _part, ...entry } = mine[0];
    expect(await savePairChoice(get, set, { from, to, closed: true, entries: [entry], savePart })).toMatchObject({ ok: true, cleared: true });
    expect(server.asked).toEqual([['words', to, 1], ['record'], ['eye', to, true], ['words', from, 0], ['eye', from, false]]);
    for (const row of [rowOf(get), server.row]) {
      expect([row.settlement.conflicts, row.settlement.powerStructure.conflicts].map((home) => cardPartAddress('conflict', home[0]))).toEqual([to, to]);
      expect(row.dossier_edits).toEqual([{ ...mine[0], part: to }]);
      expect([...closedCardAddresses(row.gallery_member_overrides)]).toEqual([to]);
    }
    await pressLastChange(get, set);
    expect(lastChangeOf(get())).toMatchObject({ undone: true, failed: false });
    expect(server.row.settlement).toEqual(town);
    expect(server.row.dossier_edits).toEqual(mine);
    expect([...closedCardAddresses(server.row.gallery_member_overrides)]).toContain(from);
  });
});

describe('a conflict its maker changed, or wrote words on, and an institution that comes afterwards', () => {
  it('stays as they made it, in both its homes, where the forged one would have moved', async () => {
    // RE-KEYED 2026-12-23 (RUN 25): pool-0 to pool-89. Since the houses of a place were tuned (3d53e4737e) pool-0's conflict is between the Merchants and
    // the Artisans, whose order a militia does not change; pool-89 is the lowest of the family whose forged conflict it moves (0 to 400 read).
    // RE-KEYED 2026-12-25 (the owner's word: a conflict stems from people at odds, the higher ranked first): pool-89 to pool-81. The pairs of powers that
    // become a conflict are chosen by their people's places, and pool-89 holds two conflicts now, of which a militia moves the one its maker did not
    // change. pool-81 is the lowest of the family with a conflict that a militia moves and that stays as its maker made it (0 to 400 read).
    const forged = copy(generateSettlementPipeline({ ...birthConfig({ settType: 'village', selectedStressesRandom: false, selectedStresses: [] }), _seatLawVersion: 3 }, null, { seed: 'pool-81', customContent: {} }));
    expect(forged.conflicts.length > 0 && !forged.institutions.some((/** @type {any} */ i) => i.name === 'Citizen militia'), 'premise: a conflict, and no militia yet').toBe(true);
    const [quarrel] = forged.conflicts;
    const from = cardPartAddress('conflict', quarrel);
    const entry = { field: ['stakes'], html: 'More than either will say.', font: 'lora', size: 'body', ink: 'ink' };
    const homes = (/** @type {any} */ s) => [s.conflicts, s.powerStructure.conflicts];
    /** The institution added and saved. @param {any[]} words @param {boolean} changes */
    const added = async (words, changes) => {
      const { get, set, savePart } = open();
      const row = { settlement: copy(forged), dossier_edits: copy(words), gallery_member_overrides: null };
      set((/** @type {any} */ d) => { Object.assign(d.savedSettlements[0], copy(row)); d.settlement = copy(forged); });
      server.row = { ...server.row, ...copy(row) };
      if (changes) {
        const id = from.slice('card:conflict:'.length);
        const may = quarrelChoices(forged, id);
        expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
        const change = await applyTownEditChange(get, set, { kind: SET_QUARREL, id, from: may.from, to: may.to, about: 'trade' });
        const to = `card:conflict:${/** @type {any} */ (change).delta.find((/** @type {any} */ l) => l.op === 'add' && l.thing.kind === 'quarrel').thing.id}`;
        expect(await savePairChoice(get, set, { from, to, closed: false, entries: [], savePart })).toMatchObject({ ok: true });
      }
      const before = copy(server.row);
      expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
      expect(await applyTownEditChange(get, set, { kind: 'add-institution', name: 'Citizen militia' })).toMatchObject({ ok: true });
      expect(await saveTownEdit(get, set)).toMatchObject({ ok: true, written: true });
      expect(server.row.settlement.institutions.some((/** @type {any} */ i) => i.name === 'Citizen militia')).toBe(true);
      expect(server.row.dossier_edits).toEqual(before.dossier_edits);
      expect(rowOf(get).settlement).toEqual(server.row.settlement);
      return { before: before.settlement, after: server.row.settlement };
    };
    const plain = await added([], false);
    expect(homes(plain.after), 'the forged one moves with the powers').not.toEqual(homes(plain.before));
    const changed = await added([], true);
    expect(changed.before.conflicts[0].issue).not.toBe(quarrel.issue);
    expect(homes(changed.after)).toEqual(homes(changed.before));
    const worded = await added([{ part: from, ...entry }], false);
    expect(homes(worded.after)).toEqual(homes(forged));
  }, 60_000);
});

describe('a debt, which players do not see unless its maker shows it, turned into an ordinary tie', () => {
  it('stays closed under its new kind; one its maker had shown stays shown', async () => {
    for (const closed of [true, false]) {
      const { get, set, savePart } = open();
      set((/** @type {any} */ d) => { Object.assign(d.savedSettlements[0], { dossier_edits: [], gallery_member_overrides: null }); });
      server.row = { ...server.row, dossier_edits: [], gallery_member_overrides: null };
      server.asked.length = 0;
      const to = await chosen(get, set, { tie: ordinary(debt) }, debt);
      expect(await savePairChoice(get, set, { from: to, to, closed, entries: [], savePart })).toMatchObject({ ok: true });
      expect(closedOfItself(server.row.settlement, debt.id)).toBe(false);
      expect(server.asked).toEqual(closed ? [['record'], ['eye', to, true]] : [['record']]);
      expect(cardEyeState({ overrides: server.row.gallery_member_overrides, record: server.row.settlement, address: to }).closed).toBe(closed);
    }
  });
});

describe('a step that is refused leaves the settlement as it stood', () => {
  const asItStood = (/** @type {any} */ get) => {
    for (const row of [rowOf(get), server.row]) {
      expect(row.settlement).toEqual(town);
      expect(row.dossier_edits).toEqual(MINE());
      expect([...closedCardAddresses(row.gallery_member_overrides)]).toEqual([at(tie.id)]);
    }
    expect(lastChangeOf(get())).toBeNull();
  };
  const press = async (/** @type {any} */ refused) => {
    const { get, set, savePart } = open();
    const to = await chosen(get, set, { from: other });
    Object.assign(server, refused);
    return { get, done: await savePairChoice(get, set, { from: at(tie.id), to, closed: true, entries: [ENTRY('Other words.')], savePart }) };
  };
  it('the words', async () => {
    const { get, done } = await press({ refusePart: 1 });
    expect(done).toEqual({ ok: false, code: 'save_failed' });
    asItStood(get);
  });
  it('the record: the words are taken off its address again', async () => {
    const { get, done } = await press({ refuse: 1 });
    expect(done).toEqual({ ok: false, code: 'save_failed' });
    asItStood(get);
  });
  it('the eye: the tie does not come under an address that players could read', async () => {
    const { get, done } = await press({ refuseEye: 1 });
    expect(done).toEqual({ ok: false, code: 'save_failed' });
    asItStood(get);
  });
  it('signed out: nothing is asked of the server, and no refusal is told', async () => {
    const { get, set } = open();
    const to = await chosen(get, set, { from: other });
    expect(await savePairChoice(get, set, { from: at(tie.id), to, closed: true, entries: [ENTRY('Other words.')], savePart: async () => null })).toEqual({ ok: false, code: null });
    expect(server.asked).toEqual([]);
    asItStood(get);
  });
});
