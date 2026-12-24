/**
 * changeLog/changeLogView.js: HOW THE CHRONICLE IS LAID OUT (CHRONICLE 1 and 2): entries by day, newest first, a day being the reader's own day as the
 * dates they pick are; the lines beneath a sentence; and what "Show" opens, page by page. Pure.
 *
 * @typedef {import('../../domain/changeLog/changeLog.js').Head} Head
 * @typedef {import('../../domain/changeLog/changeLog.js').Entry} Entry
 * @typedef {import('../../domain/changeLog/changeLog.js').Kind} Kind
 * @typedef {import('../../domain/changeLog/changeLog.js').Line} Line
 * @typedef {import('../../domain/changeLog/changeLog.js').Thing} Thing
 * @typedef {{ from: string, to: string, kind: Kind | 'all' }} Choice `from`, `to`: days as a date field holds them, '' for none
 */
import { CREATED_ID } from '../../domain/changeLog/changeLog.js';
import { isSentence, VALUE_MOST } from '../../domain/changeLog/compareReadings.js';
import { tidied } from '../../domain/changeLog/tidyThings.js';
import { nowReads } from '../../copy/townPages.js';
import { CHRONICLE_WORDS as W } from './changeLogWords.js';
import { PAGE_ORDER } from './dossierPages.js';

