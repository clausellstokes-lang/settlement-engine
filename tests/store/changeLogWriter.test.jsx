/**
 * @vitest-environment jsdom
 *
 * tests/store/changeLogWriter.test.jsx: THE MAKER'S CHANGE LOG IS WRITTEN BY EVERY ROAD (CHRONICLE 1, F 1; the owner's words of 2026-12-23, "All it does
 * is record any changes based on date and time that the user did"). Through the store's own settlement slice, the real door and the real outbox, the save
 * service mocked at its edge.
 *
 * HELD: every kind the change pages offer and every other road writes one entry with its sentence; several changes in one press are one line; "Undo" and
 * "Redo" a line each; the log stands on after a restored version; a press laid back whole none; a log that cannot be written says nothing, touches nothing, and goes with
 * the next; a deleted thing's card is kept as it stood.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const server = vi.hoisted(() => ({ row: /** @type {any} */ (null), refuseLog: 0, asked: 0 }));
const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    isConfigured: false,
    update: vi.fn(async (_id, partial) => {
      server.asked += 1;
      if (server.refuseLog > 0 && Object.keys(partial).join() === 'campaignState') { server.refuseLog -= 1; throw new Error('offline'); }
      server.row = { ...server.row, ...copy(partial) };
      return 'save-1';
    }),
    read: vi.fn(async (id) => (String(id) === 'save-1' && server.row ? copy(server.row) : null)),
  },
}));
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
import '../../src/components/dossier/dossierLazyTabs.js'; // the dossier, which hands the log its cards
import { forgetWaiting, logSettled } from '../../src/components/changeLog/changeLogWriter.js';
import { sentenceText } from '../../src/components/changeLog/changeLogWords.js';
import { readChangeLog } from '../../src/domain/changeLog/changeLog.js';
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
import { routeName, terrainName, threatName } from '../../src/components/townPages/placeShown.js';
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
/** The lines of the row, oldest first, once every line asked for has been written. */
async function said(/** @type {any} */ get) {
  for (let i = 0; i < 6; i += 1) { await new Promise((r) => { setTimeout(r, 0); }); await logSettled(); }
  return readChangeLog(rowOf(get).campaignState.changeLog);
}
async function save(/** @type {any} */ get, /** @type {any} */ set, /** @type {any[]} */ changes) {
  expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
  for (const change of changes) expect(await applyTownEditChange(get, set, change), JSON.stringify(change)).toMatchObject({ ok: true });
  return saveTownEdit(get, set);
}

beforeEach(() => {
  localStorage.clear();
  setOutboxClock(() => 1_000_000); setOutboxScheduler(null); resetOutbox(); activateOutboxOwner('test-owner');
  Object.assign(server, { refuseLog: 0, asked: 0 });
  forgetWaiting();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});


/** What each kind's line must say, from the settlement as it stood and as it stands. @type {Record<string, (was: any, now: any, c: any) => string | RegExp>} */
const personIn = (/** @type {any} */ s, /** @type {any} */ id) => s.npcs.find((/** @type {any} */ p) => String(p.id) === String(id))?.name;
const plain = (/** @type {string} */ words) => new RegExp(words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const government = (/** @type {any} */ s) => printedGovernmentName(governmentNameOf(s));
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
  'choose-ruler': (_w, _n, c) => `Chose ${c.power} to rule.`,
  'choose-government': (_w, n) => `Chose ${government(n)} as the government.`,
  'rename-powers': (_w, _n, c) => `Renamed ${c.renames[0][0]} to ${c.renames[0][1]}.`,
  'rename-government': (w, _n, c) => `Renamed the government from ${government(w)} to ${c.to}.`,
  'remove-tie': () => /^Removed the tie between .+ and .+\.$/,
  'set-tie': (_w, n, c) => plain(`Changed the tie between ${personIn(n, c.from)} and ${personIn(n, c.to)}.`),
  'remove-quarrel': () => /^Removed the quarrel between .+ and .+\.$/,
  'set-quarrel': () => /^Changed the quarrel between .+ and .+\.$/,
  'remove-event': () => /^Removed the event .+\.$/,
  'remove-tension': () => /^Removed the tension .+\.$/,
  'edit-rumours': () => 'Added a rumour.',
  'change-place': (w, n) => `Changed the population from ${formatCount(w.population)} to ${formatCount(n.population)}.`,
  'change-resource': (_w, _n, c) => `Added ${resourceDisplayName(c.key)} to the resources.`,
};
const KIND_WORDS_OF = {
  institutions: ['add-institution', 'remove-institution', 'set-backs'], goods: ['add-export', 'remove-export', 'add-import', 'remove-import'], crises: ['add-crisis', 'remove-crisis'],
  powers: ['rename-powers', 'rename-government', 'choose-ruler', 'choose-government'],
  people: ['add-person', 'remove-person', 'set-person-attribute', 'remove-tie', 'set-tie', 'remove-quarrel', 'set-quarrel'], texts: ['remove-event', 'remove-tension', 'edit-rumours'],
  settlement: ['change-place', 'change-resource'],
};
const CARD_OF = { 'remove-person': 'person', 'remove-institution': 'institution', 'remove-crisis': 'crisis', 'remove-event': 'event', 'remove-tension': 'tension' };

