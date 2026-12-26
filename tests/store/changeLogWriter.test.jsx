/**
 * @vitest-environment jsdom
 *
 * tests/store/changeLogWriter.test.jsx: THE CHRONICLE IS WRITTEN BY EVERY ROAD (CHRONICLE 1, F 1, and CHRONICLE 2; the owner's words of 2026-12-23, "All
 * it does is record any changes based on date and time that the user did", and of 2026-12-24, "It is the complete documentation of everything that was
 * changed"). Through the store's own settlement slice and the real door, the save service mocked at its edge, the entries in this browser's own table.
 *
 * HELD: every kind the change pages offer and every other road writes one entry with its sentence; several changes in one press are one entry; "Undo" and
 * "Redo" an entry each; a version laid back one; a press laid back whole none; an entry that cannot be written says nothing, touches nothing, and goes
 * with the next; a deleted thing's whole card stands beneath its sentence.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const server = vi.hoisted(() => ({ row: /** @type {any} */ (null), refuseLog: 0, reads: true, closed: false }));
const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    isConfigured: false,
    update: vi.fn(async (_id, partial) => {
      server.row = { ...server.row, ...copy(partial) };
      return 'save-1';
    }),
    read: vi.fn(async (id) => (String(id) === 'save-1' && server.row ? copy(server.row) : null)),
  },
}));
vi.mock('../../src/lib/settlementChanges.js', async (/** @type {any} */ importOriginal) => {
  const real = await importOriginal();
  return { ...real, addChange: async (/** @type {any[]} */ ...asked) => { if (server.refuseLog > 0) { server.refuseLog -= 1; throw new Error('offline'); } return real.addChange(...asked); } };
});
// the pages are drawn where a case asks what they print; everywhere else an entry opens to nothing (every page of every kind: tests/store/chronicleEveryDoor.*.test.jsx)
vi.mock('../../src/components/changeLog/readPages.jsx', async (/** @type {any} */ importOriginal) => {
  const real = await importOriginal();
  return { ...real, readDossier: async (/** @type {any} */ state) => { if (server.closed) throw new Error('the site was closed'); return server.reads ? real.readDossier(state) : { pages: [] }; } };
});
vi.mock('../../src/lib/dossierEdits.js', () => ({
  saveDossierPart: vi.fn(async (_id, part, entries) => {
    server.row = { ...server.row, dossier_edits: [...(server.row.dossier_edits || []).filter((/** @type {any} */ e) => e.part !== part), ...entries.map((/** @type {any} */ e) => ({ part, ...e }))] };
    return copy(server.row.dossier_edits);
  }),
  setDossierEye: vi.fn(async () => null), writeSwitchToRow: vi.fn(),
}));

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { applyTownEditChange, beginTownEdit, saveTownEdit } from '../../src/store/townEditSession.js';
import { OP_KIND_BARRIER, activateOutboxOwner, peekOps, resetOutbox, setOutboxClock, setOutboxScheduler } from '../../src/store/outbox.js';
import { asOneChange, layBackPress, partEntriesOf, rememberChange } from '../../src/store/lastChange.js';
import { pressLastChange } from '../../src/components/lastChange/pressLastChange.js';
import { saveDossierPart } from '../../src/lib/dossierEdits.js';
import '../../src/components/changeLog/ChronicleKeeper.jsx'; // the site's frame, which hands the writer the reader of the pages
import { forgetWaiting, logSettled } from '../../src/components/changeLog/changeLogWriter.js';
import { sentenceText } from '../../src/components/changeLog/changeLogWords.js';
import { listChanges, readChange } from '../../src/lib/settlementChanges.js';
import { forgetHeld, waitingIn } from '../../src/lib/changesWaiting.js';
import { resumeLines } from '../../src/store/lineAfter.js';
import { forgetWriter } from '../../src/store/pressKept.js';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import * as KINDS_TABLE from '../../src/domain/townEdit/kindTable.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { governmentNameOf } from '../../src/domain/seat/governmentRecord.js';
import { printedGovernmentName } from '../../src/data/governmentGrid.js';
import { RESOURCE_DATA } from '../../src/data/goods/identity.js';
import { formatCount } from '../../src/domain/formatNumber.js';
import { resourceDisplayName } from '../../src/domain/display/resourceDisplayName.js';
import { placeOf, PLACE_ROUTES, PLACE_TERRAINS, PLACE_THREATS, resourceStateOf } from '../../src/domain/townEdit/placeFit.js';
import { routeName, sizeName, terrainName, threatName } from '../../src/components/townPages/placeShown.js';
import { savePlace } from '../../src/components/townPages/placeSave.js';
import { oneStepOfEach } from '../domain/townEdit/oneStepOfEach.js';

