/**
 * domain/townEdit/door.js: THE ONE DOOR every town change passes through (TOWN PEOPLE 1, unit P0).
 *
 * The town editor (the owner's order of 2026-12-18) changes a saved town that is not yet canon by
 * one change at a time: adding or removing an institution, a crisis, a trade good or a person, or
 * picking another option for a person's attribute. Each kind of change is a module in the table
 * of kindTable.js; this door is the only way any of them is applied.
 *
 * `applyTownChange(save, change)` takes THE SAVED TOWN (a library row: `{ id, settlement, ... }`,
 * the record under `settlement`) and ONE CHANGE (`{ kind, ...its own fields }`), and returns
 *   { ok: true, town, delta, left }  town: the next saved town, `{ ...save, settlement: next }`;
 *                               delta: what the change adds, changes and removes (delta.js);
 *                               left: what the change leaves for the maker (delta.js, LeftLine), never a difference
 *   { ok: false, code }         a refusal; nothing is written anywhere
 *
 * THE DOOR'S PROMISES, each held by a case (tests/domain/townEdit/door.test.js):
 *   - it never changes what it was handed: the kind works on a copy of the record and of the change;
 *   - a canon town is refused (`canon_locked`, by `isCanonSave`, D3) before any kind runs;
 *   - the same town and the same change give the same result, every time (a kind may draw only
 *     from streams keyed by what it is handed, never from a clock or Math.random);
 *   - a kind's delta is checked for shape, and a malformed one is refused (`bad_delta`).
 *
 * THE REFUSAL CODES OF THE DOOR: `no_settlement`, `canon_locked`, `bad_change`, `unknown_kind`,
 * `kind_failed` (the kind threw; `detail` is the fault's message), `bad_delta`, `bad_left`. A kind refuses with codes of its own, handed through as they are.
 *
 * Nothing here reads the store, the browser, the network or a clock.
 */
import { isCanonSave } from '../campaign/canon.js';
import { deepClone } from '../clone.js';
import { deltaFault, leftFault } from './delta.js';
import * as KIND_TABLE from './kindTable.js';

/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */

/**
 * One change: its kind's word and the kind's own fields.
 * @typedef {{kind: string} & Record<string, unknown>} TownChange
 */

/**
 * What a kind returns.
 * @typedef {{ok: true, settlement: Record<string, unknown>, delta: DeltaLine[], left?: LeftLine[], asItWas?: boolean} | {ok: false, code: string}} KindResult
 * Or, for a change taken back while others stand (houseGoods.js): the settlement before the first of them and the changes that remain, each to pass through this
 * door; what the whole of it moved, told once; and the kind's own working, should one of them be refused.
 * @typedef {{ok: true, anew: {from: Record<string, unknown>, changes: TownChange[], told: (after: Record<string, unknown>) => {delta: DeltaLine[], left: LeftLine[]}, otherwise: () => KindResult}}} WorkedAnew
 */

/**
 * A kind of change: the default export of a module named in kindTable.js. `apply` is handed a
 * COPY of the record and a copy of the change, and may change the copy it was handed.
 * @typedef {Object} TownChangeKind
 * @property {string} kind the change's word, as `change.kind` names it
 * @property {(settlement: Record<string, unknown>, change: TownChange, saved?: Record<string, unknown>) => KindResult | WorkedAnew} apply `saved`: a copy of the record as it was
 *   saved, handed to a kind with an `atTheEnd` or `asItStands`; the first stands without the unity of the powers' people (placesAnew.js)
 * @property {(row: Record<string, unknown>, change: TownChange) => LeftLine[]} [leftOnRow] optional: what the change
 *   leaves on the saved row (the share's hides), read by the door alone on a copy of the row, joined after `left`
 * @property {boolean} [asItStands] optional: the kind takes what its page lists from the saved record, so it is handed that record too
 * @property {(before: any, after: any) => any} [atTheEnd] optional: the record once every step's end is laid on it (the way back to a first place)
 */

/**
 * What the door returns.
 * @typedef {{ok: true, town: Record<string, unknown>, delta: DeltaLine[], left: LeftLine[]} | {ok: false, code: string, detail?: unknown}} DoorResult
 */

