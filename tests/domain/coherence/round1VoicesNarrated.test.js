/**
 * round1VoicesNarrated.test.js: WHAT WAS CHANGED SINCE. A narrated copy is as old as its narration and a power can outlast the crisis that raised it: the
 * rumours of the copy are told with the maker's choices of today, and nobody speaks of a trouble that is over as if it stood. Births as the forge's
 * button sends them, as they are and after a change made through the one door; the lines are read by this file's own words.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { composePublicProse } from '../../../src/components/new/publicProseCompose.js';
import { recordForExport } from '../../../src/components/settlements/recordForExport.js';
import { POWER_LINES } from '../../../src/data/powerSays/index.js';
import { crisisResolve } from '../../../src/domain/crisisLifecycle.js';
import { writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { powerSaysOf } from '../../../src/domain/display/powerSays.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { madeFrom } from '../../../src/domain/display/storedRecord.js';
import { enumerateDossierObjects } from '../../../src/domain/dossier/dossierSearch.js';
import { withPeopleShown } from '../../../src/domain/people/linesThatFit.js';
import { townRumorWordsOf } from '../../../src/domain/rumors/rumorWords.js';
import { townRumorsOf } from '../../../src/domain/rumors/townRumors.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { buildJournalPages } from '../../../src/foundry/journalPages.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { bornUnder, birthsOfEverySize } from '../../helpers/round1Births.js';
import { changedInTurns } from '../../helpers/round1Changes.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

/** @type {any[]} */ let towns = [];
beforeAll(async () => {
  const births = await birthsOfEverySize(10);
  towns = [...births, ...changedInTurns(births).map((x) => x.s)];
}, 120000);
const lift = (/** @type {string[]} */ those) => writeShareVeil({}, those.map((id) => ({ address: `card:rumor:${id}`, hidden: false })));
const stampOf = (/** @type {any} */ record, /** @type {unknown} */ memberOverrides, /** @type {any} */ stored = null) => /** @type {any} */ (composePublicProse(record, { memberOverrides, stored }))?.blocks?.['town:rumors'] ?? null;
const step = (/** @type {any} */ settlement, /** @type {any} */ change) => { const done = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement }, change)); expect(done.ok, done.code).toBe(true); return done.town.settlement; };
const ADDED = 'rumour.own.zq1';
/** One reworded, one deleted and one added. @param {any} s */
const since = (s) => {
  const [one, two] = townRumorsOf(s);
  const words = `The well at ${s.name} runs sweet again.`;
  return { one: one.id, two: two.id, words, after: step(s, { kind: 'edit-rumours', rumours: { edits: { [one.id]: { words } }, added: [{ id: ADDED, words: 'A wolf was seen at the ford.' }], removed: [two.id] } }) };
};
const pageOf = (/** @type {any} */ copy, /** @type {any} */ stored) => madeFrom(withPeopleShown(withHistoryShown(copy), { narrated: true }), stored);

describe('the rumours of a narrated copy', () => {
  test('are told with what the maker changed since the narration: on the tab, in the search and in the print', () => {
    expect(towns.length).toBeGreaterThan(110);
    expectNoSeedFailures(collectSeedFailures(towns.filter((s) => townRumorsOf(s).length > 1), (s) => {
      const copy = structuredClone(s);
      // the page is asked before the change too, in the same visit
      expect(townRumorWordsOf(pageOf(copy, s)).map((w) => w.id)).toEqual(townRumorWordsOf(s).map((w) => w.id));
      const { one, two, words, after } = since(s);
      for (const page of [pageOf(copy, after), printRecordOf(pageOf(copy, after), { audience: 'owner' })]) {
        const told = townRumorWordsOf(page);
        expect(told.map((w) => w.id)).toEqual(townRumorWordsOf(after).map((w) => w.id));
        expect(told.find((w) => w.id === one)?.telling).toBe(words);
        expect(told.some((w) => w.id === two)).toBe(false);
        expect(told.find((w) => w.id === ADDED)?.telling).toBe('A wolf was seen at the ford.');
      }
    }), 'a narrated page tells the rumours of today');
    const s = towns.find((x) => townRumorsOf(x).length > 1); const { words, after } = since(s);
    expect(JSON.stringify(enumerateDossierObjects(pageOf(structuredClone(s), after), {}, {}))).toContain(words);
  });
  test('and in the stamp of a narrated share, which says what the stamp of the settlement says', () => {
    let stamped = 0;
    expectNoSeedFailures(collectSeedFailures(towns.filter((s, i) => i % 2 === 0 && townRumorsOf(s).length > 1), (s) => {
      const { one, two, words, after } = since(s);
      const overrides = lift([one, two, ADDED]);
      const [plain, told] = [stampOf(after, overrides), stampOf(structuredClone(s), overrides, after)].map((x) => JSON.stringify(x));
      expect(told).toBe(plain);
      expect(told).toContain('A wolf was seen at the ford.');
      if (told.includes(words)) stamped += 1;
    }), 'a narrated stamp says the rumours of today');
    expect(stamped).toBeGreaterThan(5);
  }, 60000);
  test('a person given another name since, and hidden from the share, is named to no reader by it', () => {
    const s = towns.find((x) => x.tier === 'town' && x.npcs.length > 5); const n = s.npcs[4];
    const named = step(s, { kind: 'set-person-attribute', id: n.id, attribute: 'name', value: 'Zuleika Quarrington' });
    const after = step(named, { kind: 'edit-rumours', rumours: { edits: {}, added: [{ id: ADDED, words: 'Zuleika Quarrington was seen at the ford.' }] } });
    const [open, hidden] = [false, true].map((hide) => writeShareVeil({}, [{ address: `card:rumor:${ADDED}`, hidden: false }, { address: `card:npc:${n.id}`, hidden: hide }]));
    expect(JSON.stringify(stampOf(structuredClone(s), open, after))).toContain('Zuleika');
    expect(stampOf(structuredClone(s), hidden, after)).toBeNull();
    expect(stampOf(after, hidden)).toBeNull();
  });
});

