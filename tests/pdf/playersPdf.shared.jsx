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
 *   3. What the page has and the file has not is of the parts listed in OMITTED, each with its reason.
 */
import { freshFaces } from '../helpers/printFaces.js'; // first: before the document names its faces
import React from 'react';
import { expect } from 'vitest';
import { renderToBuffer } from '@react-pdf/renderer';
import { fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import { generatePlayersPDF } from '../../src/utils/generateSettlementPDF.js';
import { SettlementPDF } from '../../src/pdf/SettlementPDF.jsx';
import { forged } from '../helpers/forgedTown.js';
import { cardsOf, enhancedCopyOf } from '../helpers/enhancedCopy.js';
import { notInThePrint, notOnThePage, pageToHoldAgainst, standsOnPage } from '../helpers/heldAgainstPage.js';
import { stringsBesideTheSheets, textsOfPdf } from '../helpers/pdfWords.js';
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

/** What the page has and the print leaves out, by the page, the head it stands under and, where only some of it is meant, its words. @type {ReadonlyArray<{ page: string, under?: RegExp, words?: RegExp, why: string }>} */
export const OMITTED = Object.freeze([
  { page: 'overview', under: /^Systems health$/, words: /magical capability|counts/, why: 'a note beside the word on magic; the word is printed' },
  { page: 'overview', words: /^[^.]+ and [^.]+$/, why: 'the crises in one line; in print each stands by its name' },
  { page: 'substrate', words: /^What is holding, what is strained$/, why: 'a line under the head that says nothing of the settlement' },
  { page: 'institutions', words: /^(Everyday needs|\((scarce|short|curtailed|stopped)\))$/, why: 'the catch-all head, printed "Other", and the mark on a service, printed on Services' },
  { page: 'services', words: /^(Price: .*|[()]|\d+ (scarce|short|curtailed|stopped|failing|abandoned|trade dependent),?|.*(cannot do half of what it is known for|can offer less the longer its supplies stay short|has stopped every service it keeps).*)$/, why: 'one line says once how a price is read; the counts of the marks and the sentence on a house in trouble stand on the page alone' },
  { page: 'economics', under: /^Supply chains/, why: 'the counts and filters of the list, the needs as heads in a small place, and the trades that are no chain of goods' },
  { page: 'economics', under: /^Food security$/, why: 'the account of food is printed in its figures and its one sentence; the stores and the table of the settlement are not' },
  { page: 'economics', under: /^Income sources/, words: /^Income sources/, why: 'the head, printed "Income sources"' },
  { page: 'economics', under: /^Trade profile$/, words: /\($|^\)$/, why: 'a good whose note stands in brackets, cut in two by the page alone' },
  { page: 'resources', words: /\(failed\)$|→|,/, why: 'a chain drawn with arrows, and the mark on a ground that failed; the ground is printed' },
  { page: 'power', under: /^(The seat|The seat and its contenders|Contenders for the seat)$/, why: 'the houses behind each power and who could contend: the printed dossier has no such part' },
  { page: 'power', under: /^Active conflicts$/, why: 'the quarrels are printed on Overview; the head and what is told of them here are not' },
  { page: 'power', under: /^The powers$/, words: /^(The powers|Contender|Could contend|Go to|No one person|(\d+ )?members?$|·)/, why: 'the head with its counts, and the ways to another part of the page' },
  { page: 'power', under: /^Who is rising in each power$/, why: 'the printed dossier has no such part' },
  { page: 'defense', words: /^(Unfortified|.*of what it needs)\.$/, why: 'the walls stand or do not in their list; the note on money for one threat has no line in print' },
  { page: 'defense', under: /^$/, why: 'what a crisis does if nothing is done: a note in the head of the page' },
  { page: 'npcs', words: /^NPCs \(\d+\)$/, why: 'the head with its count' },
  { page: 'relationships', words: /^(All|Allies|Patronage|Rivals|Enemies|Family|Other ties) \(\d+\)$|^the .* · the |^[^.]* · [^.]*$/, why: 'the filters of the list, and the two trades of a pair on one line; in print each stands behind its name' },
  { page: 'daily_life', words: /^(Culture:|[\p{Lu}][\p{L} -]{2,24})$/u, why: 'the culture is told in the line on Overview' },
  { page: 'viability', words: /^Crisis effects/, why: 'the head with its count' },
  { page: 'rumors', words: /^No rumours at present\.$/, why: 'a page with nothing on it is not printed' },
  { page: 'history', words: /^(Founded|Now)$/, why: 'the ends of the line of years' },
]);
const listed = (/** @type {{ page: string, head: string, words: string }} */ m) => OMITTED.some((o) => o.page === m.page && (!o.under || o.under.test(m.head)) && (!o.words || o.words.test(m.words.trim())));

const lettersOnly = (/** @type {string} */ s) => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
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
  const served = ` ${[...has].map(lettersOnly).join(' | ')} `;
  return [...stringsIn(maker)].filter((s) => /\p{L}/u.test(s) && s.length >= 6 && !/^[a-z_]+$/.test(s) && !has.has(s) && !standsOnPage(s, page)).map(lettersOnly).filter((s) => s.length >= 6 && !served.includes(` ${s} `));
}