const two = (/** @type {number} */ n) => String(n).padStart(2, '0');
/** A moment's day, as a date field holds it. @param {string | number | Date} at @returns {string} '' for no day */
export function dayOf(at) {
  const d = new Date(at);
  return Number.isNaN(d.getTime()) ? '' : `${String(d.getFullYear()).padStart(4, '0')}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
/** A moment's time, 24 hours. @param {string} at @returns {string} */
export const timeOf = (at) => { const d = new Date(at); return `${two(d.getHours())}:${two(d.getMinutes())}`; };
/** Where a day begins, in the reader's own hours, and where the day after it does. @param {string} day @param {0 | 1} [later] @returns {string | null} */
export function startOf(day, later = 0) {
  const [y, m, d] = day.split('-').map(Number);
  const at = new Date(y, m - 1, d + later);
  at.setFullYear(at.getFullYear() - (y < 100 ? 1900 : 0));
  return y && m && d && !Number.isNaN(at.getTime()) ? at.toISOString() : null;
}

/** The day the settlement was made, in the row's own words. @param {any} save @returns {string | null} */
export const createdAt = (save) => [save?.createdAt, save?.savedAt].map((v) => (v ? new Date(v) : null)).find((d) => d && !Number.isNaN(d.getTime()))?.toISOString() ?? null;

/** Newest first; of one moment, by their ids as the table sorts them. @param {{ at: string, id: string }} a @param {{ at: string, id: string }} b */
export const newestFirst = (a, b) => (Date.parse(b.at) - Date.parse(a.at)) || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0);
/** Does an entry stand under the choice? @param {Pick<Head, 'at' | 'kinds'>} entry @param {Choice} choice */
export const chosen = (entry, { from, to, kind }) => { const day = dayOf(entry.at); return (!from || day >= from) && (!to || day <= to) && (kind === 'all' || entry.kinds.includes(kind)); };

/**
 * One list of what the table gave and what stands in this browser: each entry once, the one that says more.
 * @param {ReadonlyArray<ReadonlyArray<Head>>} lists @param {Choice} choice @param {{ at: string, id: string } | null} next where the list has not been read further @returns {Head[]}
 */
export function oneList(lists, choice, next) {
  /** @type {Map<string, Head>} */
  const by = new Map();
  for (const entry of lists.flat()) { const held = by.get(entry.id); if (!held || (held.open && !entry.open)) by.set(entry.id, entry); }
  return [...by.values()].filter((e) => chosen(e, choice) && (!next || newestFirst(e, next) <= 0)).sort(newestFirst);
}

/**
 * The entries by day, and at the end of a settlement older than its Chronicle the day it was made.
 * @param {ReadonlyArray<Head>} entries newest first @param {string | null} made shown only where the list holds no creation of its own
 * @returns {Array<{ day: string, entries: Head[], first?: string }>} `first`: the row's own creation, after that day's entries
 */
export function daysOf(entries, made) {
  /** @type {Array<{ day: string, entries: Head[], first?: string }>} */
  const days = [];
  for (const entry of entries) {
    const day = dayOf(entry.at);
    const last = days[days.length - 1];
    if (last?.day === day) last.entries.push(entry); else days.push({ day, entries: [entry] });
  }
  if (made && !entries.some((e) => e.id === CREATED_ID)) days.push({ day: dayOf(made), entries: [], first: made });
  return days;
}

/** A label that says what is missing: of what came under it, or went, the word stands first. */
const SAYS_MISSING = / missing here$/;
/**
 * One line as it is printed: a label and words, or two paragraphs. What was and what is stand in one line where both are values, and neither is long.
 * @typedef {{ label?: string, words: string } | { label?: string, was: string, now: string }} Told
 * @param {Pick<Line, 'label' | 'was' | 'now' | 'said' | 'op'>} line @param {boolean} [whole] it stands on a card that came or went, whose heading says so @returns {Told}
 */
export function toldLine({ label, was = '', now = '', said, op }, whole = false) {
  const named = label ? { label } : {};
  // the same words under another label
  if (was && now && said) return { label: nowReads(was, now), words: said };
  if (was && now) return was.length > VALUE_MOST || now.length > VALUE_MOST || isSentence(was) || isSentence(now) || [was, now].some((w) => w.includes(': ')) || (!label && `${was}${now}`.includes(',')) ? { ...named, was, now } : { ...named, words: nowReads(was, now) };
  if (op || whole) return { ...named, words: now || was };
  const verb = now ? W.added : W.removed;
  if (label && SAYS_MISSING.test(label)) return { label: verb, words: `${label}: ${now || was}` };
  return { label: label ? `${label}, ${verb.toLowerCase()}` : verb, words: now || was };
}

/** The lines under one label that follow each other, each a line of its own: the label stands once, over them. @template {Pick<Line, 'label' | 'was' | 'now' | 'op'>} L
 * @param {ReadonlyArray<L>} lines @returns {Array<{ line: L, over?: true, under?: true }>} `over`: the first of several; `under`: it stands beneath the label */
export function underOneLabel(lines) {
  const one = (/** @type {L | undefined} */ a, /** @type {L | undefined} */ b) => !!a?.label && a.label === b?.label && [a, b].every((l) => !(l?.was && l?.now)) && !a.now === !b?.now;
  return lines.map((line, i) => { const [after, more] = [one(lines[i - 1], line), one(line, lines[i + 1])]; return { line, ...(more && !after ? { over: true } : {}), ...(after || more ? { under: true } : {}) }; });
}

/**
 * What "Show" opens: everything that does not stand beneath the sentence already, by page, in the dossier's order.
 * @param {ReadonlyArray<Thing>} things @returns {Array<{ page: string, things: Thing[] }>}
 */
export function pagesOf(things) {
  /** @type {Map<string, Thing[]>} */
  const by = new Map();
  for (const t of tidied(things)) {
    // the crisis a maker added has only its name in the sentence; a card of theirs that brought its heading, or took it along, is named under it
    if (t.own && !t.over && !(t.page === 'crisis' && t.op === 'add')) continue;
    const lines = t.own && t.page !== 'crisis' ? [] : t.lines.filter((l) => !l.own);
    if (t.op === 'change' && !lines.length && t.lines.length) continue;
    by.set(t.page, [...(by.get(t.page) || []), { ...t, lines }]);
  }
  const place = (/** @type {string} */ page) => { const at = PAGE_ORDER.indexOf(page); return at < 0 ? PAGE_ORDER.length : at; };
  return [...by].map(([page, list]) => ({ page, things: list })).sort((a, b) => place(a.page) - place(b.page));
}
