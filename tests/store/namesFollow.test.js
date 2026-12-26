/**
 * tests/store/namesFollow.test.js: A NEW NAME REACHES THE MAKER'S WORDS BESIDE THE RECORD IN THE SAME CHANGE (R119; the owner, 17:01 UTC on 2026-12-22:
 * "if we change the name of something, all of its links' names change as well?"). Through the store's own slice and the one door, the save service
 * mocked at its edge. HELD: an NPC's, a power's, a past event's and the settlement's new name stand in the maker's own words and in the record's
 * lines, on the device and on the server; one "Undo" takes all of it back and "Redo" brings it again; the narration goes along by its own writer.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const server = vi.hoisted(() => ({ row: /** @type {any} */ (null), refusePart: 0 }));
const copy = (v) => JSON.parse(JSON.stringify(v));
/** The server moves a renamed power's words with it, by the names the power says it bore. */
const moved = vi.hoisted(() => (edits, settlement) => edits.map((edit) => {
  const slug = (name) => `card:faction:faction.${name.toLowerCase().replace(/^the /, 'the ').replace(/[^a-z0-9]+/g, '_')}`;
  const now = (settlement.powerStructure?.factions || []).find((f) => (f.formerNames || []).some((name) => slug(name) === edit.part));
  return now ? { ...edit, part: slug(now.faction) } : edit;
}));
vi.mock('../../src/lib/saves.js', () => ({ saves: {
  isConfigured: true,
  update: vi.fn(async (_id, partial) => {
    if (partial.name !== undefined) server.row = { ...server.row, name: partial.name };
    if (partial.settlement !== undefined) server.row = { ...server.row, settlement: copy(partial.settlement), dossier_edits: moved(server.row.dossier_edits, partial.settlement) };
    return 'save-1';
  }),
  read: vi.fn(async () => copy(server.row)),
} }));
vi.mock('../../src/lib/dossierEdits.js', () => ({
  saveDossierPart: vi.fn(async (_id, part, entries) => {
    if (server.refusePart > 0) { server.refusePart -= 1; throw new Error('offline'); }
    server.row = { ...server.row, dossier_edits: [...server.row.dossier_edits.filter((e) => e.part !== part), ...entries.map((e) => ({ part, ...e }))] };
    return copy(server.row.dossier_edits);
  }),
  setDossierEye: vi.fn(), writeSwitchToRow: vi.fn(),
}));

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { applyTownEditChange, beginTownEdit, saveTownEdit, writeSavedRecord } from '../../src/store/townEditSession.js';
import { activateOutboxOwner, resetOutbox, setOutboxClock, setOutboxScheduler } from '../../src/store/outbox.js';
import { asOneChange, lastChangeOf, partEntriesOf, rememberChange } from '../../src/store/lastChange.js';
import { pressLastChange } from '../../src/components/lastChange/pressLastChange.js';
import { wordsFollowThePart, wordsFollowTheTown } from '../../src/components/editKit/namesFollow.js';
import { saveDossierPart } from '../../src/lib/dossierEdits.js';
import { factionIdFromName } from '../../src/lib/entities.js';
import { CARD_KINDS } from '../../src/domain/display/cardKinds.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const ENTRY = (field, html) => ({ field: [field], html, font: 'lora', size: 'body', ink: 'ink' });
const FOUNDING = 'part:history.founding';
const EVENT = 'card:event:event_1';
const card = (name) => `card:faction:${factionIdFromName(name)}`;
const TOWN = () => ({ id: 'town-1', name: 'Ashford', seed: 's', tier: 'town', nameSetByOwner: 'Ashford', institutions: [], conflicts: [], relationships: [],
  npcs: [{ id: 'npc_1', name: 'Mara Vell', role: 'Reeve' }, { id: 'npc_2', name: 'Tomas Reed', role: 'Miller', plotHooks: ['Fears Mara Vell since the Dry Year.'] }],
  history: { founding: { reason: 'A ford.' }, historicalEvents: [{ id: 'event_1', name: 'The Dry Year', description: 'No rain.' }], currentTensions: [] },
  powerStructure: { factions: [{ faction: 'Merchants', power: 30, isGoverning: true, desc: 'They buy.' }, { faction: 'Military', power: 20, desc: 'They guard.' }], conflicts: [] } });
