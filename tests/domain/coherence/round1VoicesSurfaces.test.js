/**
 * round1VoicesSurfaces.test.js: ONE SETTLEMENT, ONE SET OF RUMOURS, AND ONE TIE, on the maker's page, the page of a rumour, the narrated copy, the print, the
 * export, a share's stamp and the reader's face; and where the dead are burned, no ready line of any list and no quarrel speaks of a grave.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { composePublicProse } from '../../../src/components/new/publicProseCompose.js';
import { generalDeskLines } from '../../../src/components/new/generalDeskRead.js';
import { buildJournalPages } from '../../../src/foundry/journalPages.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { collectPlotHooksShown } from '../../../src/domain/dossier/storedHookShown.js';
import { madeFrom, storedRecordOf } from '../../../src/domain/display/storedRecord.js';
import { buildWorldExport } from '../../../src/lib/worldExport.js';
import { toScreenView } from '../../../src/domain/display/dmScreen.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { riteLineShown } from '../../../src/domain/display/riteOfTheDead.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { handfulOf } from '../../../src/domain/editKit/ready/handful.js';
import { withPeopleShown } from '../../../src/domain/people/linesThatFit.js';
import { rumorLiftable, townRumorWordsOf } from '../../../src/domain/rumors/rumorWords.js';
import { rumourTruthOf } from '../../../src/domain/rumors/rumourEdits.js';
import { withRumoursKept } from '../../../src/domain/rumors/rumoursKept.js';
import { townRumorsOf } from '../../../src/domain/rumors/townRumors.js';
import { writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { poolMemberTexts } from '../../helpers/drawnProse.js';
import { bornAs, birthsOfEverySize } from '../../helpers/round1Births.js';

/** @type {any[]} */ let births = [];
/** @type {any} */ let burning;
beforeAll(async () => {
  births = await birthsOfEverySize(9);
  burning = bornAs('town', 'rite-town-1', { culture: 'south_asian' });
}, 60000);
const ids = (/** @type {any} */ s) => townRumorsOf(s).map((r) => r.id);
/** A narrated copy: the same people, their secrets and hooks told in other words. @param {any} s */
const narrated = (s) => ({ ...structuredClone(s), npcs: s.npcs.map((/** @type {any} */ n) => ({ ...structuredClone(n), ...(n.secret ? { secret: { ...n.secret, what: 'They take bribes, water the ale, owe money, meet a lover in secret and hide stolen goods at night.' } } : {}) })) });
const lift = (/** @type {string[]} */ those) => writeShareVeil({}, those.map((id) => ({ address: `card:rumor:${id}`, hidden: false })));

