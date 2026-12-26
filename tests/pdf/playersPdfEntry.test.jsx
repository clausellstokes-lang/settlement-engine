/** @vitest-environment jsdom */
/**
 * THE ENTRY OF THE PLAYERS' PDF AND ITS PROOF'S OWN PROOF.
 *   1. `generatePlayersPDF` takes the opened answer of the private link and nothing else: every other record is refused, a maker's own put into the
 *      same wrapping among them, before a picture is asked for or a page is drawn.
 *   2. The maker's entry never prints for the players, and no panel offers it.
 *   3. The document looks at what a reader was served alone, whatever it is handed beside it.
 *   4. The proof of playersPdf.shared.jsx can fail: the maker's own PDF of the same settlement is full of what it is there to find.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
vi.unmock('../../src/domain/display/townPrinted.js');
vi.mock('../../src/store/index.js', async () => (await import('../helpers/playersMocks.js')).store());
vi.mock('../../src/lib/supabase.js', async () => (await import('../helpers/playersMocks.js')).server());
vi.mock('../../src/lib/analytics.js', async () => (await import('../helpers/playersMocks.js')).counting());
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('@react-pdf/renderer', async (original) => (await import('../helpers/playersMocks.js')).renderer(original));
import { DAY, drawnToFile, foundInFile, playersFileOf } from './playersPdf.shared.jsx';
import { fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import { playersPagesOf } from '../../src/utils/playersPages.js';
import { generatePlayersPDF, generateSettlementPDF } from '../../src/utils/generateSettlementPDF.js';
import { PDF_VARIANTS, PLAYERS_VARIANT, dmRitesChapterVisible, faithChapterVisible, variantSpecOf } from '../../src/pdf/variants.js';
import { forged } from '../helpers/forgedTown.js';
import { answerOf, openedOf, readersPages } from '../helpers/playersPage.jsx';
import { notOnThePage, pageToHoldAgainst } from '../helpers/heldAgainstPage.js';
import { stringsBesideTheSheets, textsOfPdf } from '../helpers/pdfWords.js';
import { held } from '../helpers/playersMocks.js';

window.matchMedia ??= /** @type {any} */ ((/** @type {string} */ media) => ({ media, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
const asked = vi.fn(async () => { throw new Error('no picture here'); });
beforeEach(() => { held.props = null; asked.mockClear(); vi.stubGlobal('fetch', asked); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const refusal = (/** @type {any} */ opened) => generatePlayersPDF(opened, { now: DAY }).then(() => 'printed', (/** @type {Error} */ e) => e.name);

describe('what the entry takes', () => {
  test('a reader\'s copy, and no other record', async () => {
    const maker = await forged('hamlet', 'pl-4');
    const opened = await openedOf(maker);
    const wrapped = (/** @type {any} */ settlement) => ({ ...opened, settlement });
    const served = opened.settlement;
    /** @type {Record<string, any>} */
    const others = {
      nothing: null, 'an empty answer': {}, 'the maker\'s own record': maker, 'the served record without its answer': served,
      'the maker\'s own record in the same wrapping': wrapped(maker), 'the unopened answer': answerOf(maker), 'a page shared with its secrets shown': { ...opened, shareDm: true },
      'a page of the Gallery': { ...opened, unlisted: undefined }, 'no settlement in it': wrapped(null),
      'a part no reader is served': wrapped({ ...served, dossier_edits: [] }), 'the narrated copy laid beside it': wrapped({ ...served, aiSettlement: maker }), 'the seed': wrapped({ ...served, config: { ...served.config, _seed: 'x' } }),
      'a person\'s secret': wrapped({ ...served, npcs: [{ ...served.npcs[0], secret: { what: 'x' } }] }), 'a person\'s goal': wrapped({ ...served, npcs: [{ ...served.npcs[0], goal: { short: 'x' } }] }),
      'a hook': wrapped({ ...served, history: { ...served.history, historicalEvents: [{ name: 'x', plotHooks: ['y'] }] } }),
      'a hidden power': wrapped({ ...served, powerStructure: { ...served.powerStructure, factions: [{ faction: 'x', hidden: true }] } }),
    };
    /** @type {Record<string, string>} */ const said = {};
    for (const [name, record] of Object.entries(others)) said[name] = await refusal(record);
    expect(said).toEqual(Object.fromEntries(Object.keys(others).map((k) => [k, 'NotAReadersCopyError'])));
    expect(held.props, 'nothing was drawn').toBeNull();
    expect(asked, 'no picture was asked for').not.toHaveBeenCalled();
    expect(await refusal(opened)).toBe('printed');
    expect(held.props.variant).toBe('players');
  }, 60_000);

  test('it hands on the reader\'s record, the look, the date and the page\'s own lines, and nothing of the store', async () => {
    const opened = await openedOf(await forged('hamlet', 'pl-4'));
    held.store = new Proxy({ displayPrefs: { printSize: 'LETTER', printPaper: 'plain' } }, { get(target, key) { if (key !== 'displayPrefs') throw new Error(`the store was asked for ${String(key)}`); return target.displayPrefs; } });
    /** @type {string[]} */ const names = [];
    const press = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function kept() { names.push(this.download); });
    await generatePlayersPDF(opened, { now: DAY, creationDate: new Date('2026-12-26T12:00:00Z'), fileName: 'Saarbrook, for the players, 2026-12-26.pdf' });
    press.mockRestore();
    expect(names).toEqual(['Saarbrook, for the players, 2026-12-26.pdf']);
    expect(Object.keys(held.props).sort()).toEqual(['art', 'creationDate', 'governance', 'magic', 'now', 'paper', 'people', 'powers', 'scope', 'settlement', 'sheetSize', 'stateProse', 'threats', 'ties', 'townRumors', 'traditions', 'variant', 'veiled']);
    expect(structuredClone(held.props).settlement.name).toBe(opened.settlement.name);
  }, 60_000);
});

test('an answer copied on its way here, which loses what is told beside its record, prints nothing more for it', async () => {
  const opened = await openedOf(await forged('town', 'pl-1'));
  const whole = playersPagesOf(opened);
  const copied = playersPagesOf(structuredClone(opened));
  expect(whole.veiled).toContain('block:defense.criminalStructure');
  expect(copied.veiled).toEqual(['block:defense.criminalStructure']);
  const said = async (/** @type {any} */ of) => { const file = await playersFileOf(of); return [textsOfPdf(file).map((t) => t.text), stringsBesideTheSheets(file)]; };
  expect(await said(structuredClone(opened))).toEqual(await said(opened));
}, 60_000);

describe('the two entries stay apart', () => {
  test('the maker\'s entry refuses the players\' variant, and the panel\'s map does not hold it', async () => {
    await expect(generateSettlementPDF(await forged('thorp', 'pl-20'), { variant: 'players' })).rejects.toThrow(/generatePlayersPDF/);
    expect(held.props).toBeNull();
    expect(Object.values(PDF_VARIANTS).map((v) => v.audience)).toEqual(Object.keys(PDF_VARIANTS).map(() => 'owner'));
    expect(Object.keys(PDF_VARIANTS)).not.toContain('players');
    expect(variantSpecOf('players')).toBe(PLAYERS_VARIANT);
    expect(PLAYERS_VARIANT.audience).toBe('players');
    expect(Object.keys(PLAYERS_VARIANT.chapters).sort()).toEqual(Object.keys(PDF_VARIANTS.canon_dossier.chapters).sort());
    expect([dmRitesChapterVisible({ variant: 'players', lit: false, dmRites: 3 }), faithChapterVisible({ variant: 'players', phase: 'canon', hasLiveWorld: true, faithUnlocked: true })]).toEqual([false, false]);
  }, 60_000);
});

describe('the document', () => {
  test('looks at nothing but what a reader was served: handed the maker\'s own beside it, the file is the same, letter for letter', async () => {
    const maker = await forged('village', 'pl-10', ['famine']);
    const file = await playersFileOf(await openedOf(maker));
    const { props } = held;
    const more = {
      aiSettlement: maker, aiDailyLife: { dawn: 'A dawn.' }, narrativeMode: true, isFounder: true, isAnonymous: true, phase: 'canon', eventLog: [{ id: 'e', type: 'NOTE', label: 'x', appliedAt: '2026-01-01T00:00:00Z' }], faithUnlocked: true,
      campaign: { worldState: { stressors: [] } }, systemState: {}, voiceQuotes: { 'power:x': { text: 'x', signature: 'y' } }, powerSays: {}, cardLines: {}, customTraditions: [{ name: 'A rite of the maker\'s' }], primaryStress: 'famine',
    };
    const again = await drawnToFile({ ...props, art: null, ...more });
    const said = (/** @type {Buffer} */ f) => [textsOfPdf(f).map((t) => t.text), stringsBesideTheSheets(f)];
    expect(said(again)).toEqual(said(file));
    const cover = textsOfPdf(file).filter((t) => t.sheet === 1).map((t) => t.text);
    expect(cover.some((t) => /^for the players$/i.test(t))).toBe(true);
    expect(cover.some((t) => /settlement dossier|founder|enhanced/i.test(t))).toBe(false);
    expect(cover).toContain(DAY);
    expect(stringsBesideTheSheets(file)).toContain('Settlement dossier for the players');
  }, 60_000);
});

describe('the proof can fail', () => {
  test('the maker\'s own PDF of the same settlement does not hold against the reader\'s page: its secrets, hooks and quotes are found', async () => {
    const maker = await forged('town', 'pl-1');
    const { pages, head } = await readersPages(await fetchPartyLinkDossier(null, { answer: answerOf(maker) }), held);
    held.store = {};
    await generateSettlementPDF(maker, { variant: 'draft_brief', now: DAY });
    const file = await drawnToFile(structuredClone({ ...held.props, art: null }));
    const beyond = notOnThePage(textsOfPdf(file), pageToHoldAgainst(pages, head), () => false).map((b) => b.words);
    expect(beyond.length).toBeGreaterThan(200);
    const secrets = maker.npcs.map((/** @type {any} */ n) => n.secret?.what).filter(Boolean).map((/** @type {string} */ s) => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim());
    expect(secrets.length).toBeGreaterThan(3);
    expect(foundInFile(file, secrets).length, 'a secret on a sheet is found').toBeGreaterThan(3);
    expect(foundInFile(file, ['dossier npc']).length, 'a name beside the sheets is found').toBe(1);
    expect(stringsBesideTheSheets(file).some((s) => s.startsWith('dossier-npc-')), 'the strings beside the sheets are read').toBe(true);
  }, 90_000);
});
