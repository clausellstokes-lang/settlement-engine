import { orderByName, orderByGroup } from '../../design/organic/lookOrder.js';
import { printedGroupingOf } from '../../data/categoryVocabulary.js';
import { kindOfGood } from '../../domain/display/goodKinds.js';

/**
 * townPages/addingGroups.js: HOW AN ADDING PAGE'S NAMES STAND (LISTS 1; the owner's words of 03:38 UTC on 2026-12-22, "Don't separate
 * what is coherent and not, that is what the red is for ... Keep it alphabetized."). Every group is ONE run, A to Z by the name as
 * printed, what fits and what does not together; the groups A to Z by the word printed over them. A group that is empty is not
 * printed. It sorts what is drawn, never the lists the page is handed.
 *
 * @typedef {{ key: string, name: string, fits: boolean }} Entry what every kind of entry has: its key on the page, the name it prints
 * @typedef {{ id: string, word: string, entries: Entry[] }} EntryGroup `id` the group's own stored word, for its address on the page
 */

/** One run, A to Z by the name printed. @template {{ name: string }} T @param {ReadonlyArray<T>} entries @returns {T[]} */
export const oneRun = (entries) => orderByName(entries, (e) => e.name);

/**
 * The institutions, in the catalogue's groups.
 * @param {ReadonlyArray<{ category: string, entries: Entry[] }>} groups @returns {EntryGroup[]}
 */
export function institutionGroups(groups) {
  return orderByName(groups.filter((g) => g.entries.length).map((g) => ({ id: g.category, word: printedGroupingOf(g.category), entries: oneRun(g.entries) })), (g) => g.word);
}

/** The trade goods of one side, in the six kinds. @param {ReadonlyArray<Entry & { label: string }>} entries @returns {EntryGroup[]} */
export function goodGroups(entries) {
  return orderByGroup(entries, { nameOf: (e) => e.name, groupOf: (e) => kindOfGood(e.label) }).map((g) => ({ id: g.label || 'other', word: g.label, entries: g.members }));
}

/** An entry's sentences, each once and none empty, in the order handed. @param {ReadonlyArray<string | null | undefined>} lines @returns {string[]} */
export const saidOnce = (lines) => [...new Set(lines.filter((line) => !!line))].map(String);
