/**
 * changeLog/fillEntry.js: EVERYTHING ONE CHANGE CHANGED (CHRONICLE 2): the dossier read as it stood and as it stands (readPages.jsx), the two readings
 * laid side by side (domain/changeLog/compareReadings.js), and the entry filled in with what they say. The settlement's own line over the pages and the
 * maker's notes are no page to be drawn: their words are taken from the state as they are.
 *
 * THE READING AFTER ONE CHANGE IS THE READING BEFORE THE NEXT: the last one is kept in memory and is not drawn again while the state is the same.
 *
 * @typedef {import('../../domain/changeLog/changeLog.js').Entry} Entry
 * @typedef {import('../../domain/changeLog/changeLog.js').Line} Line
 * @typedef {import('../../domain/changeLog/compareReadings.js').Reading} Reading
 * @typedef {import('../../domain/changeLog/compareReadings.js').Thing} Thing
 * @typedef {import('../../store/stoodBefore.js').State} State
 * @typedef {import('./pagesReader.js').ReadsPages} ReadsPages
 * @typedef {{ before: State, after: State, renames: Array<[string, string]>, cards: import('./changeFacts.js').OwnCard[] }} Sides
 */
import { compareReadings, headWords, markOwn } from '../../domain/changeLog/compareReadings.js';
import { tidied } from '../../domain/changeLog/tidyThings.js';
import { formatCount } from '../../domain/formatNumber.js';
import { sizeName } from '../townPages/placeShown.js';
import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';
import { sameJson } from '../../kernel/sameJson.js';
import { hooksNamed } from './pagesReader.js';
import { powerSentenceName } from '../../domain/display/powerSentenceName.js';
import { alsoAsTyped, townPrinted } from '../../domain/display/townPrinted.js';

/** @type {{ state: State, reading: Reading, named: boolean } | null} */
let last = null;
/** @param {unknown} a @param {unknown} b */
const same = (a, b) => sameJson(a ?? null, b ?? null);
/** @param {State} a @param {State} b */
const oneState = (a, b) => same(a.settlement, b.settlement) && same(a.dossierEdits, b.dossierEdits) && same(a.aiData, b.aiData) && a.name === b.name && a.tier === b.tier;

const paragraphs = (/** @type {unknown} */ v) => String(v || '').split(/\n+/).map((p) => p.trim()).filter(Boolean).map((words) => ({ words }));
/** What stands over the pages, and the notes. @param {State} state @returns {import('../../domain/changeLog/compareReadings.js').ReadPage[]} */
function besideThePages({ settlement: s, aiData }) {
  const notes = aiData?.dossierNotes || {};
  const count = Number(s?.population);
  return [
    { id: 'head', blocks: [{ head: '', lines: [{ label: W.name, words: String(s?.name || '') }, { label: 'Size', words: s?.tier ? String(sizeName(s.tier)) : '' }, { label: W.population, words: Number.isFinite(count) ? formatCount(count) : '' }].filter((l) => l.words) }] },
    { id: 'notes', blocks: [{ head: 'GM notes', lines: paragraphs(notes.dmNotes) }, { head: 'Enhancement instructions', lines: paragraphs(notes.aiGuidance) }] },
  ];
}

/** @param {State} state @param {ReadsPages} readDossier @returns {Promise<Reading>} */
async function readState(state, readDossier) {
  const named = hooksNamed();
  if (last && last.named === named && oneState(last.state, state)) return last.reading;
  const drawn = await readDossier(state);
  const [head, notes] = besideThePages(state);
  const reading = { pages: [head, ...drawn.pages, notes] };
  // a page that could not be drawn is asked for again the next time
  last = drawn.pages.some((p) => p.failed) ? null : { state, reading, named };
  return reading;
}
/** For a case, and for another account in the same window: nothing of a settlement is kept. */
export const forgetReading = () => { last = null; };

/** A crisis added has its page to stand on, which "Show" opens. @param {Thing} t */
const isNewCrisis = (t) => t.own === true && t.op === 'add' && t.page === 'crisis';