const ROW = () => ({ id: 'save-1', name: 'Ashford', timestamp: '2026-12-18T10:00:00.000Z', settlement: TOWN(), campaignState: { phase: 'draft', eventLog: [] }, gallery_member_overrides: null,
  dossier_edits: [{ part: FOUNDING, ...ENTRY('reason', '<b>Mara Vell</b> and the Merchants came to Ashford before the Dry Year.') }, { part: card('Merchants'), ...ENTRY('desc', 'They owe Mara Vell.') }],
  aiData: { aiSettlement: { summary: 'Mara Vell counts.' } } });
const renames = vi.fn(async () => {});
function open() {
  const store = create(immer((set, get) => ({ ...createSettlementSlice(set, get), savedSettlements: [ROW()], activeSaveId: 'save-1', settlement: TOWN(), campaigns: [], campaignsLoaded: true, applyCosmeticRename: renames })));
  return { get: store.getState, set: store.setState };
}
const words = (row, part) => partEntriesOf(row.dossier_edits, part).map((e) => e.html);
const state = (get) => { const row = get().savedSettlements[0]; return { hook: row.settlement.npcs[1].plotHooks?.[0], founding: words(row, FOUNDING), power: [card('Merchants'), card('The Golden Scales')].map((a) => words(row, a)) }; };
const served = () => state(() => ({ savedSettlements: [server.row] }));
async function save(get, set, change) {
  expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
  expect(await applyTownEditChange(get, set, change)).toMatchObject({ ok: true });
  expect(await saveTownEdit(get, set)).toMatchObject({ ok: true, written: true });
}
/** "Undo" gives what stood before and "Redo" what stood after, on both sides. */
async function thereAndBack(get, set, before, after) {
  for (const stood of [before, after]) {
    await pressLastChange(get, set);
    expect(lastChangeOf(get())).toMatchObject({ failed: false });
    expect([state(get), served()]).toEqual([stood, stood]);
  }
}

beforeEach(() => {
  const data = new Map();
  globalThis.localStorage = { getItem: (k) => data.get(String(k)) ?? null, setItem: (k, v) => { data.set(String(k), String(v)); }, removeItem: (k) => { data.delete(String(k)); }, clear: () => { data.clear(); } };
  setOutboxClock(() => 1_000_000); setOutboxScheduler(null); resetOutbox(); activateOutboxOwner('test-owner');
  Object.assign(server, { row: ROW(), refusePart: 0 });
  renames.mockClear(); vi.mocked(saveDossierPart).mockClear();
});

