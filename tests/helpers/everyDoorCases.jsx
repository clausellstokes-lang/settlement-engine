/**
 * tests/helpers/everyDoorCases.jsx: THE DOORS THEMSELVES, over a settlement of one size (CHRONICLE 2, the order's proof): one change of every kind the
 * change pages take, and every other road that changes what the dossier prints. Each begins from the settlement as it was forged and is held by
 * everyDoor.jsx :: pressed. Each size has a test file of its own, which mocks the save service at its edge, so that they run side by side.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { copy, pressSave, pressed, rowFor, rowOf, storeOf } from './everyDoor.jsx';
import { oneStepOfEach } from '../domain/townEdit/oneStepOfEach.js';
import { resetOutbox, activateOutboxOwner, setOutboxClock, setOutboxScheduler } from '../../src/store/outbox.js';
import { asOneChange, partEntriesOf, rememberChange } from '../../src/store/lastChange.js';
import { layNarration } from '../../src/store/narrationLine.js';
import { pressLastChange } from '../../src/components/lastChange/pressLastChange.js';
import { savePlace } from '../../src/components/townPages/placeSave.js';
import { saveDossierPart } from '../../src/lib/dossierEdits.js';
import { forgetWaiting, logSettled } from '../../src/components/changeLog/changeLogWriter.js';
import { forgetReading } from '../../src/components/changeLog/fillEntry.js';
import { sentenceText } from '../../src/components/changeLog/changeLogWords.js';
import { forgetHeld } from '../../src/lib/changesWaiting.js';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { wholeOf } from '../../src/domain/versions/layVersion.js';
import { townPrinted } from '../../src/domain/display/townPrinted.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { placeOf, PLACE_ROUTES, PLACE_TERRAINS, PLACE_THREATS } from '../../src/domain/townEdit/placeFit.js';

/** Institutions of which every size lacks one and takes it. */
const COMERS = ['Glassblower', 'Chandler', 'Ropemaker', 'Vintner', 'Beekeeper', 'Wildfowler', 'Jeweller', 'Printing house'];
const other = (/** @type {readonly string[]} */ list, /** @type {string} */ now) => String(list.find((x) => x !== now));