describe('the rumours are drawn from the record as it is stored', () => {
  test('on every copy a page prints', () => {
    for (const s of births) {
      const plain = ids(s);
      expect(ids(withPeopleShown(withHistoryShown(s))), s._seed).toEqual(plain);
      expect(ids(printRecordOf(s, { audience: 'owner' })), s._seed).toEqual(plain);
      expect(ids(madeFrom(withPeopleShown(narrated(s), { narrated: true }), s)), s._seed).toEqual(plain);
      expect(ids(withRumoursKept(withPeopleShown(s), plain.slice(0, 1))), s._seed).toEqual(plain);
    }
    // the copy would have drawn otherwise by itself: the case has teeth
    expect(births.filter((s) => ids(narrated(s)).join() !== ids(s).join()).length).toBeGreaterThan(5);
    expect(storedRecordOf(births[0])).toBe(births[0]);
  });
  test('the stamp of a share says one thing, narrated or not, and a rumour it lifted before stays lifted', () => {
    let stamped = 0;
    for (const s of births.slice(18, 30)) {
      const lifted = ids(s).filter((id) => rumorLiftable(/** @type {any} */ (s), id));
      const overrides = lift(lifted);
      const [plain, told] = [composePublicProse(s, { memberOverrides: overrides }), composePublicProse(narrated(s), { memberOverrides: overrides, stored: s })].map((p) => JSON.stringify(/** @type {any} */ (p)?.blocks?.['town:rumors'] ?? /** @type {any} */ (p)?.['town:rumors'] ?? null));
      if (plain !== 'null') stamped += 1;
      expect(told, s._seed).toBe(plain);
    }
    expect(stamped).toBeGreaterThan(5);
  });
  test('a tale that today\'s reading passes over stays where its maker wrote on it, took it off or shows it to readers', () => {
    // each was dealt before the other pages were asked: half right ones and false ones
    const before = /** @type {Array<[string, string]>} */ ([['v-hamlet-1', 'rumor.3.8a46606f'], ['v-hamlet-5', 'rumor.2.ff113793'], ['v-hamlet-8', 'rumor.1.79da49ac'], ['v-hamlet-9', 'rumor.1.3db39c66'], ['v-hamlet-9', 'rumor.3.373665dd']]);
    expectNoSeedFailures(collectSeedFailures(before, ([seed, id]) => {
      const s = births.find((b) => b._seed === seed);
      expect(ids(s), `${seed} ${id}: passed over`).not.toContain(id);
      const kept = withRumoursKept(s, [id]);
      expect(townRumorWordsOf(kept).map((w) => w.id), 'lifted').toContain(id);
      const edit = (/** @type {any} */ rumours) => /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s }, { kind: 'edit-rumours', rumours }));
      const wrote = edit({ edits: { [id]: { words: 'The maker\'s own.' } }, added: [] });
      expect(wrote.ok, wrote.code).toBe(true);
      expect(townRumorWordsOf(wrote.town.settlement).find((w) => w.id === id)?.telling, 'written on').toBe('The maker\'s own.');
      const gone = edit({ edits: {}, added: [], removed: [id] });
      expect(gone.ok, gone.code).toBe(true);
      expect(townRumorWordsOf(gone.town.settlement).map((w) => w.id), 'taken off').not.toContain(id);
      expect(gone.town.settlement.dmNotes.rumours, 'and nothing but the maker\'s choices is stored').toEqual({ edits: {}, added: [], removed: [id] });
    }), 'a passed-over tale stays with its maker');
  });
  test('"True" is said of a tale told of somebody the maker chose only where the record holds the thing itself', () => {
    const facts = births.flatMap((s) => s.npcs.flatMap((/** @type {any} */ n) => ['short-weight', 'night-goods', 'favour-bought'].map((matter) => rumourTruthOf(s, matter, { target: n.id }))));
    expect(facts.length).toBeGreaterThan(1000);
    expect(facts.filter((f) => f?.kind === 'true')).toEqual([]);
  });
  test('and so does every one dealt round it, with the first beside it and once the first is let go', () => {
    let round = 0;
    expectNoSeedFailures(collectSeedFailures(/** @type {Array<[string, string]>} */ ([['v-hamlet-1', 'rumor.3.8a46606f'], ['v-hamlet-5', 'rumor.2.ff113793'], ['v-hamlet-8', 'rumor.1.79da49ac'], ['v-hamlet-9', 'rumor.1.3db39c66'], ['v-hamlet-9', 'rumor.3.373665dd']]), ([seed, id]) => {
      const s = births.find((b) => b._seed === seed);
      const held = (/** @type {string[]} */ removed) => ids({ ...s, dmNotes: { rumours: { edits: {}, added: [], removed } } });
      for (const other of held([id]).filter((/** @type {string} */ x) => x !== id)) {
        expect(held([id, other]), `${seed} ${id} ${other}`).toEqual(expect.arrayContaining([id, other]));
        expect(held([other]), `${seed} ${other} alone`).toContain(other);
        if (!ids(s).includes(other)) round += 1;
      }
    }), 'the ones dealt round a kept tale stay with it');
    expect(round, 'one met only beside the kept').toBeGreaterThan(0);
  });
  test('and a rumour its maker removes stays removed on the page of the next one, the first being shown to readers still', () => {
    let asked = 0;
    for (const s of births.slice(0, 12)) for (const { id } of townRumorsOf(s)) {
      const done = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s }, { kind: 'edit-rumours', rumours: { edits: {}, added: [], removed: [id] } }));
      expect(done.ok, `${s._seed} ${id}`).toBe(true);
      expect(/** @type {any} */ (withRumoursKept(done.town.settlement, [id])).dmNotes.rumours.removed, `${s._seed} ${id}`).toEqual([id]);
      asked += 1;
    }
    expect(asked).toBeGreaterThan(20);
  });
});

describe('the reader\'s face says the same tie', () => {
  test('a tie that the maker\'s page says anew is said so there too', () => {
    let cured = 0;
    for (const born of births) {
      // a settlement saved before: its ties hold other lines of their kinds, some of which the two cannot bear
      const s = { ...born, relationships: born.relationships.map((/** @type {any} */ t) => ({ ...t, proseVariant: (Number(t.proseVariant) || 0) + 3 })) };
      const mine = new Map(/** @type {any} */ (withPeopleShown(s)).relationships.map((/** @type {any} */ t) => [t.id, t]));
      const file = buildWorldExport({ settlements: [{ id: 'save-1', settlement: s }] }, { variant: 'player' }).settlements[0].dossier;
      for (const t of [toScreenView(s, 'player'), file].flatMap((face) => /** @type {any} */ (withPeopleShown(face)).relationships || [])) {
        const own = mine.get(t.id);
        if (own && own.description !== s.relationships.find((/** @type {any} */ x) => x.id === t.id).description) cured += 1;
        if (own && t.description !== undefined) expect(t.description, `${s._seed} ${t.id}`).toBe(own.description);
      }
    }
    expect(cured).toBeGreaterThan(100);
  });
});