describe('a new name and the maker\'s own words, one change', () => {
  it('an NPC\'s: in the record\'s lines, in every part\'s words and in the narration; one "Undo" takes it all back', async () => {
    const { get, set } = open();
    const before = state(get);
    await save(get, set, { kind: 'set-person-attribute', id: 'npc_1', attribute: 'name', value: 'Isolde Marsh' });
    const after = state(get);
    expect(after).toEqual({ hook: 'Fears Isolde Marsh since the Dry Year.', founding: ['<b>Isolde Marsh</b> and the Merchants came to Ashford before the Dry Year.'], power: [['They owe Isolde Marsh.'], []] });
    expect(served()).toEqual(after);
    await vi.waitFor(() => expect(renames).toHaveBeenCalled());
    expect(renames).toHaveBeenLastCalledWith({ saveId: 'save-1', kind: 'person', oldName: 'Mara Vell', newName: 'Isolde Marsh', selfId: 'npc_1' });
    await thereAndBack(get, set, before, after);
    await vi.waitFor(() => expect(renames.mock.calls.map(([one]) => one.newName)).toEqual(['Isolde Marsh', 'Mara Vell', 'Isolde Marsh']));
  });

  it('a power\'s: its own words move with it, and "Undo" lays them where the older record looks for them', async () => {
    const { get, set } = open();
    const before = state(get);
    await save(get, set, { kind: 'rename-powers', renames: [['Merchants', 'The Golden Scales']] });
    const after = state(get);
    expect(after.founding).toEqual(['<b>Mara Vell</b> and the Golden Scales came to Ashford before the Dry Year.']);
    expect(after.power).toEqual([[], ['They owe Mara Vell.']]);
    await thereAndBack(get, set, before, after);
  });

  it('a past event\'s, given by its own words, and the settlement\'s, given in its header', async () => {
    const { get, set } = open();
    const before = state(get);
    await asOneChange(async () => {
      get().updateSavedSettlement('save-1', { dossier_edits: await saveDossierPart('save-1', EVENT, [ENTRY('name', 'The Long Drought')]) });
      rememberChange(get, set, 'save-1', { road: 'part', address: EVENT, before: [], after: partEntriesOf(server.row.dossier_edits, EVENT) });
      await wordsFollowThePart(get, set, 'save-1', EVENT, [], writeSavedRecord);
    });
    const after = state(get);
    expect([after.hook, ...after.founding]).toEqual(['Fears Mara Vell since the Long Drought.', '<b>Mara Vell</b> and the Merchants came to Ashford before the Long Drought.']);
    await thereAndBack(get, set, before, after);
    const named = get().savedSettlements[0].settlement;
    let landing;
    get().renameSettlement('save-1', 'Brook', (p) => { landing = p; });
    expect(await landing).toBe(true);
    await wordsFollowTheTown(get, set, 'save-1', named, 'Ashford', 'Brook');
    expect(words(server.row, FOUNDING)).toEqual(['<b>Mara Vell</b> and the Merchants came to Brook before the Long Drought.']);
  });

  it('a village made a town: the words on a conflict and on a power that the new size calls otherwise stand on their cards, once, and "Undo" lays them back', async () => {
    await loadGenerationLawPayloads();
    const manor = (/** @type {any} */ s) => s.conflicts.find((/** @type {any} */ c) => c.parties.includes('Elders') || c.parties.includes('Manor'));
    let born;
    for (let i = 0; !(born && manor(born)); i += 1) born = copy(generateSettlementPipeline({ ...birthConfig({ settType: 'village', selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: `words-${i}`, customContent: {} }));
    const quarrel = manor(born);
    const [old, now] = quarrel.parties.includes('Elders') ? ['Elders', 'Officials'] : ['Manor', 'Gentry'];
    const at = (/** @type {any} */ c) => `card:conflict:${CARD_KINDS.conflict.idOf(c)}`;
    const row = { ...ROW(), settlement: born, dossier_edits: [{ part: at(quarrel), ...ENTRY('desc', 'Mine on the conflict.') }, { part: card(old), ...ENTRY('desc', 'Mine on the power.') }] };
    server.row = copy(row);
    const { get, set } = open();
    set((draft) => { draft.savedSettlements = [copy(row)]; draft.settlement = copy(born); });
    await save(get, set, { kind: 'change-place', size: 'town', population: 900 });
    const town = get().savedSettlements[0].settlement;
    const today = town.conflicts.filter((/** @type {any} */ c) => c.issue === quarrel.issue);
    expect(today.map((/** @type {any} */ c) => c.parties.includes(now) && !c.parties.includes(old))).toEqual([true]);
    const places = [at(quarrel), at(today[0]), card(old), card(now)];
    const stood = [[['Mine on the conflict.'], [], ['Mine on the power.'], []], [[], ['Mine on the conflict.'], [], ['Mine on the power.']]];
    const all = () => [get().savedSettlements[0], server.row].map((held) => places.map((part) => words(held, part)));
    expect(all()).toEqual([stood[1], stood[1]]);
    for (const side of [0, 1]) {
      await pressLastChange(get, set);
      expect(lastChangeOf(get())).toMatchObject({ failed: false });
      expect(all()).toEqual([stood[side], stood[side]]);
    }
  }, 120_000);

  it('words that cannot be written keep the old name, the change stands, and "Undo" still takes back what landed', async () => {
    const { get, set } = open();
    const before = state(get);
    server.refusePart = 1;
    await save(get, set, { kind: 'set-person-attribute', id: 'npc_1', attribute: 'name', value: 'Isolde Marsh' });
    const after = state(get);
    expect([after.hook, after.founding, after.power[0]]).toEqual(['Fears Isolde Marsh since the Dry Year.', before.founding, ['They owe Isolde Marsh.']]);
    await thereAndBack(get, set, before, after);
  });
});