/** @param {string} what @param {any} town @param {any} server the test file's own mocked row @param {{ without?: string[] }} [has] the kinds this settlement has no door for */
export function everyDoorOver(what, town, server, { without = [] } = {}) {
  beforeEach(() => {
    localStorage.clear();
    setOutboxClock(() => 1_000_000); setOutboxScheduler(null); resetOutbox(); activateOutboxOwner('test-owner');
    forgetWaiting(); forgetHeld(); forgetReading();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  /** The maker's words saved on one part, as the kit saves and remembers them. */
  const write = async (/** @type {any} */ get, /** @type {any} */ set, /** @type {string} */ part, /** @type {any[]} */ entries) => {
    const before = partEntriesOf(rowOf(get).dossier_edits, part);
    const list = await saveDossierPart('save-1', part, entries);
    get().updateSavedSettlement('save-1', { dossier_edits: list });
    return rememberChange(get, set, 'save-1', { road: 'part', address: part, before, after: partEntriesOf(list, part) });
  };
  const words = (/** @type {string} */ field, /** @type {string} */ html) => ({ field: [field], html, font: 'lora', size: 'body', ink: 'ink' });

  const comer = String(COMERS.find((name) => !town.institutions.some((/** @type {any} */ i) => i.name === name) && applyTownChange(rowFor(town), { kind: 'add-institution', name }).ok));
  const steps = oneStepOfEach(town).filter((c) => !without.includes(c.kind)).map((c) => (c.kind === 'add-institution' ? { ...c, name: comer } : c));
  describe(`${what}: every kind of the change pages`, () => {
    it.each(steps.map((change) => [change.kind, change]))('%s', async (kind, change) => {
      const { get, set } = storeOf(town, server);
      await pressed(get, String(kind), () => pressSave(get, set, [change]));
    }, 90_000);

    const at = placeOf(town);
    it.each([['terrain', { terrain: other(PLACE_TERRAINS, at.terrain), resources: 'keep' }], ['the land with its own resources', { terrain: other(PLACE_TERRAINS, at.terrain), resources: 'land' }], ['route', { route: other(PLACE_ROUTES, at.route) }],
      ['threat', { threat: other(PLACE_THREATS, at.threat) }], ['size', { population: town.population > 900 ? 60 : 24_000 }]])('the settlement itself: its %s', async (kind, change) => {
      const { get, set } = storeOf(town, server);
      await pressed(get, String(kind), () => pressSave(get, set, [{ kind: 'change-place', ...change }]));
    }, 90_000);

    it('several changes in one press, a person and the words on their card among them', async () => {
      const { get, set } = storeOf(town, server);
      const npc = town.npcs[0];
      const { entry } = await pressed(get, 'several', () => asOneChange(async () => {
        await pressSave(get, set, [{ kind: 'set-person-attribute', id: npc.id, attribute: 'temperament', ask: 1 }, { kind: 'add-institution', name: comer }]);
        await write(get, set, String(cardPartAddress('npc', npc)), [words('history', 'Once a ferryman.')]);
      }));
      expect(JSON.stringify(entry)).toContain('Once a ferryman.');
    }, 90_000);
  });

  describe(`${what}: every other road`, () => {
    it('words of the maker\'s own on a card and in a section, other words, none, and the original ones back', async () => {
      const { get, set } = storeOf(town, server);
      const card = String(cardPartAddress('npc', town.npcs[0]));
      for (const [part, entries] of /** @type {Array<[string, any[]]>} */ ([[card, [words('history', 'Once a ferryman.')]], [card, [words('history', 'Once a miller, and a soldier before that.')]], [card, []],
        ['part:history.founding', [words('reason', 'It began at the ford.')]], ['part:history.founding', [words('reason', '')]], ['part:history.founding', []]])) {
        await pressed(get, `${part}: ${entries[0]?.html}`, () => write(get, set, part, entries));
      }
    }, 90_000);

    it('its name', async () => {
      const { get, set } = storeOf(town, server);
      const { entry } = await pressed(get, 'name', () => savePlace(get, set, 'save-1', 'Quillhaven'));
      expect(sentenceText(entry)).toBe(`Renamed the settlement from ${townPrinted(town.name)} to Quillhaven.`);
    }, 90_000);

    it('its notes', async () => {
      const { get, set } = storeOf(town, server);
      const { entry } = await pressed(get, 'notes', () => {
        const row = rowOf(get);
        get().updateSavedSettlement('save-1', { aiData: { ...row.aiData, dossierNotes: { dmNotes: 'The mill is haunted.', aiGuidance: '' } } });
        return rememberChange(get, set, 'save-1', { road: 'notes', before: { dmNotes: '', aiGuidance: '' }, after: { dmNotes: 'The mill is haunted.', aiGuidance: '' } });
      });
      expect(entry.own).toEqual([expect.objectContaining({ now: 'The mill is haunted.' })]);
    }, 90_000);

    it('a crisis, then "Undo", then "Redo", then an earlier state restored', async () => {
      const { get, set } = storeOf(town, server);
      const then = wholeOf(copy(rowOf(get)));
      const crisis = oneStepOfEach(town).find((c) => c.kind === 'add-crisis');
      await pressed(get, 'crisis', () => pressSave(get, set, [crisis]));
      await pressed(get, 'Undo', () => pressLastChange(get, set));
      await pressed(get, 'Redo', () => pressLastChange(get, set));
      // RE-AIMED (VERSIONS, 2026-12-24): a version laid back, handed over as the remembered half
      const { entry } = await pressed(get, 'restore', () => {
        const before = wholeOf(copy(rowOf(get)));
        set((/** @type {any} */ d) => { d.settlement = copy(then.settlement); d.savedSettlements[0].settlement = copy(then.settlement); });
        server.row = { ...server.row, settlement: copy(then.settlement) };
        return rememberChange(get, set, 'save-1', { road: 'version', before, after: then, version: { at: '2026-12-20T14:00:00Z', name: 'Before', kind: 'hand' } });
      });
      expect(sentenceText(entry)).toBe('Restored the snapshot \u201cBefore\u201d.');
    }, 120_000);

    it('its narration', async () => {
      const { get } = storeOf(town, server);
      const told = { ...copy(town), arrivalScene: 'Fog lies on the road, and a bell is rung for nobody.', dmCompass: { hooks: ['A bell that rings for nobody.'], redFlags: ['The ford at night.'], twist: 'The bellman is long dead.' } };
      await pressed(get, 'narration', () => layNarration(get, 'save-1', { ...rowOf(get).aiData, aiSettlement: told, narrativeMode: 'narrated' }));
      await pressed(get, 'narration removed', () => layNarration(get, 'save-1', { ...rowOf(get).aiData, aiSettlement: null, narrativeMode: 'raw' }));
    }, 90_000);
  });
  return logSettled;
}