/** Which of these words stand in the file, on a sheet or beside the sheets. @param {Buffer} file @param {string[]} words */
export function foundInFile(file, words, texts = textsOfPdf(file)) {
  const sheets = ` ${texts.map((t) => lettersOnly(t.text)).join(' | ')} `;
  const beside = ` ${stringsBesideTheSheets(file).map(lettersOnly).join(' | ')} `;
  return words.filter((w) => sheets.includes(` ${w} `) || beside.includes(` ${w} `));
}

/** One answer of the server through page and print, and what is wrong with it. @param {any} maker the maker's own record @param {any} answer */
export async function heldAgainstItsPage(maker, answer) {
  const opened = await fetchPartyLinkDossier(null, { answer });
  const { pages, under, head } = await readersPages(opened, held);
  const page = pageToHoldAgainst(pages, head);
  const file = await playersFileOf(opened);
  const texts = textsOfPdf(file);
  const kept = keptFromTheReader(maker, opened, page);
  return {
    opened, file, texts, page, kept,
    beyond: notOnThePage(texts, page, (w) => w === DAY.toLowerCase() || /^(page )?\d+( of \d+)?$/.test(w)).map((b) => `sheet ${b.sheet}: ${b.words}`),
    leaked: foundInFile(file, kept, texts),
    unlisted: notInThePrint(pages, under, texts).filter((m) => !listed(m)).map((m) => `${m.page} | ${m.head} | ${m.words}`),
  };
}

/** The cases of one size. @param {any} t vitest's `describe` and `test` @param {() => any} server the served link (linkServed.js) @param {Array<[string, string, string[]]>} places size, seed, crises */
export function provePlayersPdf({ describe, test }, server, places) {
  describe.each(places)('%s %s', (size, seed, crises) => {
    /** @type {any} */ let maker; /** @type {string} */ let bare;
    const settled = async () => { maker ??= await forged(size, seed, crises); return maker; };
    const clean = (/** @type {any} */ r) => { expect(r.beyond, 'in the PDF and not on the page').toEqual([]); expect(r.leaked, 'kept from the reader and in the file').toEqual([]); };
    test('nothing hidden by hand: the file says what the page says, and what it leaves out is listed', async () => {
      const answer = await server()(await settled());
      bare = JSON.stringify(answer.dossier);
      const r = await heldAgainstItsPage(maker, answer);
      clean(r);
      expect(r.unlisted, 'on the page, not in the PDF, and in no list').toEqual([]);
      expect(r.texts.length, 'the file was read').toBeGreaterThan(250);
      expect(r.kept.length, 'the maker\'s record holds what the reader is not shown').toBeGreaterThan(20);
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
      expect(r.texts.map((t) => t.text).join(' '), 'the opening account is printed').toContain('The opening account of the enhanced copy.');
      expect(r.texts.some((t) => /Line \d+ of the enhanced copy\./.test(t.text)), 'the enhanced words are printed').toBe(true);
    }, 120_000);
  });
}