describe('where the dead are burned', () => {
  const GRAVE = /\b(?:bur(?:y|ied|ies|ying|ials?)|graves?|gravedigger|graveyard|gravestones?|coffins?|cemetery)\b/i;
  test('no ready line of any list is offered that speaks of a grave', async () => {
    const lists = await Promise.all(['pressure', 'publicOrder', 'recentConflicts', 'quarrels', 'eventHooks', 'eventEffects', 'eventTellings', 'outlookHooks', 'defenseHooks', 'ties', 'tensions', 'founding', 'income', 'crimePatterns', 'powerOthers', 'powerTies', 'quarrelHooks', 'character', 'guard', 'origin']
      .map(async (name) => [name, await import(`../../../src/data/readyLines/${name}.js`)]));
    const words = (/** @type {any} */ v, /** @type {string[]} */ out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') Object.values(v).forEach((x) => words(x, out)); return out; };
    let spoke = 0;
    for (const [name, list] of lists) {
      const rows = [...new Set(words(/** @type {any} */ (list)))].filter((l) => GRAVE.test(l) && !/[{}]/.test(l));
      spoke += rows.length;
      // each alone, so that the turn's five hide none
      for (const line of rows) {
        const { texts } = handfulOf({ settlement: burning, address: 'part:overview.pressure', said: null }, [{ lay: [{ field: ['pressureSentence'], words: line }], words: line }], 0);
        for (const t of texts) expect(t.words, `${name}: ${line}`).not.toMatch(/\b(?:burials?|graves?|gravedigger|graveyard|gravestones?|coffins?|cemetery|bury (?:its|their|her|one|anyone|someone)|buried (?:tonight|the same|under|without|in each))\b/i);
      }
    }
    expect(spoke).toBeGreaterThan(25);
  });
  test('a quarrel over a burial ground is said for the pyre on the page of hooks, in the print and in the export', () => {
    const [a, b] = burning.powerStructure.factions.map((/** @type {any} */ f) => f.faction);
    const quarrel = { parties: [a, b], issue: 'A burial ground that is nearly full', stakes: 'The dead and their fees', intensity: 'moderate',
      desc: `${a} and ${b} are in moderate conflict over a burial ground that is nearly full.`, plotHooks: ['A grave opened for a new burial was already occupied. Somebody sold the plot twice.'] };
    const s = { ...burning, conflicts: [quarrel], powerStructure: { ...burning.powerStructure, conflicts: [quarrel] } };
    const hooks = collectPlotHooksShown(s).filter((h) => h.category === 'faction');
    expect(hooks.length).toBeGreaterThan(0);
    expect(hooks.flatMap((h) => [h.text, h.role]).filter((l) => GRAVE.test(String(l)))).toEqual([]);
    const p = printRecordOf(s, { audience: 'owner' });
    const out = JSON.stringify(buildJournalPages(buildViewModel({ settlement: p, phase: 'canon' }), { variant: 'canon_dossier', faithUnlocked: true, settlement: p }));
    expect(out).toContain('Who may use the burning ground');
    expect(out).not.toMatch(/nearly full|A grave opened/);
    // the record keeps its key
    expect(s.conflicts[0].issue).toBe('A burial ground that is nearly full');
  });
  test('the desk\'s finished sentences pass the door', () => {
    const told = poolMemberTexts({ leaf: 'general', blockId: 'DS-POP-1', poolKey: 'HERALD KIND: hungry_gap', slots: { settlement: 'Brindle' } }).filter((l) => GRAVE.test(l));
    expect(told.length).toBeGreaterThan(0);
    for (const line of told) expect(riteLineShown(line, burning), line).not.toMatch(GRAVE);
    for (const s of [burning, ...births.filter((x) => x.config.culture === 'south_asian')]) expect(JSON.stringify(generalDeskLines(s))).not.toMatch(/burials|more .{0,20}buried/i);
  });
  test('what a maker typed is no line of a list', () => {
    for (const typed of ['A burial at noon.', 'My aunt is buried here, under the stone.', 'They keep a burial register of their own.', 'The burial ground floods.', 'We met a gravedigger.']) expect(riteLineShown(typed, burning)).toBe(typed);
  });
});