describe('every kind the change pages offer', () => {
  const met = new Set();
  TOWNS.forEach((town, i) => it(`one entry each, with its sentence, its kind and its card (${['a village', 'a town', 'a city'][i]})`, async () => {
    for (const change of oneStepOfEach(town)) {
      const { get, set } = makeStore(town);
      expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
      if (!(await applyTownEditChange(get, set, change)).ok) continue; // what this settlement refuses is no change
      expect(await saveTownEdit(get, set)).toMatchObject({ ok: true });
      const log = await said(get);
      expect(log, change.kind).toHaveLength(1);
      const [entry] = log;
      const says = SAYS[change.kind](town, rowOf(get).settlement, change);
      if (typeof says === 'string') expect(sentenceText(entry)).toBe(says); else expect(sentenceText(entry)).toMatch(says);
      expect(entry.kinds, change.kind).toEqual([Object.entries(KIND_WORDS_OF).find(([, kinds]) => kinds.includes(change.kind))?.[0]]);
      const card = CARD_OF[/** @type {keyof typeof CARD_OF} */ (change.kind)];
      if (card) {
        const kept = entry.cards?.find((c) => c.of === card);
        expect(kept, change.kind).toBeTruthy();
        expect(kept?.lines.length, change.kind).toBeGreaterThan(0);
        expect(sentenceText(entry)).toContain(String(kept?.name));
      }
      // the row on the server holds what this device holds
      expect(server.row.campaignState.changeLog).toEqual(rowOf(get).campaignState.changeLog);
      met.add(change.kind);
    }
  }, 60_000));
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
    expect(log[0].kinds).toEqual(['institutions', 'goods']);
  });
  it('what a person\'s page changes is told by its labels, a person added and named in one press by the last name', async () => {
    const { get, set } = makeStore(town);
    const id = String(town.npcs[0].id);
    await save(get, set, [{ kind: 'set-person-attribute', id, attribute: 'goal', part: 'short', typed: 'Wants a quiet winter and no more visitors.' }, { kind: 'set-person-attribute', id, attribute: 'secret', typed: 'Keeps a second set of keys.' }]);
    await save(get, set, [{ kind: 'add-person', role: 'the fishmonger', institution: town.institutions[0].name }]);
    const log = await said(get);
    expect(log.map(sentenceText)).toEqual([`Changed ${town.npcs[0].name}: wants now and secret.`, `Added ${rowOf(get).settlement.npcs.at(-1).name}.`]);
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
    expect((await said(get)).map(sentenceText)).toEqual([`Changed the words on ${npc.name}.`, 'Changed the words in Founding.', `Restored the original words on ${npc.name}.`]);
    expect(JSON.stringify(rowOf(get).campaignState.changeLog)).not.toContain('Mine.'); // anchored: the same log's sentences are read on the line above
  });
  it('the same words again within the hour are one line, at the new time', async () => {
    const { get, set } = makeStore(town);
    await write(get, set, 'part:history.founding', WORDS('One.'));
    const [first] = await said(get);
    await new Promise((r) => { setTimeout(r, 15); });
    await write(get, set, 'part:history.founding', WORDS('Two.'));
    const log = await said(get);
    expect(log).toHaveLength(1);
    expect(log[0].id).toBe(first.id);
    expect(log[0].at > first.at).toBe(true);
  });
  it('the settlement\'s name, and the notes, which say that they changed and never what was written', async () => {
    const { get, set } = makeStore(town);
    rememberChange(get, set, 'save-1', { road: 'name', before: 'Cnocby', after: 'Cnocmor' });
    rememberChange(get, set, 'save-1', { road: 'notes', before: { dmNotes: '', aiGuidance: '' }, after: { dmNotes: 'Quietword', aiGuidance: '' } });
    expect((await said(get)).map(sentenceText)).toEqual(['Renamed the settlement from Cnocby to Cnocmor.', 'Changed the DM notes.']);
    rememberChange(get, set, 'save-1', { road: 'notes', before: { dmNotes: 'Quietword', aiGuidance: '' }, after: { dmNotes: 'Quietword', aiGuidance: 'Softword' } });
    expect((await said(get)).map(sentenceText).at(-1)).toBe('Changed the DM notes and the campaign context.');
    expect(JSON.stringify(rowOf(get).campaignState.changeLog)).not.toMatch(/Quietword|Softword/); // anchored: the same log's sentence is read on the line above
  });
  it('"Undo" and "Redo" write a line each, and lay no older log back', async () => {
    const { get, set } = makeStore(town);
    const change = oneStepOfEach(town).find((c) => c.kind === 'remove-person');
    const name = personIn(town, change.id);
    await save(get, set, [change]);
    await said(get);
    await pressLastChange(get, set);
    await said(get);
    await pressLastChange(get, set);
    const log = await said(get);
    expect(log.map(sentenceText)).toEqual([`Removed ${name}.`, `Undone: removed ${name}.`, `Redone: removed ${name}.`]);
    expect(log.map((e) => e.kinds)).toEqual([['people'], ['people'], ['people']]);
    expect(peekOps().filter((o) => o.kind !== OP_KIND_BARRIER)).toEqual([]);
  });
  // RE-AIMED (VERSIONS, 2026-12-24): a version laid back by its own road, handed over as the remembered half
  it('a version restored: the log stands on after it', async () => {
    const { get, set } = makeStore(town);
    await save(get, set, [{ kind: 'add-institution', name: 'Glassblower' }]);
    await said(get);
    const side = (/** @type {any} */ settlement) => ({ settlement, dossierEdits: [], aiData: null, name: settlement.name, tier: settlement.tier, closed: [] });
    const after = side(copy(town));
    const before = side(copy(rowOf(get).settlement));
    set((/** @type {any} */ s) => { s.settlement = copy(town); s.savedSettlements[0].settlement = copy(town); });
    server.row = { ...server.row, settlement: copy(town) };
    rememberChange(get, set, 'save-1', { road: 'version', before, after, version: { at: '2026-12-20T14:00:00Z', name: 'Before the siege', kind: 'hand' } });
    expect((await said(get)).map(sentenceText)[0]).toBe('Added Glassblower.');
    expect(rowOf(get).settlement.institutions.some((/** @type {any} */ x) => x.name === 'Glassblower')).toBe(false);
  });
});

