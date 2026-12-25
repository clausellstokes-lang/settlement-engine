import { followLines, namesMoved, wordsFollowInRecord } from '../../domain/editKit/wordsFollowNames.js';
import { withOwnWords } from '../../domain/editKit/ownWords.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { namedPage } from '../../copy/townPages.js';

/**
 * townPages/partTold.js: WHERE THE NEW NAME OF A PAST EVENT IS SAID (WHAT CHANGES, 2026-12-25). An event's own words may give it another name, and every sentence
 * of the record that names it takes that one with the Save (editKit/namesFollow.js). The same reader tells the pages before it. It writes nothing.
 * @param {any} record the settlement as it is kept @param {string} address the event's @param {{ field: Array<string | number>, html: string }} entry its new name
 * @returns {string[]} the pages, A to Z
 */
export function pagesThatFollow(record, address, entry) {
  const follow = namesMoved(record, withOwnWords(record, [{ part: address, ...entry }]));
  if (!follow) return [];
  const pages = followLines(wordsFollowInRecord(record, record, follow)).map((l) => (l.thing.kind === 'person' ? 'NPCs' : namedPage(String(l.thing.name))));
  return orderByName([...new Set(pages.filter((p) => typeof p === 'string' && p))], (p) => String(p)).map(String);
}
