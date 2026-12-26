/**
 * round1VoicesChosen.test.js: WHAT A MAKER CHOSE OR TYPED STANDS, on the page, in the print and in the Foundry export. Lines the page of one person offers
 * are all lines that every page prints as they are; a chosen secret, want, manner and hook, and a typed one that speaks of a grave where
 * the dead are burned, are said by nothing anew; and the verdict of a rumour is printed as its maker left it, through the next Save too.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { buildJournalPages } from '../../../src/foundry/journalPages.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { collectPlotHooksShown } from '../../../src/domain/dossier/storedHookShown.js';
import { getEditedPaths, isEdited, revertUserEdit } from '../../../src/domain/userEdits.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { withPeopleShown } from '../../../src/domain/people/linesThatFit.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { personAttributeOptions } from '../../../src/domain/townEdit/personAttribute.js';
import { burnsItsDead } from '../../../src/domain/display/riteOfTheDead.js';
import { townRumorsOf } from '../../../src/domain/rumors/townRumors.js';
import { townRumorWordsOf } from '../../../src/domain/rumors/rumorWords.js';
import { marksComeWithTheirLines } from '../../helpers/townEditProof.js';
import { bornAs, loadGenerationLawPayloads } from '../../helpers/round1Births.js';

/** @type {any[]} */ let births = [];
/** @type {any} */ let burning;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  births = ['hamlet', 'village', 'town', 'city'].flatMap((size) => [1, 2, 3].map((i) => bornAs(size, `chosen-${size}-${i}`)));
  burning = [1, 2, 3, 4, 5, 6].map((i) => bornAs('town', `rite-town-${i}`, { culture: 'south_asian' })).find(burnsItsDead);
}, 60000);

const strings = (/** @type {any} */ v, /** @type {string[]} */ out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out)); return out; };
const step = (/** @type {any} */ s, /** @type {any} */ change) => { const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s }, change)); expect(r.ok, JSON.stringify(change) + r.code).toBe(true); return r.town.settlement; };
const cardOf = (/** @type {any} */ s, /** @type {string} */ id) => s.npcs.find((/** @type {any} */ n) => n.id === id);
/** A card on the page, in the print, and every word of the Foundry export. */
const surfaces = (/** @type {any} */ s) => {
  const p = printRecordOf(s, { audience: 'owner' });
  return { page: withPeopleShown(s), print: p, export: strings(buildJournalPages(buildViewModel({ settlement: p, phase: 'canon' }), { variant: 'canon_dossier', faithUnlocked: true, settlement: p })).join('\n') };
};
const plain = (/** @type {string} */ t) => t.replace(/[*_\\]/g, '').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').replace(/[.]$/, '');

describe('the page of one person offers what every page prints', () => {
  test('a ready hook and a ready secret stand on the card once taken, whoever is asked', () => {
    let read = 0;
    /** @type {string[]} */ const moved = [];
    for (const s of births.slice(0, 9)) for (const n of s.npcs.slice(0, 5)) {
      for (const [attribute, lay] of /** @type {Array<[string, (c: any, o: string, rows: any[]) => any]>} */ ([['hook', (c, o) => ({ ...c, plotHooks: [o] })], ['secret', (c, o, rows) => ({ ...c, secret: { ...rows.find((r) => r.what === o) } })]])) {
        const listed = /** @type {any} */ (personAttributeOptions(s, n.id, attribute));
        // a step through a long list, so that every card is asked of the whole of it
        for (const o of listed.options.filter((/** @type {string} */ _, /** @type {number} */ i) => i % 7 === n.id.length % 7)) {
          read += 1;
          const card = lay(n, o, listed.rows || []);
          const shown = cardOf(withPeopleShown({ ...s, npcs: s.npcs.map((/** @type {any} */ x) => (x.id === n.id ? card : x)) }), n.id);
          if (attribute === 'hook' ? shown.plotHooks[0] !== o : shown.secret.what !== o) moved.push(`${n.title}: ${o}`);
        }
      }
    }
    expect(read).toBeGreaterThan(200);
    expect(moved).toEqual([]);
  });
});

