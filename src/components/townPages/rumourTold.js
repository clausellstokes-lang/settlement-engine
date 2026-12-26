import { rumourNamesOf, townRumorWordsOf } from '../../domain/rumors/rumorWords.js';
import { houseNameShownIn } from '../../domain/display/churchLinesElsewhere.js';
import { nameOf } from '../../domain/rulingPower.js';
import { curly } from '../../domain/display/townText.js';
import { wholeNameTest } from '../../domain/townEdit/wholeName.js';
import { powerNameAfterArticle } from '../../data/people/powerSentenceName.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { nowReads, TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';
import { withPeopleShown } from '../../domain/people/linesThatFit.js'; // as every page prints the people and their ties

/**
 * townPages/rumourTold.js: WHAT A RUMOUR BRINGS WITH IT (WHAT CHANGES, 2026-12-25): which of its lines come, move or go, where it is heard, and the NPCs and
 * powers it names, each a difference of the Rumours page's own readings of the settlement before and after (rumorWords.js). A rumour's words stand on
 * its page and are not said again. It moves nothing else in the record (domain/townEdit/rumourEdit.js writes `dmNotes.rumours` alone).
 * @enforced-by tests/ui/whatChangesPages.test.jsx
 */

/** @param {any} stored @param {string} id */
function read(stored, id) {
  const town = withPeopleShown(stored);
  const told = townRumorWordsOf(town).find((w) => w.id === id);
  const names = told ? rumourNamesOf(town, id) : null;
  if (!told || !names) return null;
  // WHOM IT NAMES IS READ FROM ITS WORDS: what the record keeps beside a rumour also holds whom the truth is about, which nobody says
  // The longest name first, and what it stands in is read no further, so that a name that begins another's is not read out of it
  const powers = (town.powerStructure?.factions ?? []).filter((/** @type {any} */ f) => f && f.hidden !== true).map((/** @type {any} */ f) => ({ of: 'powers', name: String(nameOf(f) ?? '') }));
  const people = (Array.isArray(town.npcs) ? town.npcs : []).map((/** @type {any} */ p) => ({ of: 'people', name: String(p?.name ?? '') }));
  let rest = curly(told.telling);
  const named = [...people, ...powers].map((one) => ({ ...one, said: curly(one.of === 'powers' ? powerNameAfterArticle(one.name) : one.name) })).sort((a, b) => b.said.length - a.said.length)
    .filter(({ said }) => { const test = wholeNameTest(said); if (!test?.test(rest)) return false; rest = rest.replace(new RegExp(test.source, 'gu'), '\n'); return true; });
  const run = (/** @type {string} */ of) => orderByName([...new Set(named.filter((one) => one.of === of).map((one) => one.name))], (n) => n).join(', ');
  return {
    words: told.telling, truth: [told.kind, told.so].filter(Boolean).join('\n'), place: names.place ? String(houseNameShownIn(names.place, town)) : '',
    people: run('people'), powers: run('powers'),
  };
}

/**
 * @param {any} before the settlement as it stands @param {any} after the settlement as the change leaves it @param {string} id the rumour's
 * @returns {Array<[string, string]>} a label and its line, in the column's order; empty where nothing of the rumour moves
 */
export function rumourTold(before, after, id) {
  const [was, now] = [read(before, id), read(after, id)];
  if (!was && !now) return [];
  if (!now) return [[W.removed, W.rumourHeading]];
  /** @type {Array<[string, string]>} */
  const lines = [];
  const moved = (/** @type {'words' | 'truth' | 'place' | 'people' | 'powers'} */ part) => (was?.[part] ?? '') !== now[part];
  if (!was) lines.push([W.added, W.rumourHeading]);
  else {
    const parts = [moved('words') ? W.rumourSaid : '', moved('truth') ? W.rumourTruth : ''].filter(Boolean);
    if (parts.length) lines.push([W.changed, parts.join(', ')]);
  }
  if (!was || moved('place')) lines.push([W.rumourHeard, nowReads(was ? was.place || W.nowhere : '', now.place || W.nowhere)]);
  if (moved('people')) lines.push([W.rumourPeople, nowReads(was?.people ?? '', now.people || W.nobody.toLowerCase())]);
  if (moved('powers')) lines.push([W.powersLabel, nowReads(was?.powers ?? '', now.powers || W.nobody.toLowerCase())]);
  return lines;
}
