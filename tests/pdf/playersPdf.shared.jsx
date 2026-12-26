/**
 * playersPdf.shared.jsx: THE PROOF OF THE PLAYERS' PDF, said once for its files, one or two for each size of place
 * (`playersPdf.<size>.test.jsx`; a big one has a file for each of its two, so that they run side by side).
 *
 * WHAT IS GUARANTEED. For every settlement and every hide laid on it: the server's own answer for the private link is opened as its page opens it; the
 * page is drawn and every word of it read; the PDF is made by the site's own entry from the same answer, drawn to a file, and the file is read back.
 *   1. Every sentence of the file stands on the reader's page, or is one of the print's own words (heldAgainstPage.js :: PRINTS_OWN_WORDS), the
 *      date or a page number.
 *   2. No string of the maker's record that the reader's page does not show stands anywhere in the file: on no sheet, in no bookmark, link, name of a
 *      target, description or other string of it.
 *   3. WHAT ONLY THE GM SEES is in no text of it (helpers/onlyTheGm.js): no person's flaw, no share, tie, threat, gauge or lasting effect, by the
 *      words the record and the page have for them. The owner's order of 2026-12-26 rests on this.
 *   4. What the page has and the file has not is of the parts listed in utils/playersPages.js :: OMITTED, each with its reason.
 */