describe('a line its maker set', () => {
  test('is marked in the card\'s own ledger, at its own path, and a revert brings the first one back', () => {
    const s = births[7]; const n = s.npcs.find((/** @type {any} */ x) => x.secret?.what && x.plotHooks?.length && x.goal?.short);
    let t = step(s, { kind: 'set-person-attribute', id: n.id, attribute: 'secret', typed: 'Owes the ferryman a life' });
    t = step(t, { kind: 'set-person-attribute', id: n.id, attribute: 'hook', value: /** @type {any} */ (personAttributeOptions(t, n.id, 'hook')).options[0] });
    t = step(t, { kind: 'set-person-attribute', id: n.id, attribute: 'goal', part: 'short', typed: 'Sell the boat by midsummer' });
    expect(getEditedPaths(cardOf(t, n.id)).sort()).toEqual(['goal.short', 'plotHooks.0', 'secret.what']);
    expect(getEditedPaths(cardOf(s, n.id))).toEqual([]);
    const card = structuredClone(cardOf(t, n.id));
    for (const path of getEditedPaths(card)) revertUserEdit(card, path);
    expect([card.secret.what, card.plotHooks[0], card.goal.short, card._userEdits]).toEqual([n.secret.what, n.plotHooks[0], n.goal.short, undefined]);
  });
  test('a chosen secret and its stakes go back together', () => {
    const s = births[8]; const n = s.npcs.find((/** @type {any} */ x) => x.secret?.stakes && /** @type {any} */ (personAttributeOptions(s, x.id, 'secret')).options.length);
    const t = step(s, { kind: 'set-person-attribute', id: n.id, attribute: 'secret', ask: 0 });
    const card = structuredClone(cardOf(t, n.id));
    expect(isEdited(card, 'secret.what') && isEdited(card, 'secret.stakes')).toBe(true);
    revertUserEdit(card, 'secret.what');
    expect(card.secret).toEqual(n.secret);
  });
  test('typed where the dead are burned, a grave stays a grave, on the page, in the print and in the export', () => {
    expect(burning, 'a town that burns its dead').toBeTruthy();
    const n = burning.npcs.find((/** @type {any} */ x) => x.secret?.what && x.plotHooks?.length);
    const words = { secret: 'Moved a burial two graves over and told the wrong family', hook: 'Somebody is buried here who should not be, near the burial ground', goal: 'Speak at every burial this winter', presentation: 'Talks of nothing but burials and the price of a coffin' };
    let s = burning;
    for (const [attribute, typed] of Object.entries(words)) s = step(s, { kind: 'set-person-attribute', id: n.id, attribute, ...(attribute === 'goal' ? { part: 'short' } : {}), typed });
    const at = surfaces(s);
    for (const [name, record] of [['page', at.page], ['print', at.print]]) {
      const c = cardOf(record, n.id);
      expect([c.secret.what, c.plotHooks[0], c.goal.short, c.presentation.behaviour], String(name)).toEqual([words.secret, words.hook, words.goal, words.presentation]);
    }
    expect(collectPlotHooksShown(at.page).map((h) => plain(String(h.text)))).toContain(words.hook);
    for (const said of [words.secret, words.hook, words.goal]) expect(plain(at.export), said).toContain(said);
  });
  test('a chosen line that the page would say otherwise on this card stands too', () => {
    // a hook of a shop on somebody who keeps none, and a want said anew since: laid as the page of one person lays them
    const s = structuredClone(births[9]); const n = s.npcs.find((/** @type {any} */ x) => x.institution?.kind !== 'house' && x.goal?.short) ?? s.npcs[0];
    const was = 'Collect the tribute a distant dragon demands before it comes for it itself.';
    const mine = { ...n, plotHooks: ['Two of their oldest customers have stopped coming, and neither will say why.'], goal: { ...n.goal, short: was } };
    const marked = { ...mine, _userEdits: { 'plotHooks.0': {}, 'goal.short': {} } };
    const shown = (/** @type {any} */ card) => cardOf(printRecordOf({ ...s, npcs: s.npcs.map((/** @type {any} */ x) => (x.id === n.id ? card : x)) }, { audience: 'owner' }), n.id);
    expect(shown(marked).goal.short).toBe(was);
    expect(shown(marked).plotHooks).toEqual(mine.plotHooks);
    expect(shown(mine).goal.short).toBe('Pay the tribute they promised a distant dragon, before it sends for them.'); // as the people's lane says it: a danger to the one who owes it
  });
});

describe('the verdict of a rumour', () => {
  test('is printed as its maker left it, a ready one of before too, and the next Save of another writes nothing over it', () => {
    const s = births[10]; const [one, two] = townRumorsOf(s);
    const truth = 'Half right. Anna Bell holds the secret, not Otto Reed.';
    const t = step(s, { kind: 'edit-rumours', rumours: { edits: { [one.id]: { truth } }, added: [] } });
    expect(townRumorWordsOf(t).find((w) => w.id === one.id)?.so).toBe(truth);
    const u = step(t, { kind: 'edit-rumours', rumours: { edits: { ...t.dmNotes.rumours.edits, [two.id]: { words: 'Another tale.' } }, added: [] } });
    expect(u.dmNotes.rumours.edits[one.id].truth).toBe(truth);
    expect(surfaces(u).export).toContain('Anna Bell holds the secret, not Otto Reed');
  });
});

describe('the proof of a change', () => {
  test('lets a mark pass only with its own line: one on another line of a card that did change is a difference', () => {
    const was = { id: 'n', goal: { short: 'a', long: 'b' }, secret: { what: 'c', stakes: 'd' } };
    const now = (/** @type {any} */ marks) => ({ ...was, goal: { ...was.goal, short: 'x' }, _userEdits: marks });
    expect(marksComeWithTheirLines(was, now({ 'goal.short': {} }))).toBe(true);
    for (const wrong of ['goal.long', 'secret.what', 'secret.stakes', 'plotHooks.0']) {
      expect(marksComeWithTheirLines(was, now({ [wrong]: {} })), wrong).toBe(false);
      expect(marksComeWithTheirLines(was, now({ 'goal.short': {}, [wrong]: {} })), wrong).toBe(false);
    }
    expect(marksComeWithTheirLines(was, { ...was, secret: { what: 'y', stakes: 'd' }, _userEdits: { 'secret.what': {}, 'secret.stakes': {} } })).toBe(true);
    expect(marksComeWithTheirLines(was, now(undefined)), 'no mark moved').toBe(false);
  });
});