/** What came with the press, page by page, for the short line. @param {ReadonlyArray<Thing>} things @param {ReadonlyArray<string>} told the names the lines before it say */
function countsOf(things, told) {
  /** @type {Map<string, number>} */
  const by = new Map();
  for (const t of things) {
    if ((t.own && !isNewCrisis(t) && !t.over) || (t.op !== 'change' && !t.own && t.name && told.some((name) => headWords(name).endsWith(headWords(t.name))))) continue;
    const n = t.op === 'change' ? t.lines.filter((l) => !l.own).length : 1;
    if (n) by.set(t.page, (by.get(t.page) || 0) + n);
  }
  return [...by].map(([page, n]) => ({ page, n }));
}

/** The whole cards of what the maker themselves added or took out, as the lines beneath the sentence. @param {ReadonlyArray<Thing>} things @param {Sides['cards']} cards @returns {Line[]} */
function cardLines(things, cards) {
  const mine = things.filter((t) => t.own && t.op !== 'change' && !isNewCrisis(t));
  return mine.flatMap((t) => t.lines.map((l) => ({ ...(cards.length > 1 ? { name: t.name } : {}), ...l, op: /** @type {'add' | 'remove'} */ (t.op) })));
}

/** The rows of the goods the maker themselves added or took out, marked, and as lines beneath the sentence. @param {ReadonlyArray<Thing>} things @param {Entry} entry @returns {{ things: Thing[], own: Line[] }} */
function goodsRows(things, entry) {
  const goods = entry.acts.flatMap((a) => (a.of === 'export' || a.of === 'import' ? [{ side: a.of === 'export' ? 'Exports' : 'Imports', name: headWords(townPrinted(a.name)).toLowerCase(), at: (a.act === 'add') !== (entry.by === 'undo') ? /** @type {const} */ ('now') : /** @type {const} */ ('was') }] : []));
  /** @type {Line[]} */
  const own = [];
  if (!goods.length) return { things: [...things], own };
  const mine = (/** @type {import('../../domain/changeLog/compareReadings.js').ThingLine} */ l) => goods.some((g) => l.label === g.side && !l[g.at === 'now' ? 'was' : 'now'] && String(l[g.at] || '').toLowerCase().replace(/[^\p{L}\d)]+$/u, '').startsWith(g.name));
  const marked = things.map((t) => (t.page !== 'economics' ? t : { ...t, lines: t.lines.map((l) => { if (!mine(l)) return l; own.push({ ...l, op: l.now ? 'add' : 'remove' }); return { ...l, own: /** @type {const} */ (true) }; }) }));
  return { things: marked, own };
}

/** The step's new names, each old one in every form the pages print it: "Military/Guard" is "The Guard" in a sentence. @param {Sides['renames']} renames @returns {Sides['renames']} */
const asPrinted = (renames) => renames.flatMap(([was, now]) => [...new Set([was, townPrinted(was), powerSentenceName(was)])].map((form) => /** @type {[string, string]} */ ([form, townPrinted(now)])));

/** The entry with everything it changed. @param {Entry} entry @param {Sides} sides @param {ReadsPages} reads @returns {Promise<Entry>} */
export async function fillEntry(entry, { before, after, renames, cards }, reads) {
  const letGo = alsoAsTyped([before.settlement, after.settlement]);
  /** @type {Reading} */
  let was;
  /** @type {Reading} */
  let now;
  try { was = await readState(before, reads); now = await readState(after, reads); } finally { letGo(); }
  const { things: found, missed } = compareReadings(was, now, { renames: asPrinted(renames) });
  const { things: marked, own: rows } = goodsRows(markOwn(found, { lines: entry.own, cards }), entry);
  const things = tidied(marked, { was, now });
  const { open: _open, ...held } = entry;
  const changed = countsOf(things, [...(entry.more?.added || []), ...(entry.more?.removed || [])]);
  const more = { ...entry.more, ...(changed.length ? { changed } : {}) };
  return { ...held, own: [...entry.own, ...rows, ...cardLines(things, cards)], ...(Object.keys(more).length ? { more } : {}), ...(missed.length ? { missed } : {}), things };
}