describe('a rumour a share shows', () => {
  test('is in the maker\'s own files as it was, where today\'s reading passes over it', async () => {
    const kept = /** @type {Array<[string, string]>} */ ([['v-hamlet-1', 'rumor.3.8a46606f'], ['v-hamlet-5', 'rumor.2.ff113793'], ['v-hamlet-9', 'rumor.1.3db39c66']]);
    for (const [name, id] of kept) {
      const s = towns.find((x) => x._seed === name);
      expect(townRumorsOf(s).map((r) => r.id), name).not.toContain(id);
      const record = printRecordOf(await recordForExport(s, lift([id])), { audience: 'owner' });
      const word = townRumorWordsOf(record).find((w) => w.id === id);
      expect(word, name).toBeDefined();
      const pages = JSON.stringify(buildJournalPages(buildViewModel({ settlement: record, phase: 'canon' }), { variant: 'canon_dossier', faithUnlocked: true, settlement: record }));
      expect(pages.replace(/&#0?39;|\u2019/g, "'"), name).toContain(String(word?.telling));
    }
    expect(await recordForExport(towns[0], null)).toBe(towns[0]);
    expect(await recordForExport(towns[0], lift([]))).toBe(towns[0]);
  });
});

describe('a power whose crisis is over', () => {
  /** Of one that came with a trouble, or of a trouble that stands. */
  const CAME = /turned up when the trouble|when this is over|before the trouble|since the trouble|because of the trouble/i;
  const raisedIn = (/** @type {any} */ s) => [...powerSaysOf(s, POWER_LINES).values()].flat().filter((r) => r.from.some((x) => x.cell === 'raised'));
  test('is spoken of as any other, however the crisis ended, and while it stands as one the crisis raised', () => {
    const kinds = ['insurgency', 'slave_revolt', 'famine', 'indebted', 'mass_migration', 'religious_conversion'];
    const held = kinds.flatMap((kind) => ['hamlet', 'village', 'town', 'city'].flatMap((size) => [1, 2, 3, 4].map((i) => ({ kind, s: bornUnder(size, `over-${kind}-${size}-${i}`, kind) }))));
    const both = [...held, ...held.flatMap(({ kind, s }, i) => { const [x] = i % 2 ? changedInTurns([s], ['another ruler', 'made larger', 'a person gone']) : []; return x ? [{ kind, s: x.s }] : []; })];
    /** @type {Set<string>} */ const met = new Set();
    expectNoSeedFailures(collectSeedFailures(both, ({ kind, s }) => {
      if (raisedIn(s).length) met.add(kind);
      const after = /** @type {any} */ (crisisResolve({ settlement: s, event: /** @type {any} */ ({ id: 'e1', type: 'RESOLVE_STRESSOR', targetId: kind, payload: { stressorType: kind } }) })).settlement;
      expect(after.powerStructure.factions.length, 'the power stays').toBe(s.powerStructure.factions.length);
      const says = powerSaysOf(after, POWER_LINES);
      expect(raisedIn(after).map((r) => r.text)).toEqual([]);
      expect([...says.values()].flat().filter((r) => r.about === 'power' && CAME.test(r.text)).map((r) => r.text)).toEqual([]);
      for (const rows of says.values()) expect(rows.length).toBe(says.size + 1);
    }), 'nobody speaks of a trouble that is over');
    expect(both.length).toBeGreaterThan(100);
    expect([...met].sort(), 'each kind raises a power here').toEqual([...kinds].sort());
  }, 60000);
});