describe('a log that cannot be written', () => {
  it('leaves the change as it is, says nothing, and goes with the next line', async () => {
    const town = TOWNS[1];
    const [first, second] = comers(town);
    const { get, set } = makeStore(town);
    server.refuseLog = 1;
    expect(await save(get, set, [{ kind: 'add-institution', name: first }])).toMatchObject({ ok: true, written: true });
    expect(await said(get)).toEqual([]);
    expect(rowOf(get).settlement.institutions.some((/** @type {any} */ x) => x.name === first)).toBe(true);
    expect(get().campaignSyncError ?? null).toBeNull();
    expect(peekOps().filter((o) => o.kind !== OP_KIND_BARRIER)).toEqual([]);
    await save(get, set, [{ kind: 'add-institution', name: second }]);
    expect((await said(get)).map(sentenceText)).toEqual([`Added ${first}.`, `Added ${second}.`]);
  });
});

describe('the settlement itself and its resources (the owner\'s orders 98 and 99 of 2026-12-24)', () => {
  const [town] = TOWNS;
  const at = placeOf(town);
  const other = (/** @type {readonly string[]} */ list, /** @type {string} */ now) => String(list.find((x) => x !== now));
  const [terrain, route, threat] = [other(PLACE_TERRAINS, at.terrain), other(PLACE_ROUTES, at.route), other(PLACE_THREATS, at.threat)];
  const people = `the population from ${formatCount(at.population)} to 9,000`;
  const land = `the terrain from ${terrainName(at.terrain)} to ${terrainName(terrain)}`;
  const road = `the trade route from ${routeName(at.route)} to ${routeName(route)}`;
  it.each([
    ['its number of people', { population: 9000 }, people], ['its land', { terrain, resources: 'keep' }, land], ['its route', { route }, road],
    ['its threat', { threat }, `the regional threat from ${threatName(at.threat)} to ${threatName(threat)}`],
    ['three of them', { population: 9000, terrain, route, resources: 'keep' }, `${people}, ${land} and ${road}`],
  ])('%s, in one sentence', async (_what, change, words) => {
    const { get, set } = makeStore(town);
    await save(get, set, [{ kind: 'change-place', ...change }]);
    const [entry] = await said(get);
    expect(sentenceText(entry)).toBe(`Changed ${words}.`);
    expect(entry.kinds).toEqual(['settlement']);
  });
  it('a resource and its states', async () => {
    const { get, set } = makeStore(town);
    const key = String(Object.keys(RESOURCE_DATA).find((k) => resourceStateOf(town.config, k) === 'none'));
    const step = (/** @type {string} */ state) => save(get, set, [{ kind: 'change-resource', key, state }]);
    for (const state of ['there', 'depleted', 'abundant', 'there', 'none']) { await step(state); await said(get); }
    const name = resourceDisplayName(key);
    expect((await said(get)).map(sentenceText)).toEqual([`Added ${name} to the resources.`, `Set ${name} to depleted.`, `Set ${name} to abundant.`, `Set ${name} back to neither.`, `Removed ${name} from the resources.`]);
  });
  it('a new name goes with it as one press: one line, one "Undo", one "Redo", the shelf\'s size with them', async () => {
    const { get, set } = makeStore(town);
    set((/** @type {any} */ s) => { s.savedSettlements[0].tier = town.tier; });
    const names = () => [rowOf(get).name, rowOf(get).settlement.name, rowOf(get).settlement.population, rowOf(get).tier];
    expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
    expect(await applyTownEditChange(get, set, { kind: 'change-place', population: 9000 })).toMatchObject({ ok: true });
    expect(await savePlace(get, set, 'save-1', 'Cnocmor')).toEqual({ ok: true });
    expect(names()).toEqual(['Cnocmor', 'Cnocmor', 9000, 'city']);
    const [entry, ...more] = await said(get);
    expect(more).toEqual([]);
    expect(sentenceText(entry)).toBe(`Changed ${people}, renamed the settlement from ${town.name} to Cnocmor.`);
    expect(entry.kinds).toEqual(['settlement', 'texts']);
    await pressLastChange(get, set); await said(get);
    expect(names()).toEqual([town.name, town.name, town.population, town.tier]);
    expect(rowOf(get).settlement.institutions).toEqual(town.institutions);
    await pressLastChange(get, set); await said(get);
    expect(names()).toEqual(['Cnocmor', 'Cnocmor', 9000, 'city']);
  });
  it('a new name alone is the rename that stands', async () => {
    const { get, set } = makeStore(town);
    expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
    expect(await savePlace(get, set, 'save-1', 'Cnocmor')).toEqual({ ok: true });
    expect((await said(get)).map(sentenceText)).toEqual([`Renamed the settlement from ${town.name} to Cnocmor.`]);
  });
});