/**
 * The kinds of a table, by their word. Two kinds of one word make the table unusable.
 * @param {Record<string, unknown>} table
 * @returns {Map<string, TownChangeKind>}
 */
export function kindsByWord(table) {
  /** @type {Map<string, TownChangeKind>} */
  const byWord = new Map();
  for (const value of Object.values(table)) {
    const kind = /** @type {TownChangeKind} */ (value);
    if (!kind || typeof kind.kind !== 'string' || typeof kind.apply !== 'function') {
      throw new TypeError('townEdit: a kind module must export { kind, apply } by default');
    }
    if (byWord.has(kind.kind)) throw new TypeError(`townEdit: two kinds named ${kind.kind}`);
    byWord.set(kind.kind, kind);
  }
  return byWord;
}

/**
 * The door, with the table of kinds handed in. `applyTownChange` is this door over the real table.
 * @param {Map<string, TownChangeKind>} kinds
 * @param {unknown} save
 * @param {unknown} change
 * @returns {DoorResult}
 */
export function runTownChange(kinds, save, change) {
  if (!save || typeof save !== 'object') return { ok: false, code: 'no_settlement' };
  const row = /** @type {Record<string, unknown>} */ (save);
  const settlement = row.settlement;
  if (!settlement || typeof settlement !== 'object' || Array.isArray(settlement)) {
    return { ok: false, code: 'no_settlement' };
  }
  if (isCanonSave(row)) return { ok: false, code: 'canon_locked' };
  if (!change || typeof change !== 'object' || Array.isArray(change)) return { ok: false, code: 'bad_change' };
  const word = /** @type {Record<string, unknown>} */ (change).kind;
  if (typeof word !== 'string') return { ok: false, code: 'bad_change' };
  const kind = kinds.get(word);
  if (!kind) return { ok: false, code: 'unknown_kind' };

  // the step works on the powers' figures without the unity of their people, which is laid again at its end (placesAnew.js)
  const bare = /** @type {Record<string, unknown>} */ (withoutUnity(settlement));
  /** @type {KindResult} */
  let result;
  try {
    // a kind that knows the way back to a first place reads it in the record as it was saved, the unity included
    const saved = typeof kind.atTheEnd === 'function' || kind.asItStands ? deepClone(settlement) : undefined;
    const answer = kind.apply(deepClone(bare), /** @type {TownChange} */ (deepClone(change)), /** @type {any} */ (saved));
    if (answer && 'anew' in answer) {
      const { from, changes, told, otherwise } = answer.anew;
      /** @type {(town: Record<string, unknown> | null, step: TownChange) => Record<string, unknown> | null} */
      const through = (town, step) => { const done = town ? runTownChange(kinds, town, step) : null; return done?.ok ? done.town : null; };
      const town = changes.reduce(through, { ...row, settlement: from });
      if (town) { const after = /** @type {Record<string, unknown>} */ (town.settlement); return { ok: true, town: { ...row, settlement: after }, ...told(after) }; }
      result = otherwise();
    } else result = /** @type {KindResult} */ (answer);
  } catch (fault) {
    // D-1 (the chair, 21:02 UTC on 2026-12-18): a kind that throws is a refusal; the page does not fall with it
    return { ok: false, code: 'kind_failed', detail: fault instanceof Error ? fault.message : String(fault) };
  }
  if (!result || typeof result !== 'object') return { ok: false, code: 'bad_delta' };
  if (!result.ok) {
    const refused = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (result));
    const code = typeof refused.code === 'string' && refused.code ? refused.code : 'refused';
    return refused.detail === undefined ? { ok: false, code } : { ok: false, code, detail: refused.detail };
  }
  if (!result.settlement || typeof result.settlement !== 'object' || Array.isArray(result.settlement)) {
    return { ok: false, code: 'bad_delta' };
  }
  if (WORKING_KINDS.has(word)) result.settlement = wordedQuarrelsStay(row, bare, result.settlement);
  const fault = deltaFault(result.delta);
  if (fault) return { ok: false, code: 'bad_delta', detail: fault };
  let left = result.left === undefined ? [] : result.left;
  // a kind may list what the change leaves on the saved row itself (the share's hides): read on a copy of the row
  if (Array.isArray(left) && typeof kind.leftOnRow === 'function') {
    try {
      left = [...left, ...kind.leftOnRow(deepClone(row), /** @type {TownChange} */ (deepClone(change)))];
    } catch (fault) {
      return { ok: false, code: 'kind_failed', detail: fault instanceof Error ? fault.message : String(fault) };
    }
  }
  const leftWrong = leftFault(left);
  if (leftWrong) return { ok: false, code: 'bad_left', detail: leftWrong };
  // THE STEP'S END (TOWN SECOND 5; the chair's ruling of 16:27 UTC on 2026-12-20): the feed, the pass where power moved, the income's place
  // TOWN SECOND 7 (the chair's ruling of 19:41 UTC, point 2): a kind that renames hands its pairs, and the step's end reads `before` through them
  const renamed = Array.isArray(/** @type {any} */ (result).renamed) ? /** @type {any} */ (result).renamed : null;
  // what reads the record the step began with, to say what the step moved, reads it under the names that stand now: a new name alone moves nothing
  const stood = renamed?.length ? throughRenames(/** @type {import('./backsFeed.js').Rec} */ (settlement), renamed) : settlement;
  const bareThen = stood === settlement ? bare : /** @type {Record<string, unknown>} */ (withoutUnity(stood));
  // CRIME 5, step (vii): AN OLD TOWN MOVES AT ITS FIRST EDIT that works it over; the crime lane's rule laid before the step's end
  // a kind that hands the settlement back as it once stood (`asItWas`: firstPlace.js) hands it back whole: every step's end was laid on it then
  const asItWas = result.asItWas === true;
  const ruled = standingBefore(/** @type {any} */ (settlement), WORKING_KINDS.has(word) && !asItWas ? crimeRuleAt(/** @type {any} */ (result.settlement)) : /** @type {any} */ (result.settlement), word); // and what the place was before a crisis is what the record said then
  const ended = /** @type {import('./backsFeed.js').Rec} */ (asItWas ? ruled : stepEnd(/** @type {import('./backsFeed.js').Rec} */ (bare), /** @type {import('./backsFeed.js').Rec} */ (ruled), renamed));
  // EVERYBODY IN THEIR PLACE (the owner's word of 2026-12-24): the ranks, the ties that lean on them and the unity of the powers, by one function
  /** @type {LeftLine[]} what a conflict that ended in peace leaves for the maker (peaceEnds.js) */
  const atPeace = [];
  const settled = asItWas ? ended : /** @type {import('./backsFeed.js').Rec} */ (linesToday(stood, crisisCastsAnew(settlement, houseLinesAnew(stood, powerCardsAnew(stood, powerTiesAnew(stood, placesAnew(bareThen, ended, { own: wordedTiesOf(row), ownQuarrels: wordedQuarrelsOf(row), stream: word, laid: bare !== settlement, work: WORKING_KINDS.has(word), left: atPeace }), wordedPowerTiesOf(row, renamed)))), word, renamed), { change: /** @type {any} */ (change), renamed }));
  // R119 (the owner, 17:01 UTC on 2026-12-22): a name that moved is followed by every word that links to it, the maker's own and the history's
  const followed = wordsFollowInRecord(settlement, settled);
  const goneLines = gonePowerLines(ruled, ended);
  const lineKey = (/** @type {{ op: unknown, thing: unknown, field?: unknown }} */ l) => JSON.stringify([l.op, l.thing, l.field ?? null]);
  const listedKeys = new Set(result.delta.map(lineKey));
  /** @type {import('./delta.js').DeltaLine[]} */
  const more = [...crimeRuleLines(/** @type {any} */ (result.settlement), /** @type {any} */ (ruled)),
    ...stepEndLines(/** @type {import('./backsFeed.js').Rec} */ (ruled), ended), ...goneLines.lines]
    .filter((l, i, all) => !listedKeys.has(lineKey(l)) && all.findIndex((x) => lineKey(x) === lineKey(l)) === i);
  for (const line of followLines(followed)) if (!listedKeys.has(lineKey(line)) && !more.some((l) => lineKey(l) === lineKey(line))) more.push(line);
  const told = new Set(followed.where);
  const whole = typeof kind.atTheEnd === 'function' ? kind.atTheEnd(/** @type {any} */ (settlement), /** @type {any} */ (followed.settlement)) : followed.settlement;
  const lines = more.length ? [...result.delta, ...more] : result.delta;
  // handed back as it stood, its own lines tell every difference
  const placed = asItWas ? lines : withPlaceLines({ .../** @type {any} */ (stood), townPlaces: /** @type {any} */ (settlement).townPlaces }, ended, settled, powersThatStayed(/** @type {import('./backsFeed.js').Rec} */ (bareThen), ended, lines));
  // a power its new size calls otherwise is one power under two names (placeChange.js): the record's list holds the one no more and the other now
  const calledAnew = renamed && !asItWas ? result.delta.filter((l) => l.op !== 'change' && l.thing.kind === 'power' && renamed.some((/** @type {[string, string]} */ [from, to]) => l.thing.name === (l.op === 'add' ? to : from)) && !placed.some((x) => lineKey(x) === lineKey(l))) : [];
  const delta = [...placed, ...calledAnew];
  return { ok: true, town: { ...row, settlement: whole }, delta, left: stillLeft([...left.filter((l) => !told.has(String(l.where))), ...goneLines.left, ...atPeace, ...ownWordsLeft(/** @type {any} */ (stood), /** @type {any} */ (whole), left)], settled) };
}

