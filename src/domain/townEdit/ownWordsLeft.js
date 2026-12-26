/**
 * domain/townEdit/ownWordsLeft.js: WHAT A MAKER WROTE ON A CARD STANDS, AND IS TOLD WHERE IT NAMES WHAT IS GONE. A line of a person's card that its maker
 * chose or typed (`people/chosenLines.js`) is not rewritten when a person, an institution or a power it names leaves with a change; the step lists it,
 * for "What is left". The door asks this once, at a step's end, whatever the step was. (A chosen one of a list that names them is dealt again before
 * this, by its own writer, and its mark is gone with it.) Pure.
 * @enforced-by tests/domain/coherence/chosenLinesWalk.test.js
 */
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { isChosen } from '../people/chosenLines.js';
import { getAtPath, getEditedPaths } from '../userEdits.js';
import { wholeNameTest } from './wholeName.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('./delta.js').LeftLine} LeftLine */
const list = (/** @type {unknown} */ v) => /** @type {Rec[]} */ (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const bare = (/** @type {unknown} */ name) => String(name ?? '').replace(/\s*\(.*\)$/, '').trim();

/** The names a record bears: its people's by their id, so that a new name is nobody's leaving, its institutions' and its powers'. @param {Rec} s @returns {Map<string, string>} */
const namesOf = (s) => new Map([
  ...list(s.npcs).map((p) => /** @type {[string, string]} */ ([`person ${p.id}`, bare(p.name)])),
  ...list(liveInstitutions(s)).map((i) => /** @type {[string, string]} */ ([`house ${i.name}`, bare(i.name)])),
  ...list(s.powerStructure?.factions).map((f) => /** @type {[string, string]} */ ([`power ${f.faction}`, bare(f.faction).replace(/^The /, '')])),
]);

/** @param {Rec} before the record before the step, under the names that stand now @param {Rec} after the record it leaves @param {readonly LeftLine[]} told what the step tells already @returns {LeftLine[]} */
export function ownWordsLeft(before, after, told) {
  const [then, now] = [namesOf(before), namesOf(after)];
  const stands = new Set(now.values());
  const tests = [...then].flatMap(([key, name]) => { const test = now.has(key) || stands.has(name) ? null : wholeNameTest(name); return test ? [test] : []; });
  if (!tests.length) return [];
  const known = new Set(told.map((l) => `${l.cause} ${l.thing.kind === 'person' ? l.thing.id : ''} ${l.where ?? ''}`));
  return list(after.npcs).flatMap((card) => getEditedPaths(card).flatMap((path) => {
    const line = isChosen(card, path) ? getAtPath(card, path) : null;
    if (typeof line !== 'string' || !tests.some((t) => t.test(line)) || known.has(`makers_words_name_removed ${card.id} ${path}`)) return [];
    return [/** @type {LeftLine} */ ({ thing: { kind: 'person', id: String(card.id) }, cause: 'makers_words_name_removed', where: path })];
  }));
}