await loadGenerationLawPayloads();
/** A settlement as the site makes one now, with a crisis on it. */
const forge = (/** @type {string} */ settType, /** @type {string} */ seed) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: ['under_siege'] }), _seatLawVersion: 3 }, null, { seed, customContent: {} }));
const TOWNS = [forge('village', 'chronicle-1'), forge('town', 'chronicle-2'), forge('city', 'chronicle-3')];
const ROW = (/** @type {any} */ settlement) => ({ id: 'save-1', name: settlement.name, createdAt: '2026-12-01T10:00:00.000Z', settlement: copy(settlement), campaignState: { phase: 'draft', eventLog: [] },
  dossier_edits: [], gallery_member_overrides: null, aiData: { aiSettlement: null, dossierNotes: { dmNotes: '', aiGuidance: '' } }, versionHistory: [] });

function makeStore(/** @type {any} */ settlement) {
  server.row = ROW(settlement);
  const store = create(immer((set, get) => ({ ...createSettlementSlice(set, get), savedSettlements: [ROW(settlement)], activeSaveId: 'save-1', settlement: copy(settlement), campaigns: [], campaignsLoaded: true })));
  return { get: /** @type {() => any} */ (store.getState), set: /** @type {any} */ (store.setState) };
}
const rowOf = (/** @type {any} */ get) => get().savedSettlements[0];
/** The settlement's entries, oldest first, once every one asked for has been written and filled in. */
async function said(/** @type {any} */ _get) {
  for (let i = 0; i < 6; i += 1) { await new Promise((r) => { setTimeout(r, 0); }); await logSettled(); }
  return (await listChanges('save-1')).entries.reverse();
}
/** Two presses of a maker never stand in one moment. */
const later = () => new Promise((r) => { setTimeout(r, 3); });
async function save(/** @type {any} */ get, /** @type {any} */ set, /** @type {any[]} */ changes) {
  await later();
  expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
  for (const change of changes) expect(await applyTownEditChange(get, set, change), JSON.stringify(change)).toMatchObject({ ok: true });
  return saveTownEdit(get, set);
}

beforeEach(() => {
  localStorage.clear();
  setOutboxClock(() => 1_000_000); setOutboxScheduler(null); resetOutbox(); activateOutboxOwner('test-owner');
  Object.assign(server, { refuseLog: 0, reads: false, closed: false });
  forgetWaiting(); forgetHeld();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});