/** @type {Map<string, TownChangeKind>|null} */
let realKinds = null;

/**
 * THE ONE DOOR. Every town change passes through here.
 * @param {unknown} save the saved town: a library row holding the record under `settlement`
 * @param {unknown} change one change, `{ kind, ...fields }`
 * @returns {DoorResult}
 */
export function applyTownChange(save, change) {
  if (!realKinds) realKinds = kindsByWord(/** @type {Record<string, unknown>} */ (/** @type {unknown} */ (KIND_TABLE)));
  return runTownChange(realKinds, save, change);
}
import { gonePowerLines, stillLeft } from './gonePowers.js'; // a power that left the list; at the end, so no cited line moves
import { powersThatStayed, stepEnd, stepEndLines, throughRenames } from './backsFeed.js'; // TOWN SECOND 5: the step's end; at the end of the file, so no cited line moves
import { ownWordsLeft } from './ownWordsLeft.js'; // a maker's line that names what is gone; at the end, so no cited line moves
import { WORKING_KINDS, crimeRuleAt, crimeRuleLines } from './crimeRule.js'; // CRIME 5, step (vii): at the end, so no cited line moves
import { followLines, wordsFollowInRecord } from '../editKit/wordsFollowNames.js'; // R119: at the end, so no cited line moves
import { wordedQuarrelsStay } from './houseWorking.js'; // R121: a conflict its maker wrote words on stays; at the end, so no cited line moves
import { placesAnew, withPlaceLines, withoutUnity, wordedQuarrelsOf, wordedTiesOf } from './placesAnew.js'; // everybody in their place at a step's end; at the end, so no cited line moves
import { powerCardsAnew } from './powerCards.js'; // every power's card says where it stands today; at the end, so no cited line moves
import { houseLinesAnew } from './houseLinesAnew.js'; // an institution's description says what is so today; at the end, so no cited line moves
import { crisisCastsAnew } from './crisisCastsAnew.js'; // whoever a standing crisis touches is who stands there today; at the end, so no cited line moves
import { powerTiesAnew, wordedPowerTiesOf } from './powerTiesAnew.js'; // the ties between the powers, the word for stability and the recent conflict are today's; at the end, so no cited line moves
import { linesToday } from './linesToday.js'; // what a birth asks once of a person's lines and a trouble's is asked again; at the end, so no cited line moves
import { standingBefore } from './standingBefore.js'; // what a place was before a crisis; at the end, so no cited line moves