import { freshFaces } from '../helpers/printFaces.js'; // first: before the document names its faces
import React from 'react';
import { expect } from 'vitest';
import { renderToBuffer } from '@react-pdf/renderer';
import { fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import { generatePlayersPDF } from '../../src/utils/generateSettlementPDF.js';
import { OMITTED } from '../../src/utils/playersPages.js';
import { SettlementPDF } from '../../src/pdf/SettlementPDF.jsx';
import { openCardsOf } from '../../src/domain/display/nameOnlyCard.js';
import { rulerNameShown } from '../../src/domain/seat/rulerTitleShown.js';
import { forged } from '../helpers/forgedTown.js';
import { cardsOf, enhancedCopyOf } from '../helpers/enhancedCopy.js';
import { notInThePrint, notOnThePage, pageToHoldAgainst, standsOnPage } from '../helpers/heldAgainstPage.js';
import { stringsBesideTheSheets, textsOfPdf } from '../helpers/pdfWords.js';
import { gmsInFile, lettersOf } from '../helpers/onlyTheGm.js';
import { held } from '../helpers/playersMocks.js';
import { readersPages } from '../helpers/playersPage.jsx';

/** The document drawn to a file. @param {any} props */
export async function drawnToFile(props) {
  freshFaces();
  return renderToBuffer(/** @type {any} */ (React.createElement(SettlementPDF, props)));
}

export const DAY = '26 December 2026';

/** The PDF of an opened answer by the site's own entry, as the worker is handed it: a clone, so whatever a clone loses is lost here too. @param {any} opened */
export async function playersFileOf(opened) {
  held.props = null;
  globalThis.URL.createObjectURL = () => 'blob:players'; globalThis.URL.revokeObjectURL = () => {};
  await generatePlayersPDF(opened, { now: DAY, creationDate: new Date('2026-12-26T12:00:00Z'), fileName: 'players.pdf' });
  return drawnToFile(structuredClone({ ...held.props, art: null }));
}

/** THE HIDES, one of every kind a maker has: the addresses to choose from, the first that changes what is served is laid. */
const HIDES = Object.freeze(/** @type {Record<string, (s: any) => string[]>} */ ({
  'a person': (s) => cardsOf(s, 'npc'),
  'a house': (s) => cardsOf(s, 'institution'),
  'a power': (s) => [...cardsOf(s, 'faction')].reverse(),
  'a tie': (s) => [...cardsOf(s, 'relationship'), ...cardsOf(s, 'relationship').map((a) => `${a.replace('card:', 'field:')}:description`)], // a tie goes whole only where it is one of debt or leverage
  'a quarrel': (s) => cardsOf(s, 'conflict'),
  'a hook': (s) => cardsOf(s, 'npc').map((a) => `${a.replace('card:', 'field:')}:hooks`),
  'a single text': () => ['block:overview.arrival'],
  'the face of the seat': (s) => cardsOf(s, 'government'),
}));

const listed = (/** @type {{ page: string, head: string, words: string }} */ m) => OMITTED.some((o) => o.page === m.page && (!o.under || o.under.test(m.head)) && (!o.words || o.words.test(m.words.trim())));

/** Every string a record holds, at any depth. @param {any} v @param {Set<string>} [out] */
function stringsIn(v, out = new Set()) {
  if (typeof v === 'string') out.add(v); else if (v && typeof v === 'object') for (const x of Object.values(v)) stringsIn(x, out);
  return out;
}

/**
 * The strings of the maker's record that the reader is not shown: neither on the page nor, where it is no sentence (an id, a key), anywhere in the
 * record the page is served. One word in small letters is a key of the engine's ("resource"), no name and no line. @param {any} maker @param {any} opened @param {any} page
 */
function keptFromTheReader(maker, opened, page) {
  const has = stringsIn(opened.settlement);
  const served = ` ${[...has].map(lettersOf).join(' | ')} `;
  return [...stringsIn(maker)].filter((s) => /\p{L}/u.test(s) && s.length >= 6 && !/^[a-z_]+$/.test(s) && !has.has(s) && !standsOnPage(s, page)).map(lettersOf).filter((s) => s.length >= 6 && !served.includes(` ${s} `));
}

/** Which of these words stand in the file, on a sheet or beside the sheets. @param {Buffer} file @param {string[]} words */
export function foundInFile(file, words, texts = textsOfPdf(file)) {
  const sheets = ` ${texts.map((t) => lettersOf(t.text)).join(' | ')} `;
  const beside = ` ${stringsBesideTheSheets(file).map(lettersOf).join(' | ')} `;
  return words.filter((w) => sheets.includes(` ${w} `) || beside.includes(` ${w} `));
}

/** One answer of the server through page and print, and what is wrong with it. @param {any} maker the maker's own record @param {any} answer */
export async function heldAgainstItsPage(maker, answer) {
  const opened = await fetchPartyLinkDossier(null, { answer });
  const { pages, under, head } = await readersPages(opened, held);
  const page = pageToHoldAgainst(pages, head);
  const file = await playersFileOf(opened);
  const texts = textsOfPdf(file); const { gms, found } = gmsInFile(maker, { pages, under }, texts, held.props);
  const kept = keptFromTheReader(maker, opened, page);
  return {
    opened, file, texts, page, kept, gms, found,
    beyond: notOnThePage(texts, page, (w) => w === DAY.toLowerCase() || /^(page )?\d+( of \d+)?$/.test(w) || /^founded \d+ years? ago$/.test(w)).map((b) => `sheet ${b.sheet}: ${b.words}`),
    leaked: foundInFile(file, kept, texts),
    unlisted: notInThePrint(pages, under, texts).filter((m) => !listed(m)).map((m) => `${m.page} | ${m.head} | ${m.words}`),
  };
}

/** The cases of one size. @param {any} t vitest's `describe` and `test` @param {() => any} server the served link (linkServed.js) @param {Array<[string, string, string[]]>} places size, seed, crises */
export function provePlayersPdf({ describe, test }, server, places) {
  describe.each(places)('%s %s', (size, seed, crises) => {
    /** @type {any} */ let maker; /** @type {string} */ let bare;
    const settled = async () => { maker ??= await forged(size, seed, crises); return maker; };
    const clean = (/** @type {any} */ r) => { expect(r.beyond, 'in the PDF and not on the page').toEqual([]); expect(r.leaked, 'kept from the reader and in the file').toEqual([]); expect(r.found, 'what only the GM sees, in the file').toEqual([]); };
    test('nothing hidden by hand: the file says what the page says, and what it leaves out is listed', async () => {
      const answer = await server()(await settled());
      bare = JSON.stringify(answer.dossier);
      const r = await heldAgainstItsPage(maker, answer);
      clean(r);
      expect(r.unlisted, 'on the page, not in the PDF, and in no list').toEqual([]);
      expect(r.texts.length, 'the file was read').toBeGreaterThan(150);
      expect(r.kept.length, 'the maker\'s record holds what the reader is not shown').toBeGreaterThan(20);
      expect(r.gms.flaws.length, 'the people have flaws to find').toBeGreaterThan(0);
      const gathered = Object.entries(r.gms.sentences).filter(([, said]) => said.length > 0).map(([kind]) => kind);
      expect(gathered, 'what only the GM sees was gathered').toEqual(expect.arrayContaining(['a threat, a gap in the defences or a crime', 'the food, the income and what they hang on', 'what a person wants, hides or is held by']));
      expect(gathered.length).toBeGreaterThan(6);
      // and what anybody in the street could tell is there
      const said = ` ${r.texts.map((t) => lettersOf(t.text)).join(' ')} `;
      const { settlement } = r.opened;
      expect(held.props.groups.flatMap((/** @type {any} */ g) => g.chapters).find((/** @type {any} */ c) => c.key === 'history').parts.find((/** @type {any} */ x) => x.kind === 'events').rows.length).toBe(settlement.history.historicalEvents.length);
      for (const name of openCardsOf('npc', settlement.npcs).map((/** @type {any} */ n) => rulerNameShown(settlement, n))) expect(said, name).toContain(` ${lettersOf(name)} `);
    }, 120_000);
    test.each(Object.keys(HIDES))('hidden: %s', async (kind) => {
      const hides = HIDES[kind](await settled());
      if (!hides.length) { expect(['a quarrel', 'a tie', 'the face of the seat']).toContain(kind); return; } // a small place may have none
      let answer = null;
      for (const address of hides) {
        answer = await server()(maker, [address]);
        if (kind === 'a hook' || JSON.stringify(answer.dossier) !== bare) break; // a hook is on no reader's page, hidden or not
        answer = null;
      }
      expect(answer, 'one of the hides changes what is served').not.toBeNull();
      clean(await heldAgainstItsPage(maker, answer));
    }, 120_000);
    test('all of them together, on an enhanced copy', async () => {
      const { copy } = enhancedCopyOf(await settled());
      const r = await heldAgainstItsPage(copy, await server()(copy, Object.values(HIDES).flatMap((of) => of(copy).slice(0, 3))));
      clean(r);
      // the opening account of an enhanced copy judges the place whole: it is on the page and, since the owner's order, not in the players' file
      expect(r.texts.map((t) => t.text).join(' ')).not.toContain('The opening account of the enhanced copy.'); // anchored: the same texts are found to hold the enhanced words on the line below
      expect(r.texts.some((t) => /Line \d+ of the enhanced copy\./.test(t.text)), 'the enhanced words are printed').toBe(true);
    }, 120_000);
  });
}