/** What each kind's line must say, from the settlement as it stood and as it stands. @type {Record<string, (was: any, now: any, c: any) => string | RegExp>} */
const personIn = (/** @type {any} */ s, /** @type {any} */ id) => s.npcs.find((/** @type {any} */ p) => String(p.id) === String(id))?.name;
const plain = (/** @type {string} */ words) => new RegExp(words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const government = (/** @type {any} */ s) => printedGovernmentName(governmentNameOf(s));
/** The one beneath a crisis's own. */
const beneath = (/** @type {any} */ s) => printedGovernmentName(s.powerStructure.seat.name);
/** @type {Record<string, (was: any, now: any, c: any) => string | RegExp>} */
const SAYS = {
  'add-institution': (_w, _n, c) => `Added ${c.name}.`,
  'remove-institution': () => /^Removed [^,]+\.$/,
  'add-export': (_w, _n, c) => `Added ${c.label} to the exports.`,
  'remove-export': () => /^Removed .+ from the exports\.$/,
  'add-import': (_w, _n, c) => `Added ${c.label} to the imports.`,
  'remove-import': () => /^Removed .+ from the imports\.$/,
  'add-crisis': () => /^Added the crisis [A-Z][^,]+\.$/,
  'remove-crisis': () => /^Removed the crisis [A-Z][^,]+\.$/,
  'add-person': (_w, n) => `Added ${n.npcs.at(-1).name}.`,
  'remove-person': (w, _n, c) => `Removed ${personIn(w, c.id)}.`,
  'set-person-attribute': (w, n, c) => `Renamed ${personIn(w, c.id)} to ${personIn(n, c.id)}.`,
  'set-backs': () => /^Changed what [A-Z].* backs\.$/,
  'choose-ruler': (_w, _n, c) => plain(` to ${c.power}.`),
  'choose-government': (w, n) => { const of = government(w) === government(n) ? beneath : government; return `Changed the government from ${of(w)} to ${of(n)}.`; },
  'rename-powers': (_w, _n, c) => `Renamed ${c.renames[0][0]} to ${c.renames[0][1]}.`,
  'rename-government': (w, _n, c) => `Renamed ${government(w)} to ${c.to}.`,
  'remove-tie': () => /^Removed the tie between .+ and .+\.$/,
  'set-tie': (_w, n, c) => plain(`Changed the tie between ${personIn(n, c.from)} and ${personIn(n, c.to)}.`),
  'remove-quarrel': () => /^Removed the conflict between .+ and .+\.$/,
  'set-quarrel': () => /^Changed the conflict between .+ and .+\.$/,
  'remove-event': () => /^Removed the event .+\.$/,
  'remove-tension': () => /^Removed the tension .+\.$/,
  'edit-rumours': () => 'Added a rumour.',
  'change-place': (w, n) => `Changed ${w.tier === n.tier ? '' : `the size from ${sizeName(w.tier)} to ${sizeName(n.tier)} and `}the population from ${formatCount(w.population)} to ${formatCount(n.population)}.`,
  'change-resource': (_w, _n, c) => `Added ${resourceDisplayName(c.key)} to the resources.`,
};
const KIND_WORDS_OF = {
  institutions: ['add-institution', 'remove-institution', 'set-backs'], goods: ['add-export', 'remove-export', 'add-import', 'remove-import'], crises: ['add-crisis', 'remove-crisis'],
  powers: ['rename-powers', 'rename-government', 'choose-ruler', 'choose-government', 'remove-quarrel', 'set-quarrel'],
  people: ['add-person', 'remove-person', 'set-person-attribute', 'remove-tie', 'set-tie'], history: ['remove-event', 'remove-tension'], texts: ['edit-rumours'],
  settlement: ['change-place', 'change-resource'],
};
const WITH_CARD = ['remove-person', 'remove-institution', 'remove-crisis', 'remove-event', 'remove-tension'];

describe('every kind the change pages offer', () => {
  const met = new Set();
  TOWNS.forEach((town, i) => it(`one entry each, with its sentence, its kind and its card (${['a village', 'a town', 'a city'][i]})`, async () => {
    for (const change of oneStepOfEach(town)) {
      const { get, set } = makeStore(town);
      localStorage.clear();
      server.reads = WITH_CARD.includes(change.kind);
      expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
      if (!(await applyTownEditChange(get, set, change)).ok) continue; // what this settlement refuses is no change
      expect(await saveTownEdit(get, set)).toMatchObject({ ok: true });
      const log = await said(get);
      expect(log, change.kind).toHaveLength(1);
      const [entry] = log;
      const says = SAYS[change.kind](town, rowOf(get).settlement, change);
      if (typeof says === 'string') expect(sentenceText(entry)).toBe(says); else expect(sentenceText(entry)).toMatch(says);
      const own = Object.entries(KIND_WORDS_OF).find(([, kinds]) => kinds.includes(change.kind))?.[0];
      expect(entry.kinds, change.kind).toContain(own);
      expect(entry.kinds.length === 1 || !!entry.more, `${change.kind}: another kind only with what came beside it`).toBe(true);
      if (server.reads) {
        expect(entry.own.length, `${change.kind}: its whole card`).toBeGreaterThan(0);
        expect(entry.own.every((l) => l.op === 'remove' && !!l.was), change.kind).toBe(true);
      }
      expect([entry.open, entry.missed], change.kind).toEqual([undefined, undefined]);
      // no saved row carries any of it
      expect(JSON.stringify([server.row, rowOf(get)])).not.toContain('changeLog'); // anchored: the entry itself is read above
      met.add(change.kind);
    }
  }, 120_000));
  it('no kind of the table was left out', () => {
    const table = Object.values(KINDS_TABLE).map((k) => k.kind);
    expect(table.filter((k) => !met.has(k))).toEqual([]);
  });
});

/** Two institutions this settlement has not and takes. */
const comers = (/** @type {any} */ town) => ['Glassblower', 'Bathhouse', 'Cooper', 'Weaver', 'Tanner', 'Apothecary', 'Butcher']
  .filter((name) => !town.institutions.some((/** @type {any} */ i) => i.name === name) && applyTownChange({ id: 'r', name: town.name, settlement: copy(town) }, { kind: 'add-institution', name }).ok).slice(0, 2);

describe('one press, one line', () => {
  const town = TOWNS[1];
  it('several of one sort, several sorts, and several kinds', async () => {
    const { get, set } = makeStore(town);
    const gone = oneStepOfEach(town).find((c) => c.kind === 'remove-institution');
    await save(get, set, [{ kind: 'add-institution', name: comers(town)[0] }, { kind: 'add-institution', name: comers(town)[1] }, gone, { kind: 'add-export', label: 'Trained falcons' }]);
    const log = await said(get);
    expect(log).toHaveLength(1);
    expect(sentenceText(log[0])).toMatch(new RegExp(`^Added ${comers(town).join(' and ')}, removed [^,]+, added Trained falcons to the exports\\.$`));
    expect(log[0].kinds.slice(0, 2)).toEqual(['institutions', 'goods']);
  });
  it('what a person\'s page changes stands beneath its sentence by its labels, old and new; a person added and named in one press by the last name', async () => {
    const { get, set } = makeStore(town);
    const id = String(town.npcs[0].id);
    await save(get, set, [{ kind: 'set-person-attribute', id, attribute: 'goal', part: 'short', typed: 'Wants a quiet winter and no more visitors.' }, { kind: 'set-person-attribute', id, attribute: 'secret', typed: 'Keeps a second set of keys.' }]);
    await save(get, set, [{ kind: 'add-person', role: 'the fishmonger', institution: town.institutions[0].name }]);
    const log = await said(get);
    expect(log.map(sentenceText)).toEqual([`Changed ${town.npcs[0].name}.`, `Added ${rowOf(get).settlement.npcs.at(-1).name}.`]);
    expect(log[0].own.map((l) => [l.label, l.now, !!l.was])).toEqual([['Wants', 'Wants a quiet winter and no more visitors.', true], ['Secret', 'Keeps a second set of keys.', !!town.npcs[0].secret]]);
  });
  it('a press laid back whole leaves no line', async () => {
    const { get, set } = makeStore(town);
    await asOneChange(async () => {
      rememberChange(get, set, 'save-1', { road: 'name', before: 'A', after: 'B' });
      layBackPress();
    });
    expect(await said(get)).toEqual([]);
  });
});

const WORDS = (/** @type {string} */ html) => [{ field: ['reason'], html, font: 'lora', size: 'body', ink: 'ink' }];
describe('the other roads', () => {
  const [town] = TOWNS;
  /** The maker's words saved on one part, as the kit saves and remembers them. */
  async function write(/** @type {any} */ get, /** @type {any} */ set, /** @type {string} */ part, /** @type {any[]} */ entries) {
    await later();
    const before = partEntriesOf(rowOf(get).dossier_edits, part);
    const list = await saveDossierPart('save-1', part, entries);
    get().updateSavedSettlement('save-1', { dossier_edits: list });
    rememberChange(get, set, 'save-1', { road: 'part', address: part, before, after: partEntriesOf(list, part) });
  }
  it('words on a card, words in a section, the original words back', async () => {
    const { get, set } = makeStore(town);
    const npc = town.npcs[0];
    await write(get, set, String(cardPartAddress('npc', npc)), [{ ...WORDS('Mine.')[0], field: ['history'] }]);
    await write(get, set, 'part:history.founding', WORDS('Mine.'));
    await write(get, set, String(cardPartAddress('npc', npc)), []);
    const log = await said(get);
    expect(log.map(sentenceText)).toEqual([`Changed the words on ${npc.name}.`, 'Changed the words in Founding.', `Restored the original words on ${npc.name}.`]);
    // the words themselves, old and new
    expect(log[1].own).toEqual([expect.objectContaining({ was: expect.any(String), now: 'Mine.' })]);
    expect(log[2].own[0].was).toBe('Mine.');
  });
  it('the same words again are a second entry: nothing is folded into what stood before', async () => {
    const { get, set } = makeStore(town);
    await write(get, set, 'part:history.founding', WORDS('One.'));
    await write(get, set, 'part:history.founding', WORDS('Two.'));
    const log = await said(get);
    expect(log.map((e) => [sentenceText(e), e.own[0].now])).toEqual([['Changed the words in Founding.', 'One.'], ['Changed the words in Founding.', 'Two.']]);
    expect(log[1].own[0].was).toBe('One.');
  });
  it('the settlement\'s name, and the notes with the paragraphs that differ', async () => {
    const { get, set } = makeStore(town);
    rememberChange(get, set, 'save-1', { road: 'name', before: 'Cnocby', after: 'Cnocmor' });
    await later();
    rememberChange(get, set, 'save-1', { road: 'notes', before: { dmNotes: 'It stays.', aiGuidance: '' }, after: { dmNotes: 'It stays.\nQuietword', aiGuidance: '' } });
    await later();
    rememberChange(get, set, 'save-1', { road: 'notes', before: { dmNotes: 'It stays.\nQuietword', aiGuidance: '' }, after: { dmNotes: 'It stays.', aiGuidance: 'Softword' } });
    const log = await said(get);
    expect(log.map(sentenceText)).toEqual(['Renamed the settlement from Cnocby to Cnocmor.', 'Changed the GM notes.', 'Changed the GM notes and the enhancement instructions.']);
    expect(log[1].own.map((l) => [l.was, l.now])).toEqual([[undefined, 'Quietword']]);
    expect(log[2].own.map((l) => [l.was, l.now])).toEqual([['Quietword', undefined], [undefined, 'Softword']]);
    await later();
    rememberChange(get, set, 'save-1', { road: 'notes', before: { dmNotes: 'The mill is haunted (3 ghosts).\nwolves, bears and goblins', aiGuidance: '' }, after: { dmNotes: 'The mill is haunted (5 ghosts).\nwolves and goblins', aiGuidance: '' } });
    expect((await said(get))[3].own.map((l) => [l.was, l.now]), 'each paragraph whole').toEqual([['The mill is haunted (3 ghosts).', 'The mill is haunted (5 ghosts).'], ['wolves, bears and goblins', 'wolves and goblins']]);
  });
  it('"Undo" and "Redo" write a line each, and lay no older log back', async () => {
    const { get, set } = makeStore(town);
    const change = oneStepOfEach(town).find((c) => c.kind === 'remove-person');
    const name = personIn(town, change.id);
    await save(get, set, [change]);
    await said(get); await later();
    await pressLastChange(get, set);
    await said(get); await later();
    await pressLastChange(get, set);
    const log = await said(get);
    expect(log.map(sentenceText)).toEqual([`Removed ${name}.`, `Undone: removed ${name}.`, `Redone: removed ${name}.`]);
    expect(log.map((e) => [e.by, e.kinds.includes('people')])).toEqual([[undefined, true], ['undo', true], ['redo', true]]);
    expect(peekOps().filter((o) => o.kind !== OP_KIND_BARRIER)).toEqual([]);
  });
  // RE-AIMED (VERSIONS, 2026-12-24): a version laid back by its own road, handed over as the remembered half
  it('a version restored is an entry, and the Chronicle stands on after it', async () => {
    const { get, set } = makeStore(town);
    await save(get, set, [{ kind: 'add-institution', name: 'Glassblower' }]);
    await said(get); await later();
    const side = (/** @type {any} */ settlement) => ({ settlement, dossierEdits: [], aiData: null, name: settlement.name, tier: settlement.tier, closed: [] });
    const after = side(copy(town));
    const before = side(copy(rowOf(get).settlement));
    set((/** @type {any} */ s) => { s.settlement = copy(town); s.savedSettlements[0].settlement = copy(town); });
    server.row = { ...server.row, settlement: copy(town) };
    rememberChange(get, set, 'save-1', { road: 'version', before, after, version: { at: '2026-12-20T14:00:00Z', name: 'Before the siege', kind: 'hand' } });
    expect((await said(get)).map(sentenceText)).toEqual(['Added Glassblower.', 'Restored the snapshot “Before the siege”.']);
    expect(rowOf(get).settlement.institutions.some((/** @type {any} */ x) => x.name === 'Glassblower')).toBe(false);
  });
});

describe('an entry that cannot be written', () => {
  it('leaves the change as it is, says nothing, and goes with the next line', async () => {
    const town = TOWNS[1];
    const [first, second] = comers(town);
    const { get, set } = makeStore(town);
    server.refuseLog = 9; // as long as there is no connection
    expect(await save(get, set, [{ kind: 'add-institution', name: first }])).toMatchObject({ ok: true, written: true });
    expect(await said(get)).toEqual([]);
    expect(rowOf(get).settlement.institutions.some((/** @type {any} */ x) => x.name === first)).toBe(true);
    expect(get().campaignSyncError ?? null).toBeNull();
    expect(peekOps().filter((o) => o.kind !== OP_KIND_BARRIER)).toEqual([]);
    server.refuseLog = 0;
    await save(get, set, [{ kind: 'add-institution', name: second }]);
    expect((await said(get)).map(sentenceText)).toEqual([`Added ${first}.`, `Added ${second}.`]);
  });
});

describe('the site closed right after a press', () => {
  it('the entry stands with its sentence, and is whole at the next opening: everything the pages printed otherwise is in it', async () => {
    const town = TOWNS[0];
    const press = [{ kind: 'remove-institution', name: town.institutions[0].name }];
    const told = async (/** @type {boolean} */ closed) => {
      localStorage.clear();
      Object.assign(server, { reads: true, closed });
      const { get, set } = makeStore(town);
      expect(await save(get, set, press)).toMatchObject({ ok: true });
      const [first] = await said(get);
      expect(sentenceText(first)).toMatch(/^Removed /);
      expect((await readChange('save-1', first.id)).things === null, 'read before the site was closed').toBe(closed);
      expect(waitingIn('reading', null).length).toBe(closed ? 1 : 0);
      forgetWaiting(); forgetHeld(); // the site is closed, and opened again
      server.closed = false;
      resumeLines(get);
      const entries = await said(get);
      expect(entries.length).toBe(1);
      expect(waitingIn('reading', null)).toEqual([]);
      const { id: _id, at: _at, ...rest } = await readChange('save-1', entries[0].id);
      return rest;
    };
    const whole = await told(false);
    expect(whole.things.length).toBeGreaterThan(0);
    expect(await told(true)).toEqual(whole);
  }, 90_000); // every page of the settlement is read four times here
  it('closed before what writes the entry had even come, the press itself is kept and its entry is whole at the next opening, once', async () => {
    const town = TOWNS[0];
    const { get, set } = makeStore(town);
    server.reads = true;
    forgetWriter();
    expect(await save(get, set, [{ kind: 'remove-institution', name: town.institutions[0].name }])).toMatchObject({ ok: true });
    const left = Object.entries(localStorage).filter(([key]) => key.startsWith('sf_chronicle_'));
    expect(waitingIn('pressed', null)).toHaveLength(1);
    const [whole] = await said(get);
    expect(waitingIn('pressed', null)).toEqual([]);
    // the browser as the closed site left it
    localStorage.clear(); forgetWaiting(); forgetHeld(); forgetWriter();
    for (const [key, words] of left) localStorage.setItem(key, words);
    resumeLines(get);
    const [again, ...more] = await said(get);
    expect(more).toEqual([]);
    expect(waitingIn('pressed', null)).toEqual([]);
    expect(await readChange('save-1', again.id)).toEqual(await (async () => ({ ...whole, things: (await readChange('save-1', whole.id)).things }))());
  }, 90_000);
});

describe('the settlement itself and its resources (the owner\'s orders 98 and 99 of 2026-12-24)', () => {
  const [town] = TOWNS;
  const at = placeOf(town);
  const other = (/** @type {readonly string[]} */ list, /** @type {string} */ now) => String(list.find((x) => x !== now));
  const [terrain, route, threat] = [other(PLACE_TERRAINS, at.terrain), other(PLACE_ROUTES, at.route), other(PLACE_THREATS, at.threat)];
  const people = `the population from ${formatCount(at.population)} to 9,000`;
  const size = `the size from ${sizeName(town.tier)} to ${sizeName('city')}`;
  const land = `the terrain from ${terrainName(at.terrain)} to ${terrainName(terrain)}`;
  const road = `the trade route from ${routeName(at.route)} to ${routeName(route)}`;
  it.each([
    ['its size', { size: 'city', population: 9000 }, `${size} and ${people}`], ['its land', { terrain, resources: 'keep' }, land], ['its route', { route }, road],
    ['its threat', { threat }, `the regional threat from ${threatName(at.threat)} to ${threatName(threat)}`],
    ['three of them', { size: 'city', population: 9000, terrain, route, resources: 'keep' }, `${size}, ${people}, ${land} and ${road}`],
  ])('%s, in one sentence', async (_what, change, words) => {
    const { get, set } = makeStore(town);
    await save(get, set, [{ kind: 'change-place', ...change }]);
    const [entry] = await said(get);
    expect(sentenceText(entry)).toBe(`Changed ${words}.`);
    expect(entry.kinds[0]).toBe('settlement');
  });
  it('a resource and its states', async () => {
    const { get, set } = makeStore(town);
    const key = String(Object.keys(RESOURCE_DATA).find((k) => resourceStateOf(town.config, k) === 'none'));
    const step = (/** @type {string} */ state) => save(get, set, [{ kind: 'change-resource', key, state }]);
    for (const state of ['there', 'depleted', 'abundant', 'there', 'none']) { await step(state); await said(get); }
    const name = resourceDisplayName(key);
    expect((await said(get)).map(sentenceText)).toEqual([`Added ${name} to the resources.`, `Changed ${name} from available to depleted.`, `Changed ${name} from depleted to abundant.`, `Changed ${name} from abundant to available.`, `Removed ${name} from the resources.`]);
    // one that was not there is added as it is chosen, in one sentence
    const { get: read, set: put } = makeStore(town);
    await save(read, put, [{ kind: 'change-resource', key, state: 'depleted' }]); await said(read); await later();
    await save(read, put, [{ kind: 'change-resource', key, state: 'none' }]); await said(read); await later();
    await save(read, put, [{ kind: 'change-resource', key, state: 'abundant' }]);
    expect((await said(read)).map(sentenceText).slice(-3)).toEqual([`Added ${name} to the resources as depleted.`, `Removed ${name} from the resources.`, `Added ${name} to the resources as abundant.`]);
  });
  it('a new name goes with it as one press: one line, one "Undo", one "Redo", the shelf\'s size with them', async () => {
    const { get, set } = makeStore(town);
    set((/** @type {any} */ s) => { s.savedSettlements[0].tier = town.tier; });
    const names = () => [rowOf(get).name, rowOf(get).settlement.name, rowOf(get).settlement.population, rowOf(get).tier];
    expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
    expect(await applyTownEditChange(get, set, { kind: 'change-place', size: 'city', population: 9000 })).toMatchObject({ ok: true });
    expect(await savePlace(get, set, 'save-1', 'Cnocmor')).toEqual({ ok: true });
    expect(names()).toEqual(['Cnocmor', 'Cnocmor', 9000, 'city']);
    const [entry, ...more] = await said(get);
    expect(more).toEqual([]);
    expect(sentenceText(entry)).toBe(`Changed ${size} and ${people}, renamed the settlement from ${town.name} to Cnocmor.`);
    expect(entry.kinds[0]).toBe('settlement');
    await pressLastChange(get, set); await said(get);
    expect(names()).toEqual([town.name, town.name, town.population, town.tier]);
    expect(rowOf(get).settlement.institutions).toEqual(town.institutions);
    await pressLastChange(get, set); await said(get);
    expect(names()).toEqual(['Cnocmor', 'Cnocmor', 9000, 'city']);
  });
  it('a renaming that throws leaves the place saved and says that it was not all saved; Save pressed again writes the name alone', async () => {
    const { get, set } = makeStore(town);
    const renames = get().renameSettlement;
    expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
    expect(await applyTownEditChange(get, set, { kind: 'change-place', size: 'city', population: 9000 })).toMatchObject({ ok: true });
    set((/** @type {any} */ s) => { s.renameSettlement = () => { throw new TypeError('x'); }; });
    expect(await savePlace(get, set, 'save-1', 'Cnocmor')).toEqual({ ok: false, code: 'save_failed' });
    expect([rowOf(get).settlement.name, rowOf(get).settlement.population]).toEqual([town.name, 9000]);
    set((/** @type {any} */ s) => { s.renameSettlement = renames; });
    expect(await savePlace(get, set, 'save-1', 'Cnocmor')).toEqual({ ok: true });
    expect([rowOf(get).settlement.name, rowOf(get).settlement.population]).toEqual(['Cnocmor', 9000]);
  });
  it('a new name alone is the rename that stands', async () => {
    const { get, set } = makeStore(town);
    expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
    expect(await savePlace(get, set, 'save-1', 'Cnocmor')).toEqual({ ok: true });
    expect((await said(get)).map(sentenceText)).toEqual([`Renamed the settlement from ${town.name} to Cnocmor.`]);
  });
});
